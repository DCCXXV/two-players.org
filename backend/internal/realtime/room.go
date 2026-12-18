package realtime

import (
	"encoding/json"
	"time"

	"github.com/DCCXXV/twoplayers/backend/internal/games"
	"github.com/google/uuid"
)

type seat struct {
	session *Session
	timer   *time.Timer
}

type Room struct {
	id        uuid.UUID
	name      string
	gameType  string
	private   bool
	createdAt time.Time
	game      games.Game
	seats     [2]*seat
	viewers   map[*Conn]struct{}
	rematch   [2]bool
	chat      []chatEntry
}

func (r *Room) sideOf(s *Session) int {
	for i, st := range r.seats {
		if st != nil && st.session == s {
			return i
		}
	}
	return -1
}

func (r *Room) hasViewer(s *Session) bool {
	for c := range r.viewers {
		if c.session == s {
			return true
		}
	}
	return false
}

func (r *Room) seatCount() int {
	n := 0
	for _, st := range r.seats {
		if st != nil {
			n++
		}
	}
	return n
}

func (r *Room) summary() RoomSummary {
	return RoomSummary{
		ID:        r.id.String(),
		Name:      r.name,
		GameType:  r.gameType,
		CreatedAt: r.createdAt,
		Players:   r.seatCount(),
	}
}

func (h *Hub) roomFor(c *Conn, roomID string) *Room {
	if c.room == nil || c.room.id.String() != roomID {
		h.sendError(c, "You are not in this room.")
		return nil
	}
	return c.room
}

func (h *Hub) handleCreateRoom(c *Conn, raw json.RawMessage) {
	var req createRoomPayload
	if err := json.Unmarshal(raw, &req); err != nil {
		h.sendError(c, "Invalid room request.")
		return
	}
	game, err := games.NewGame(req.GameType)
	if err != nil {
		h.sendError(c, "Unknown game.")
		return
	}
	name := cleanText(req.Name, maxRoomNameLength)
	if name == "" {
		name = c.session.name + "'s room"
	}
	room := &Room{
		id:        uuid.New(),
		name:      name,
		gameType:  req.GameType,
		private:   req.Private,
		createdAt: time.Now().UTC(),
		game:      game,
		viewers:   make(map[*Conn]struct{}),
	}
	room.seats[0] = &seat{session: c.session}
	h.rooms[room.id] = room
	h.armGrace(room, room.seats[0])
	h.markListDirty()
	h.logger.Info("Room created", "room_id", room.id, "game_type", room.gameType)
	h.send(c, "room_created", map[string]string{"roomId": room.id.String(), "gameType": room.gameType})
}

func (h *Hub) handleJoinRoom(c *Conn, raw json.RawMessage) {
	var req roomRef
	if err := json.Unmarshal(raw, &req); err != nil {
		h.sendError(c, "Invalid room.")
		return
	}
	id, err := uuid.Parse(req.RoomID)
	room, ok := h.rooms[id]
	if err != nil || !ok {
		if c.room != nil {
			h.detach(c)
		}
		h.send(c, "room_error", roomNotice{RoomID: req.RoomID, Code: "not_found", Message: "This room does not exist anymore."})
		return
	}
	if c.room != room {
		if c.room != nil {
			h.detach(c)
		}
		room.viewers[c] = struct{}{}
		c.room = room
	}

	s := c.session
	seatsChanged := false
	if side := room.sideOf(s); side >= 0 {
		h.disarmGrace(room.seats[side])
	} else {
		for i, st := range room.seats {
			if st == nil {
				room.seats[i] = &seat{session: s}
				seatsChanged = true
				break
			}
		}
	}

	h.send(c, "chat_history", map[string]any{"roomId": room.id.String(), "messages": room.chat})
	h.broadcastState(room)
	if seatsChanged {
		h.markListDirty()
	}
}

func (h *Hub) handleUnwatchRoom(c *Conn, raw json.RawMessage) {
	var req roomRef
	if err := json.Unmarshal(raw, &req); err != nil {
		return
	}
	if c.room != nil && c.room.id.String() == req.RoomID {
		h.detach(c)
	}
}

func (h *Hub) handleLeaveRoom(c *Conn, raw json.RawMessage) {
	var req roomRef
	if err := json.Unmarshal(raw, &req); err != nil {
		h.sendError(c, "Invalid room.")
		return
	}
	id, err := uuid.Parse(req.RoomID)
	room, ok := h.rooms[id]
	if err != nil || !ok {
		h.send(c, "left_room", map[string]string{"roomId": req.RoomID})
		return
	}
	if c.room == room {
		h.detach(c)
	}
	if side := room.sideOf(c.session); side >= 0 {
		h.vacate(room, side, c.session.name+" left the room.")
	}
	h.send(c, "left_room", map[string]string{"roomId": req.RoomID})
}

func (h *Hub) handleMove(c *Conn, raw json.RawMessage) {
	var req movePayload
	if err := json.Unmarshal(raw, &req); err != nil {
		h.sendError(c, "Invalid move.")
		return
	}
	room := h.roomFor(c, req.RoomID)
	if room == nil {
		return
	}
	side := room.sideOf(c.session)
	if side < 0 {
		h.sendError(c, "Spectators cannot make moves.")
		return
	}
	if room.seatCount() < 2 {
		h.sendError(c, "Waiting for another player to join.")
		return
	}
	if err := room.game.HandleMove(side, req.Move); err != nil {
		h.sendError(c, err.Error())
		h.sendState(room, c)
		return
	}
	h.broadcastState(room)
}

