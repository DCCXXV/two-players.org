package games

import (
	"encoding/json"
	"errors"
)

func init() {
	RegisterGame("chomp", NewChomp)
}

const (
	chompRows = 5
	chompCols = 7
)

var chompSymbols = [2]string{"P1", "P2"}

type Chomp struct {
	Turn
	Widths   [chompRows]int `json:"widths"`
	LastMove *[2]int        `json:"lastMove"`
}

func NewChomp() (Game, error) {
	c := &Chomp{}
	c.Reset()
	return c, nil
}

func (c *Chomp) HandleMove(playerIndex int, raw json.RawMessage) error {
	if err := c.check(playerIndex); err != nil {
		return err
	}
	move, err := decodeMove[struct {
		Row *int `json:"row"`
		Col *int `json:"col"`
	}](raw)
	if err != nil {
		return err
	}
	row, err := required(move.Row, "row")
	if err != nil {
		return err
	}
	col, err := required(move.Col, "col")
	if err != nil {
		return err
	}
	if !inRange(row, chompRows) || !inRange(col, chompCols) {
		return ErrOutOfBounds
	}
	if row == 0 && col == 0 {
		return errors.New("the poisoned square is only eaten when nothing else is left")
	}
	if col >= c.Widths[row] {
		return errors.New("that square has already been eaten")
	}

	for r := row; r < chompRows; r++ {
		c.Widths[r] = min(c.Widths[r], col)
	}
	c.LastMove = &[2]int{row, col}

	if c.Widths[0] == 1 && c.Widths[1] == 0 {
		c.Winner = chompSymbols[playerIndex]
	}
	c.pass()
	return nil
}

func (c *Chomp) GetGameState() any {
	return c
}

func (c *Chomp) Reset() {
	c.resetTurn()
	for r := range chompRows {
		c.Widths[r] = chompCols
	}
	c.LastMove = nil
}
