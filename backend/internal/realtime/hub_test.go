package realtime

import (
	"context"
	"encoding/json"
	"fmt"
	"io"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"strings"
	"sync"
	"testing"
	"time"

	_ "github.com/DCCXXV/twoplayers/backend/internal/games"
	"github.com/gorilla/websocket"
)

type testServer struct {
	hub *Hub
	url string
}

func newTestServer(t *testing.T, grace time.Duration) *testServer {
	t.Helper()
	hub := NewHub(Options{SeatGrace: grace, Logger: slog.New(slog.NewTextHandler(io.Discard, nil))})
	ctx, cancel := context.WithCancel(context.Background())
	go hub.Run(ctx)
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		hub.ServeWebSocket(w, r)
	}))
	t.Cleanup(func() {
		srv.Close()
		cancel()
		<-hub.stopped
	})
	return &testServer{hub: hub, url: "ws" + strings.TrimPrefix(srv.URL, "http")}
}

type testClient struct {
	t     *testing.T
	ws    *websocket.Conn
	msgs  chan envelope
	token string
	id    string
	name  string
}

func (ts *testServer) connect(t *testing.T, token, name string) *testClient {
	t.Helper()
	ws, _, err := websocket.DefaultDialer.Dial(ts.url, nil)
	if err != nil {
		t.Fatalf("dial: %v", err)
	}
	c := &testClient{t: t, ws: ws, msgs: make(chan envelope, 256)}
	go func() {
		defer close(c.msgs)
		for {
			var msg envelope
			if err := ws.ReadJSON(&msg); err != nil {
				return
			}
			c.msgs <- msg
		}
	}()
	t.Cleanup(func() { ws.Close() })
	c.send("hello", helloPayload{Token: token, Name: name})
	var w welcomePayload
	c.expect("welcome", &w, nil)
	c.token, c.id, c.name = w.Token, w.ID, w.Name
	c.expect("rooms", nil, nil)
	return c
}

func (c *testClient) send(msgType string, payload any) {
	c.t.Helper()
	raw, _ := json.Marshal(payload)
	if err := c.ws.WriteJSON(envelope{Type: msgType, Payload: raw}); err != nil {
		c.t.Fatalf("write %s: %v", msgType, err)
	}
}

func (c *testClient) expect(msgType string, out any, match func(json.RawMessage) bool) {
	c.t.Helper()
	deadline := time.After(3 * time.Second)
	for {
		select {
		case msg, ok := <-c.msgs:
			if !ok {
				c.t.Fatalf("connection closed while waiting for %s", msgType)
			}
			if msg.Type != msgType || (match != nil && !match(msg.Payload)) {
				continue
			}
			if out != nil {
				if err := json.Unmarshal(msg.Payload, out); err != nil {
					c.t.Fatalf("decode %s: %v", msgType, err)
				}
			}
			return
		case <-deadline:
			c.t.Fatalf("timed out waiting for %s", msgType)
		}
	}
}

func (c *testClient) state(match func(roomStatePayload) bool) roomStatePayload {
	c.t.Helper()
	var st roomStatePayload
	c.expect("room_state", &st, func(raw json.RawMessage) bool {
		var p roomStatePayload
		return json.Unmarshal(raw, &p) == nil && (match == nil || match(p))
	})
	return st
}

func (c *testClient) createRoom(gameType string) string {
	c.t.Helper()
	c.send("create_room", createRoomPayload{Name: "Room", GameType: gameType})
	var created map[string]string
	c.expect("room_created", &created, nil)
	return created["roomId"]
}

func full(p roomStatePayload) bool { return p.Players[0] != nil && p.Players[1] != nil }

func sideIs(side int) func(roomStatePayload) bool {
	return func(p roomStatePayload) bool { return p.Side != nil && *p.Side == side }
}

