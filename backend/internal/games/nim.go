package games

import (
	"encoding/json"
	"errors"
)

func init() {
	RegisterGame("nim", NewNimGame)
}

const nimSticks = 21

var nimSymbols = [2]string{"P1", "P2"}

type NimGame struct {
	Turn
	Sticks int `json:"sticks"`
}

func NewNimGame() (Game, error) {
	g := &NimGame{}
	g.Reset()
	return g, nil
}

func (g *NimGame) HandleMove(playerIndex int, raw json.RawMessage) error {
	if err := g.check(playerIndex); err != nil {
		return err
	}
	move, err := decodeMove[struct {
		Sticks *int `json:"sticks"`
	}](raw)
	if err != nil {
		return err
	}
	sticks, err := required(move.Sticks, "sticks")
	if err != nil {
		return err
	}
	if sticks < 1 || sticks > 3 {
		return errors.New("you can only take 1, 2, or 3 sticks")
	}
	if sticks > g.Sticks {
		return errors.New("not enough sticks remaining")
	}

	g.Sticks -= sticks
	if g.Sticks == 0 {
		g.Winner = nimSymbols[1-playerIndex]
		return nil
	}
	g.pass()
	return nil
}

func (g *NimGame) GetGameState() any {
	return g
}

func (g *NimGame) Reset() {
	g.resetTurn()
	g.Sticks = nimSticks
}
