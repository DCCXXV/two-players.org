package games

import (
	"encoding/json"
)

func init() {
	RegisterGame("gomoku", NewGomoku)
}

const (
	gomokuSize = 15
	gomokuRun  = 5
)

var gomokuSymbols = [2]string{"P1", "P2"}

type Gomoku struct {
	Turn
	Board       [gomokuSize][gomokuSize]string `json:"board"`
	LastMove    *[2]int                        `json:"lastMove"`
	WinningLine [][2]int                       `json:"winningLine"`
	Moves       int                            `json:"moves"`
}

func NewGomoku() (Game, error) {
	g := &Gomoku{}
	g.Reset()
	return g, nil
}

func (g *Gomoku) HandleMove(playerIndex int, raw json.RawMessage) error {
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
	if !inRange(row, gomokuSize) || !inRange(col, gomokuSize) {
		return ErrOutOfBounds
	}
	if g.Board[row][col] != "" {
		return ErrOccupied
	}

	symbol := gomokuSymbols[playerIndex]
	g.Board[row][col] = symbol
	g.LastMove = &[2]int{row, col}
	g.Moves++

	if line := g.lineThrough(row, col); line != nil {
		g.WinningLine = line
		g.Winner = symbol
	} else if g.Moves == gomokuSize*gomokuSize {
		g.Winner = Draw
	}
	g.pass()
	return nil
}

func (g *Gomoku) lineThrough(row, col int) [][2]int {
	symbol := g.Board[row][col]
	for _, d := range [][2]int{{0, 1}, {1, 0}, {1, 1}, {1, -1}} {
		line := [][2]int{{row, col}}
		for _, sign := range []int{-1, 1} {
			r, c := row+sign*d[0], col+sign*d[1]
			for inRange(r, gomokuSize) && inRange(c, gomokuSize) && g.Board[r][c] == symbol {
				line = append(line, [2]int{r, c})
				r, c = r+sign*d[0], c+sign*d[1]
			}
		}
		if len(line) >= gomokuRun {
			return line
		}
	}
	return nil
}

func (g *Gomoku) GetGameState() any {
	return g
}

func (g *Gomoku) Reset() {
	g.resetTurn()
	g.Board = [gomokuSize][gomokuSize]string{}
	g.LastMove = nil
	g.WinningLine = nil
	g.Moves = 0
}