func (h *Hub) handleRematch(c *Conn, raw json.RawMessage) {
	var req roomRef
	if err := json.Unmarshal(raw, &req); err != nil {
		h.sendError(c, "Invalid room.")
		return
	}
	room := h.roomFor(c, req.RoomID)
	if room == nil {
		return
	}
	side := room.sideOf(c.session)
	if side < 0 || !room.game.IsGameOver() {
		return
	}
	room.rematch[side] = true
	if room.rematch[0] && room.rematch[1] && room.seatCount() == 2 {
		room.game.Reset()
		room.seats[0], room.seats[1] = room.seats[1], room.seats[0]
		room.rematch = [2]bool{}
	}
	h.broadcastState(room)
}

func (h *Hub) handleChat(c *Conn, raw json.RawMessage) {
	var req chatPayload
	if err := json.Unmarshal(raw, &req); err != nil {
		h.sendError(c, "Invalid chat message.")
		return
	}
	room := h.roomFor(c, req.RoomID)
	if room == nil {
		return
	}
	text := cleanText(req.Text, MaxMessageLength+1)
	if text == "" {
		return
	}
	filtered, problem := h.moderator.ValidateMessage(c.session.token, text)
	if problem != "" {
		h.sendError(c, problem)
		return
	}
	entry := chatEntry{From: c.session.id, Name: c.session.name, Text: filtered, At: time.Now().UTC()}
	room.chat = append(room.chat, entry)
	if len(room.chat) > chatHistoryLimit {
		room.chat = room.chat[len(room.chat)-chatHistoryLimit:]
	}
	data := encode("chat", map[string]any{"roomId": room.id.String(), "message": entry})
	for v := range room.viewers {
		h.sendRaw(v, data)
	}
}

func (h *Hub) detach(c *Conn) {
	room := c.room
	if room == nil {
		return
	}
	delete(room.viewers, c)
	c.room = nil
	if side := room.sideOf(c.session); side >= 0 && !room.hasViewer(c.session) {
		h.armGrace(room, room.seats[side])
	}
	if _, alive := h.rooms[room.id]; alive {
		h.broadcastState(room)
	}
}

func (h *Hub) armGrace(room *Room, st *seat) {
	if st.timer != nil {
		return
	}
	st.timer = time.AfterFunc(h.grace, func() {
		h.post(func() { h.expireSeat(room, st) })
	})
}

func (h *Hub) disarmGrace(st *seat) {
	if st.timer != nil {
		st.timer.Stop()
		st.timer = nil
	}
}

func (h *Hub) expireSeat(room *Room, st *seat) {
	if h.rooms[room.id] != room {
		return
	}
	for i, current := range room.seats {
		if current == st {
			st.timer = nil
			if room.hasViewer(st.session) {
				return
			}
			h.vacate(room, i, st.session.name+" disconnected.")
			return
		}
	}
}

func (h *Hub) vacate(room *Room, side int, message string) {
	st := room.seats[side]
	if st == nil {
		return
	}
	h.disarmGrace(st)
	room.seats[side] = nil
	room.game.Reset()
	room.rematch = [2]bool{}
	h.markListDirty()

	if room.seatCount() == 0 {
		h.closeRoom(room)
		return
	}
	notice := encode("room_notice", roomNotice{RoomID: room.id.String(), Message: message})
	for v := range room.viewers {
		h.sendRaw(v, notice)
	}
	h.broadcastState(room)
}

func (h *Hub) closeRoom(room *Room) {
	for _, st := range room.seats {
		if st != nil {
			h.disarmGrace(st)
		}
	}
	delete(h.rooms, room.id)
	notice := encode("room_closed", roomNotice{RoomID: room.id.String(), Message: "Everyone left, so the room was closed."})
	for v := range room.viewers {
		v.room = nil
		h.sendRaw(v, notice)
	}
	room.viewers = map[*Conn]struct{}{}
	h.markListDirty()
	h.logger.Info("Room closed", "room_id", room.id)
}

func (h *Hub) statePayload(room *Room) (roomStatePayload, error) {
	game, err := json.Marshal(room.game.GetGameState())
	if err != nil {
		return roomStatePayload{}, err
	}
	p := roomStatePayload{
		RoomID:     room.id.String(),
		Name:       room.name,
		GameType:   room.gameType,
		Spectators: []string{},
		Game:       game,
		Rematch:    room.rematch,
	}
	for i, st := range room.seats {
		if st != nil {
			p.Players[i] = &playerView{ID: st.session.id, Name: st.session.name, Online: room.hasViewer(st.session)}
		}
	}
	seen := make(map[*Session]bool)
	for v := range room.viewers {
		if room.sideOf(v.session) < 0 && !seen[v.session] {
			seen[v.session] = true
			p.Spectators = append(p.Spectators, v.session.name)
		}
	}
	return p, nil
}

func (h *Hub) sendState(room *Room, c *Conn) {
	p, err := h.statePayload(room)
	if err != nil {
		h.logger.Error("Failed to marshal game state", "room_id", room.id, "error", err)
		return
	}
	h.send(c, "room_state", withSide(p, room.sideOf(c.session)))
}

func (h *Hub) broadcastState(room *Room) {
	p, err := h.statePayload(room)
	if err != nil {
		h.logger.Error("Failed to marshal game state", "room_id", room.id, "error", err)
		return
	}
	var spectatorData []byte
	for v := range room.viewers {
		side := room.sideOf(v.session)
		if side < 0 {
			if spectatorData == nil {
				spectatorData = encode("room_state", p)
			}
			h.sendRaw(v, spectatorData)
			continue
		}
		h.send(v, "room_state", withSide(p, side))
	}
}

func withSide(p roomStatePayload, side int) roomStatePayload {
	if side >= 0 {
		p.Side = &side
	}
	return p
}
