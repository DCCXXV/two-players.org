package games

import (
	"encoding/json"
	"errors"
	"fmt"
	"sort"
)

type Game interface {
	HandleMove(playerIndex int, move json.RawMessage) error
	GetGameState() any
	IsGameOver() bool
	GetWinner() string
	Reset()
}

type Factory func() (Game, error)

var gameFactories = make(map[string]Factory)

func RegisterGame(gameType string, factory Factory) {
	if factory == nil {
		panic("game factory cannot be nil")
	}
	if _, registered := gameFactories[gameType]; registered {
		panic(fmt.Sprintf("game %q registered twice", gameType))
	}
	gameFactories[gameType] = factory
}

func NewGame(gameType string) (Game, error) {
	factory, ok := gameFactories[gameType]
	if !ok {
		return nil, fmt.Errorf("unsupported game: %s", gameType)
	}
	return factory()
}

func Exists(gameType string) bool {
	_, ok := gameFactories[gameType]
	return ok
}

func Types() []string {
	types := make([]string, 0, len(gameFactories))
	for gameType := range gameFactories {
		types = append(types, gameType)
	}
	sort.Strings(types)
	return types
}

var (
	ErrGameOver    = errors.New("game is already over")
	ErrNotYourTurn = errors.New("it's not your turn")
	ErrOccupied    = errors.New("cell is already occupied")
	ErrOutOfBounds = errors.New("out of bounds")
)

const Draw = "draw"

type Turn struct {
	CurrentTurn int    `json:"currentTurn"`
	Winner      string `json:"winner"`
}

func (t *Turn) check(playerIndex int) error {
	if t.Winner != "" {
		return ErrGameOver
	}
	if playerIndex != t.CurrentTurn {
		return ErrNotYourTurn
	}
	return nil
}

func (t *Turn) pass() {
	t.CurrentTurn = 1 - t.CurrentTurn
}

func (t *Turn) resetTurn() {
	t.CurrentTurn = 0
	t.Winner = ""
}

func (t *Turn) IsGameOver() bool {
	return t.Winner != ""
}

func (t *Turn) GetWinner() string {
	return t.Winner
}

func decodeMove[T any](raw json.RawMessage) (T, error) {
	var move T
	if err := json.Unmarshal(raw, &move); err != nil {
		return move, fmt.Errorf("invalid move format: %w", err)
	}
	return move, nil
}

func required[T any](value *T, name string) (T, error) {
	if value == nil {
		var zero T
		return zero, fmt.Errorf("%s is required", name)
	}
	return *value, nil
}

func inRange(value, upper int) bool {
	return value >= 0 && value < upper
}
