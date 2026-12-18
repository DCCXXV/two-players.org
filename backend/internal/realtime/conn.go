package realtime

import (
	"encoding/json"
	"time"

	"github.com/gorilla/websocket"
)

type Conn struct {
	hub     *Hub
	ws      *websocket.Conn
	send    chan []byte
	session *Session
	room    *Room
	gone    bool
	stalled bool
}

func (c *Conn) readPump() {
	defer func() {
		c.hub.post(func() { c.hub.disconnect(c) })
		c.ws.Close()
	}()
	c.ws.SetReadLimit(maxMessageSize)
	c.ws.SetReadDeadline(time.Now().Add(pongWait))
	c.ws.SetPongHandler(func(string) error {
		return c.ws.SetReadDeadline(time.Now().Add(pongWait))
	})

	for {
		_, data, err := c.ws.ReadMessage()
		if err != nil {
			return
		}
		c.ws.SetReadDeadline(time.Now().Add(pongWait))
		var msg envelope
		if err := json.Unmarshal(data, &msg); err != nil || msg.Type == "" {
			c.hub.post(func() { c.hub.sendError(c, "Invalid message format.") })
			continue
		}
		c.hub.post(func() { c.hub.handle(c, msg) })
	}
}

func (c *Conn) writePump() {
	ticker := time.NewTicker(pingPeriod)
	defer func() {
		ticker.Stop()
		c.ws.Close()
	}()
	for {
		select {
		case message, ok := <-c.send:
			c.ws.SetWriteDeadline(time.Now().Add(writeWait))
			if !ok {
				c.ws.WriteMessage(websocket.CloseMessage, websocket.FormatCloseMessage(websocket.CloseNormalClosure, ""))
				return
			}
			if err := c.ws.WriteMessage(websocket.TextMessage, message); err != nil {
				return
			}
		case <-ticker.C:
			c.ws.SetWriteDeadline(time.Now().Add(writeWait))
			if err := c.ws.WriteMessage(websocket.PingMessage, nil); err != nil {
				return
			}
		}
	}
}