func TestCreateJoinAndPlay(t *testing.T) {
	ts := newTestServer(t, time.Minute)
	alice := ts.connect(t, "", "Alice")
	bob := ts.connect(t, "", "Bob")

	roomID := alice.createRoom("tic-tac-toe")
	alice.send("join_room", roomRef{RoomID: roomID})
	alice.state(sideIs(0))

	bob.send("join_room", roomRef{RoomID: roomID})
	st := bob.state(sideIs(1))
	if !full(st) || st.Players[0].Name != "Alice" || st.Players[1].Name != "Bob" {
		t.Fatalf("unexpected players %+v", st.Players)
	}

	alice.send("move", map[string]any{"roomId": roomID, "move": map[string]int{"cellIndex": 4}})
	st = bob.state(func(p roomStatePayload) bool { return strings.Contains(string(p.Game), `"currentTurn":1`) })
	if st.Side == nil || *st.Side != 1 {
		t.Fatal("bob lost his side")
	}

	bob.send("move", map[string]any{"roomId": roomID, "move": map[string]int{"cellIndex": 4}})
	bob.expect("error", nil, nil)
}

func TestReloadKeepsSeatAndName(t *testing.T) {
	ts := newTestServer(t, time.Minute)
	alice := ts.connect(t, "", "")
	roomID := alice.createRoom("connect-four")
	alice.send("join_room", roomRef{RoomID: roomID})
	alice.state(sideIs(0))
	bob := ts.connect(t, "", "Bob")
	bob.send("join_room", roomRef{RoomID: roomID})
	bob.state(full)

	alice.ws.Close()
	bob.state(func(p roomStatePayload) bool { return p.Players[0] != nil && !p.Players[0].Online })

	again := ts.connect(t, alice.token, "")
	if again.id != alice.id || again.name != alice.name {
		t.Fatalf("identity changed across reconnect: %s/%s vs %s/%s", again.id, again.name, alice.id, alice.name)
	}
	again.send("join_room", roomRef{RoomID: roomID})
	st := again.state(sideIs(0))
	if !full(st) || !st.Players[0].Online {
		t.Fatalf("seat not restored %+v", st.Players)
	}
}

func TestGraceExpiryFreesSeatAndClosesEmptyRoom(t *testing.T) {
	ts := newTestServer(t, 150*time.Millisecond)
	alice := ts.connect(t, "", "Alice")
	bob := ts.connect(t, "", "Bob")
	roomID := alice.createRoom("nim")
	alice.send("join_room", roomRef{RoomID: roomID})
	bob.send("join_room", roomRef{RoomID: roomID})
	bob.state(full)

	alice.ws.Close()
	bob.expect("room_notice", nil, nil)
	st := bob.state(func(p roomStatePayload) bool { return p.Players[0] == nil })
	if st.Players[1] == nil || st.Players[1].Name != "Bob" {
		t.Fatalf("bob should keep his seat %+v", st.Players)
	}

	bob.send("leave_room", roomRef{RoomID: roomID})
	bob.expect("left_room", nil, nil)
	carol := ts.connect(t, "", "Carol")
	carol.send("join_room", roomRef{RoomID: roomID})
	var notice roomNotice
	carol.expect("room_error", &notice, nil)
	if notice.Code != "not_found" {
		t.Fatalf("expected not_found, got %+v", notice)
	}
}

func TestAbandonedCreatedRoomExpires(t *testing.T) {
	ts := newTestServer(t, 100*time.Millisecond)
	alice := ts.connect(t, "", "Alice")
	alice.createRoom("hex")
	time.Sleep(300 * time.Millisecond)
	rooms, err := ts.hub.ListRooms(context.Background(), "", 0)
	if err != nil || len(rooms) != 0 {
		t.Fatalf("expected no rooms, got %v %v", rooms, err)
	}
}

