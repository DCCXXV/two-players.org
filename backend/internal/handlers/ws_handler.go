package handlers

import (
	"log/slog"

	appLogger "github.com/DCCXXV/twoplayers/backend/internal/logger"
	"github.com/DCCXXV/twoplayers/backend/internal/realtime"
	"github.com/gin-gonic/gin"
)

type WebSocketHandler struct {
	hub    *realtime.Hub
	logger *slog.Logger
}

func NewWebSocketHandler(hub *realtime.Hub) *WebSocketHandler {
	return &WebSocketHandler{hub: hub, logger: appLogger.Get()}
}

func (h *WebSocketHandler) HandleConnection(c *gin.Context) {
	if err := h.hub.ServeWebSocket(c.Writer, c.Request); err != nil {
		h.logger.Warn("WebSocket upgrade failed", "error", err, "remote_addr", c.Request.RemoteAddr)
	}
}
