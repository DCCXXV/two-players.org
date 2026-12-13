package games

import (
	"encoding/json"
	"errors"
)

func init() {
	RegisterGame("snort", func() (Game, error) { return newColoring(false), nil })
	RegisterGame("col", func() (Game, error) { return newColoring(true), nil })
}

const (
	coloringRows = 6
	coloringCols = 7
)

var coloringSymbols = [2]string{"P1", "P2"}

var orthogonal = [4][2]int{{-1, 0}, {1, 0}, {0, -1}, {0, 1}}

type Coloring struct {
	Turn
	Board    [coloringRows][coloringCols]string `json:"board"`
	avoidOwn bool
}

func newColoring(avoidOwn bool) *Coloring {
	g := &Coloring{avoidOwn: avoidOwn}
	g.Reset()
	return g
}

func (g *Coloring) HandleMove(playerIndex int, raw json.RawMessage) error {
	if err := g.check(playerIndex); err != nil {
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
	if !inRange(row, coloringRows) || !inRange(col, coloringCols) {
		return ErrOutOfBounds
	}
	if g.Board[row][col] != "" {
		return ErrOccupied
	}
	if !g.legal(playerIndex, row, col) {
		if g.avoidOwn {
			return errors.New("you cannot play next to your own color")
		}
		return errors.New("you cannot play next to your opponent's color")
	}

	g.Board[row][col] = coloringSymbols[playerIndex]
	if !g.hasMove(1 - playerIndex) {
		g.Winner = coloringSymbols[playerIndex]
	}
	g.pass()
	return nil
}

func (g *Coloring) legal(playerIndex, row, col int) bool {
	forbidden := coloringSymbols[1-playerIndex]
	if g.avoidOwn {
		forbidden = coloringSymbols[playerIndex]
	}
	for _, d := range orthogonal {
		r, c := row+d[0], col+d[1]
		if inRange(r, coloringRows) && inRange(c, coloringCols) && g.Board[r][c] == forbidden {
			return false
		}
	}
	return true
}

func (g *Coloring) hasMove(playerIndex int) bool {
	for r := range coloringRows {
		for c := range coloringCols {
			if g.Board[r][c] == "" && g.legal(playerIndex, r, c) {
				return true
			}
		}
	}
	return false
}

func (g *Coloring) GetGameState() any {
	return g
}

func (g *Coloring) Reset() {
	g.resetTurn()
	g.Board = [coloringRows][coloringCols]string{}
}
