package main

import (
	"context"
	"errors"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/DCCXXV/twoplayers/backend/internal/config"
	_ "github.com/DCCXXV/twoplayers/backend/internal/games"
	"github.com/DCCXXV/twoplayers/backend/internal/handlers"
	appLogger "github.com/DCCXXV/twoplayers/backend/internal/logger"
	"github.com/DCCXXV/twoplayers/backend/internal/realtime"
	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
)

func main() {
	appLogger.Init()
	log := appLogger.Get()
	cfg := config.LoadConfig()

	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()

	hub := realtime.NewHub(realtime.Options{
		AllowedOrigins: cfg.AllowedOrigins,
		SeatGrace:      60 * time.Second,
		Logger:         log,
	})
	hubDone := make(chan struct{})
	go func() {
		hub.Run(ctx)
		close(hubDone)
	}()

	router := gin.Default()
	router.Use(cors.New(cors.Config{
		AllowOrigins: cfg.AllowedOrigins,
		AllowMethods: []string{"GET", "OPTIONS"},
		AllowHeaders: []string{"Origin", "Content-Type", "Accept"},
	}))

	httpHandler := handlers.NewHTTPHandler(hub)
	wsHandler := handlers.NewWebSocketHandler(hub)

	router.GET("/healthz", httpHandler.Health)
	apiV1 := router.Group("/api/v1")
	apiV1.GET("/rooms", httpHandler.ListPublicRooms)
	apiV1.GET("/rooms/:roomId", httpHandler.GetRoom)
	router.GET("/ws", wsHandler.HandleConnection)

	server := &http.Server{Addr: cfg.ServerPort, Handler: router}
	go func() {
		log.Info("Server starting", "port", cfg.ServerPort)
		if err := server.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
			log.Error("Server failed", "error", err)
			stop()
		}
	}()

	<-ctx.Done()
	log.Info("Shutting down")
	shutdownCtx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	server.Shutdown(shutdownCtx)
	<-hubDone
}