func TestThirdVisitorSpectatesAndSeatsRefill(t *testing.T) {
	ts := newTestServer(t, time.Minute)
	alice := ts.connect(t, "", "Alice")
	bob := ts.connect(t, "", "Bob")
	carol := ts.connect(t, "", "Carol")
	roomID := alice.createRoom("gomoku")
	alice.send("join_room", roomRef{RoomID: roomID})
	bob.send("join_room", roomRef{RoomID: roomID})
	carol.send("join_room", roomRef{RoomID: roomID})
	st := carol.state(func(p roomStatePayload) bool { return len(p.Spectators) == 1 })
	if st.Side != nil {
		t.Fatal("carol should be a spectator")
	}

	alice.send("leave_room", roomRef{RoomID: roomID})
	alice.expect("left_room", nil, nil)
	dave := ts.connect(t, "", "Dave")
	dave.send("join_room", roomRef{RoomID: roomID})
	st = dave.state(sideIs(0))
	if st.Players[1] == nil || st.Players[1].Name != "Bob" {
		t.Fatalf("bob should stay on side 1 %+v", st.Players)
	}
}

func TestSwitchingRoomsDoesNotLeakState(t *testing.T) {
	ts := newTestServer(t, time.Minute)
	alice := ts.connect(t, "", "Alice")
	first := alice.createRoom("tic-tac-toe")
	second := alice.createRoom("hex")
	alice.send("join_room", roomRef{RoomID: first})
	alice.state(func(p roomStatePayload) bool { return p.RoomID == first })
	alice.send("join_room", roomRef{RoomID: second})
	st := alice.state(func(p roomStatePayload) bool { return p.RoomID == second })
	if st.GameType != "hex" || st.Side == nil {
		t.Fatalf("unexpected state %+v", st)
	}
	alice.send("move", map[string]any{"roomId": first, "move": map[string]int{"cellIndex": 0}})
	alice.expect("error", nil, nil)
}

func TestChatHistorySurvivesReload(t *testing.T) {
	ts := newTestServer(t, time.Minute)
	alice := ts.connect(t, "", "Alice")
	roomID := alice.createRoom("chomp")
	alice.send("join_room", roomRef{RoomID: roomID})
	alice.state(nil)
	alice.send("chat", chatPayload{RoomID: roomID, Text: "hello there"})
	alice.expect("chat", nil, nil)
	alice.ws.Close()

	again := ts.connect(t, alice.token, "")
	again.send("join_room", roomRef{RoomID: roomID})
	var history struct {
		Messages []chatEntry `json:"messages"`
	}
	again.expect("chat_history", &history, nil)
	if len(history.Messages) != 1 || history.Messages[0].Text != "hello there" || history.Messages[0].From != alice.id {
		t.Fatalf("unexpected history %+v", history.Messages)
	}
}

func TestConcurrentChurn(t *testing.T) {
	ts := newTestServer(t, 50*time.Millisecond)
	host := ts.connect(t, "", "Host")
	roomID := host.createRoom("dots-and-boxes")
	host.send("join_room", roomRef{RoomID: roomID})

	var wg sync.WaitGroup
	for i := range 20 {
		wg.Add(1)
		go func() {
			defer wg.Done()
			ws, _, err := websocket.DefaultDialer.Dial(ts.url, nil)
			if err != nil {
				return
			}
			defer ws.Close()
			go func() {
				for {
					if _, _, err := ws.ReadMessage(); err != nil {
						return
					}
				}
			}()
			write := func(msgType string, payload any) {
				raw, _ := json.Marshal(payload)
				ws.WriteJSON(envelope{Type: msgType, Payload: raw})
			}
			write("hello", helloPayload{Name: fmt.Sprintf("P%d", i)})
			for range 10 {
				write("join_room", roomRef{RoomID: roomID})
				write("chat", chatPayload{RoomID: roomID, Text: "hi"})
				write("set_name", namePayload{Name: fmt.Sprintf("Q%d", i)})
				write("unwatch_room", roomRef{RoomID: roomID})
				write("create_room", createRoomPayload{GameType: "nim"})
			}
		}()
	}
	wg.Wait()
	host.send("ping", nil)
	host.expect("pong", nil, nil)
}
