package realtime

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"log/slog"
	"math/rand/v2"
	"net/http"
	"runtime/debug"
	"sort"
	"time"

	"github.com/google/uuid"
	"github.com/gorilla/websocket"
)

var ErrHubStopped = errors.New("hub is not running")

type Session struct {
	token    string
	id       string
	name     string
	conns    map[*Conn]struct{}
	lastSeen time.Time
}

type Options struct {
	AllowedOrigins []string
	SeatGrace      time.Duration
	Logger         *slog.Logger
}

type Hub struct {
	inbox     chan func()
	sessions  map[string]*Session
	rooms     map[uuid.UUID]*Room
	conns     map[*Conn]struct{}
	moderator *ChatModerator
	logger    *slog.Logger
	upgrader  websocket.Upgrader
	grace     time.Duration
	listDirty bool
	stopped   chan struct{}
}

func NewHub(opts Options) *Hub {
	allowed := make(map[string]bool, len(opts.AllowedOrigins))
	for _, origin := range opts.AllowedOrigins {
		allowed[origin] = true
	}
	logger := opts.Logger
	if logger == nil {
		logger = slog.Default()
	}
	grace := opts.SeatGrace
	if grace <= 0 {
		grace = 60 * time.Second
	}
	return &Hub{
		inbox:     make(chan func(), 1024),
		sessions:  make(map[string]*Session),
		rooms:     make(map[uuid.UUID]*Room),
		conns:     make(map[*Conn]struct{}),
		moderator: NewChatModerator(),
		logger:    logger,
		grace:     grace,
		stopped:   make(chan struct{}),
		upgrader: websocket.Upgrader{
			ReadBufferSize:  1024,
			WriteBufferSize: 1024,
			CheckOrigin: func(r *http.Request) bool {
				origin := r.Header.Get("Origin")
				return origin == "" || allowed[origin]
			},
		},
	}
}

func (h *Hub) Run(ctx context.Context) {
	defer close(h.stopped)
	sweep := time.NewTicker(sweepInterval)
	defer sweep.Stop()
	for {
		select {
		case <-ctx.Done():
			for c := range h.conns {
				h.disconnect(c)
			}
			return
		case f := <-h.inbox:
			h.safely(f)
		case <-sweep.C:
			h.safely(h.sweepSessions)
		}
	}
}

func (h *Hub) safely(f func()) {
	defer func() {
		if r := recover(); r != nil {
			h.logger.Error("Recovered panic in hub", "panic", r, "stack", string(debug.Stack()))
		}
	}()
	f()
}

func (h *Hub) post(f func()) {
	select {
	case h.inbox <- f:
	case <-h.stopped:
	}
}

func (h *Hub) call(ctx context.Context, f func()) error {
	done := make(chan struct{})
	wrapped := func() {
		defer close(done)
		f()
	}
	select {
	case h.inbox <- wrapped:
	case <-h.stopped:
		return ErrHubStopped
	case <-ctx.Done():
		return ctx.Err()
	}
	select {
	case <-done:
		return nil
	case <-h.stopped:
		return ErrHubStopped
	case <-ctx.Done():
		return ctx.Err()
	}
}

func (h *Hub) ServeWebSocket(w http.ResponseWriter, r *http.Request) error {
	ws, err := h.upgrader.Upgrade(w, r, nil)
	if err != nil {
		return err
	}
	c := &Conn{hub: h, ws: ws, send: make(chan []byte, sendBuffer)}
	h.post(func() { h.conns[c] = struct{}{} })
	go c.writePump()
	go c.readPump()
	return nil
}

func (h *Hub) sendRaw(c *Conn, data []byte) {
	if c.gone || c.stalled || data == nil {
		return
	}
	select {
	case c.send <- data:
	default:
		h.logger.Warn("Dropping slow connection")
		c.stalled = true
		c.ws.Close()
	}
}

func (h *Hub) send(c *Conn, msgType string, payload any) {
	h.sendRaw(c, encode(msgType, payload))
}

func (h *Hub) sendError(c *Conn, message string) {
	h.send(c, "error", map[string]string{"message": message})
}

func (h *Hub) disconnect(c *Conn) {
	if c.gone {
		return
	}
	if c.room != nil {
		h.detach(c)
	}
	c.gone = true
	delete(h.conns, c)
	if s := c.session; s != nil {
		delete(s.conns, c)
		s.lastSeen = time.Now()
	}
	close(c.send)
}

