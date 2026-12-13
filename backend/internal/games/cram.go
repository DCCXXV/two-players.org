package games

import (
	"encoding/json"
	"errors"
)

func init() {
	RegisterGame("cram", NewCram)
}

const cramSize = 7

var cramSymbols = [2]string{"P1", "P2"}

type Cram struct {
	Turn
	Board [cramSize][cramSize]string `json:"board"`
}

func NewCram() (Game, error) {
	c := &Cram{}
	c.Reset()
	return c, nil
}

func (c *Cram) HandleMove(playerIndex int, raw json.RawMessage) error {
	if err := c.check(playerIndex); err != nil {
		return err
	}
	move, err := decodeMove[struct {
		Row         *int   `json:"row"`
		Col         *int   `json:"col"`
		Orientation string `json:"orientation"`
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

	row2, col2 := row, col
	switch move.Orientation {
	case "h":
		col2++
	case "v":
		row2++
	default:
		return errors.New("orientation must be 'h' or 'v'")
	}
	if !inRange(row, cramSize) || !inRange(col, cramSize) || !inRange(row2, cramSize) || !inRange(col2, cramSize) {
		return ErrOutOfBounds
	}
	if c.Board[row][col] != "" || c.Board[row2][col2] != "" {
		return ErrOccupied
	}

	symbol := cramSymbols[playerIndex]
	c.Board[row][col] = symbol
	c.Board[row2][col2] = symbol

	if !c.hasMove() {
		c.Winner = symbol
	}
	c.pass()
	return nil
}

func (c *Cram) hasMove() bool {
	for r := range cramSize {
		for col := range cramSize {
			if c.Board[r][col] != "" {
				continue
			}
			if col+1 < cramSize && c.Board[r][col+1] == "" {
				return true
			}
			if r+1 < cramSize && c.Board[r+1][col] == "" {
				return true
			}
		}
	}
	return false
}

func (c *Cram) GetGameState() any {
	return c
}

func (c *Cram) Reset() {
	c.resetTurn()
	c.Board = [cramSize][cramSize]string{}
}
