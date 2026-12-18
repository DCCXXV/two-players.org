package handlers

import (
	"net/http"
	"strconv"

	"github.com/DCCXXV/twoplayers/backend/internal/games"
	"github.com/DCCXXV/twoplayers/backend/internal/realtime"
	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
)

type HTTPHandler struct {
	hub *realtime.Hub
}

func NewHTTPHandler(hub *realtime.Hub) *HTTPHandler {
	return &HTTPHandler{hub: hub}
}

func (h *HTTPHandler) Health(c *gin.Context) {
	if _, err := h.hub.ListRooms(c.Request.Context(), "", 1); err != nil {
		c.JSON(http.StatusServiceUnavailable, gin.H{"status": "unavailable"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"status": "ok"})
}

func (h *HTTPHandler) GetRoom(c *gin.Context) {
	roomID, err := uuid.Parse(c.Param("roomId"))
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Room not found"})
		return
	}
	room, found, err := h.hub.GetRoom(c.Request.Context(), roomID)
	if err != nil {
		c.JSON(http.StatusServiceUnavailable, gin.H{"error": "Server busy"})
		return
	}
	if !found {
		c.JSON(http.StatusNotFound, gin.H{"error": "Room not found"})
		return
	}
	c.JSON(http.StatusOK, room)
}

func (h *HTTPHandler) ListPublicRooms(c *gin.Context) {
	gameType := c.Query("game_type")
	if gameType != "" && !games.Exists(gameType) {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Unknown game_type"})
		return
	}
	limit := 200
	if l, err := strconv.Atoi(c.Query("limit")); err == nil {
		limit = min(max(l, 1), 500)
	}
	rooms, err := h.hub.ListRooms(c.Request.Context(), gameType, limit)
	if err != nil {
		c.JSON(http.StatusServiceUnavailable, gin.H{"error": "Server busy"})
		return
	}
	c.JSON(http.StatusOK, rooms)
}