func (h *Hub) handle(c *Conn, msg envelope) {
	if c.gone {
		return
	}
	if msg.Type == "ping" {
		h.send(c, "pong", nil)
		return
	}
	if c.session == nil {
		if msg.Type != "hello" {
			h.sendError(c, "Say hello first.")
			return
		}
		h.handleHello(c, msg.Payload)
		return
	}
	c.session.lastSeen = time.Now()

	switch msg.Type {
	case "hello":
	case "create_room":
		h.handleCreateRoom(c, msg.Payload)
	case "join_room":
		h.handleJoinRoom(c, msg.Payload)
	case "unwatch_room":
		h.handleUnwatchRoom(c, msg.Payload)
	case "leave_room":
		h.handleLeaveRoom(c, msg.Payload)
	case "move":
		h.handleMove(c, msg.Payload)
	case "rematch":
		h.handleRematch(c, msg.Payload)
	case "chat":
		h.handleChat(c, msg.Payload)
	case "set_name":
		h.handleSetName(c, msg.Payload)
	default:
		h.sendError(c, fmt.Sprintf("Unknown message type %q.", msg.Type))
	}
}

func (h *Hub) handleHello(c *Conn, raw json.RawMessage) {
	var req helloPayload
	if len(raw) > 0 {
		if err := json.Unmarshal(raw, &req); err != nil {
			h.sendError(c, "Invalid hello.")
			return
		}
	}
	token := req.Token
	if _, err := uuid.Parse(token); err != nil {
		token = uuid.NewString()
	}
	s, ok := h.sessions[token]
	if !ok {
		name := cleanText(req.Name, maxNameLength)
		if name == "" {
			name = generateName()
		}
		s = &Session{token: token, id: uuid.NewString(), name: name, conns: make(map[*Conn]struct{})}
		h.sessions[token] = s
	}
	s.conns[c] = struct{}{}
	s.lastSeen = time.Now()
	c.session = s
	h.send(c, "welcome", welcomePayload{Token: s.token, ID: s.id, Name: s.name})
	h.send(c, "rooms", map[string]any{"rooms": h.roomList("", 0)})
}

func (h *Hub) handleSetName(c *Conn, raw json.RawMessage) {
	var req namePayload
	if err := json.Unmarshal(raw, &req); err != nil {
		h.sendError(c, "Invalid name.")
		return
	}
	name := cleanText(req.Name, maxNameLength)
	if name == "" {
		h.sendError(c, "Name cannot be empty.")
		return
	}
	s := c.session
	if name == s.name {
		return
	}
	s.name = name
	for other := range s.conns {
		h.send(other, "welcome", welcomePayload{Token: s.token, ID: s.id, Name: s.name})
	}
	for _, room := range h.rooms {
		if room.sideOf(s) >= 0 || room.hasViewer(s) {
			h.broadcastState(room)
			if room.sideOf(s) >= 0 {
				h.markListDirty()
			}
		}
	}
}

func (h *Hub) markListDirty() {
	if h.listDirty {
		return
	}
	h.listDirty = true
	time.AfterFunc(roomListDebounce, func() { h.post(h.flushList) })
}

func (h *Hub) flushList() {
	if !h.listDirty {
		return
	}
	h.listDirty = false
	data := encode("rooms", map[string]any{"rooms": h.roomList("", 0)})
	for c := range h.conns {
		if c.session != nil {
			h.sendRaw(c, data)
		}
	}
}

func (h *Hub) roomList(gameType string, limit int) []RoomSummary {
	list := make([]RoomSummary, 0, len(h.rooms))
	for _, room := range h.rooms {
		if room.private || (gameType != "" && room.gameType != gameType) {
			continue
		}
		list = append(list, room.summary())
	}
	sort.Slice(list, func(i, j int) bool {
		if list[i].CreatedAt.Equal(list[j].CreatedAt) {
			return list[i].ID < list[j].ID
		}
		return list[i].CreatedAt.Before(list[j].CreatedAt)
	})
	if limit > 0 && len(list) > limit {
		list = list[:limit]
	}
	return list
}

func (h *Hub) ListRooms(ctx context.Context, gameType string, limit int) ([]RoomSummary, error) {
	var list []RoomSummary
	err := h.call(ctx, func() { list = h.roomList(gameType, limit) })
	return list, err
}

func (h *Hub) GetRoom(ctx context.Context, id uuid.UUID) (RoomInfo, bool, error) {
	var info RoomInfo
	var found bool
	err := h.call(ctx, func() {
		if room, ok := h.rooms[id]; ok {
			info = RoomInfo{ID: room.id.String(), Name: room.name, GameType: room.gameType}
			found = true
		}
	})
	return info, found, err
}

func (h *Hub) sweepSessions() {
	seated := make(map[*Session]bool)
	for _, room := range h.rooms {
		for _, seat := range room.seats {
			if seat != nil {
				seated[seat.session] = true
			}
		}
	}
	cutoff := time.Now().Add(-sessionIdleTTL)
	for token, s := range h.sessions {
		if len(s.conns) == 0 && !seated[s] && s.lastSeen.Before(cutoff) {
			delete(h.sessions, token)
		}
	}
}

func generateName() string {
	prefixes := []string{"Alice", "Bob"}
	return fmt.Sprintf("%s#%d", prefixes[rand.IntN(len(prefixes))], rand.IntN(9000)+1000)
}
