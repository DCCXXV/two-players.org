package realtime

import (
	"encoding/json"
	"strings"
	"time"
	"unicode"
)

const (
	writeWait      = 10 * time.Second
	pongWait       = 60 * time.Second
	pingPeriod     = 25 * time.Second
	maxMessageSize = 32 * 1024
	sendBuffer     = 128

	maxNameLength     = 24
	maxRoomNameLength = 60
	chatHistoryLimit  = 100
	roomListDebounce  = 150 * time.Millisecond
	sessionIdleTTL    = 24 * time.Hour
	sweepInterval     = 10 * time.Minute
)

type envelope struct {
	Type    string          `json:"type"`
	Payload json.RawMessage `json:"payload,omitempty"`
}

func encode(msgType string, payload any) []byte {
	var raw json.RawMessage
	if payload != nil {
		b, err := json.Marshal(payload)
		if err != nil {
			return nil
		}
		raw = b
	}
	b, err := json.Marshal(envelope{Type: msgType, Payload: raw})
	if err != nil {
		return nil
	}
	return b
}

type helloPayload struct {
	Token string `json:"token"`
	Name  string `json:"name"`
}

type welcomePayload struct {
	Token string `json:"token"`
	ID    string `json:"id"`
	Name  string `json:"name"`
}

type createRoomPayload struct {
	Name     string `json:"name"`
	GameType string `json:"gameType"`
	Private  bool   `json:"private"`
}

type roomRef struct {
	RoomID string `json:"roomId"`
}

type movePayload struct {
	RoomID string          `json:"roomId"`
	Move   json.RawMessage `json:"move"`
}

type chatPayload struct {
	RoomID string `json:"roomId"`
	Text   string `json:"text"`
}

type namePayload struct {
	Name string `json:"name"`
}

type RoomSummary struct {
	ID        string    `json:"id"`
	Name      string    `json:"name"`
	GameType  string    `json:"game_type"`
	CreatedAt time.Time `json:"created_at"`
	Players   int       `json:"players"`
}

type RoomInfo struct {
	ID       string `json:"id"`
	Name     string `json:"name"`
	GameType string `json:"game_type"`
}

type playerView struct {
	ID     string `json:"id"`
	Name   string `json:"name"`
	Online bool   `json:"online"`
}

type roomStatePayload struct {
	RoomID     string          `json:"roomId"`
	Name       string          `json:"name"`
	GameType   string          `json:"gameType"`
	Players    [2]*playerView  `json:"players"`
	Spectators []string        `json:"spectators"`
	Side       *int            `json:"side"`
	Game       json.RawMessage `json:"game"`
	Rematch    [2]bool         `json:"rematch"`
}

type chatEntry struct {
	From string    `json:"from"`
	Name string    `json:"name"`
	Text string    `json:"text"`
	At   time.Time `json:"at"`
}

type roomNotice struct {
	RoomID  string `json:"roomId"`
	Code    string `json:"code,omitempty"`
	Message string `json:"message"`
}

func cleanText(s string, limit int) string {
	var b strings.Builder
	space := false
	count := 0
	for _, r := range strings.TrimSpace(s) {
		if unicode.IsControl(r) {
			continue
		}
		if unicode.IsSpace(r) {
			if space {
				continue
			}
			space = true
			r = ' '
		} else {
			space = false
		}
		if count == limit {
			break
		}
		b.WriteRune(r)
		count++
	}
	return strings.TrimSpace(b.String())
}
