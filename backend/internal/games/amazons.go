package games

import (
	"encoding/json"
	"errors"
)

func init() {
	RegisterGame("amazons", NewAmazons)
}

const (
	amazonsSize  = 10
	amazonsArrow = "X"
)

var amazonsSymbols = [2]string{"P1", "P2"}

var amazonsStart = [2][4][2]int{
	{{6, 0}, {9, 3}, {9, 6}, {6, 9}},
	{{3, 0}, {0, 3}, {0, 6}, {3, 9}},
}

var queenDirections = [8][2]int{{-1, -1}, {-1, 0}, {-1, 1}, {0, -1}, {0, 1}, {1, -1}, {1, 0}, {1, 1}}

type AmazonsMove struct {
	From  [2]int `json:"from"`
	To    [2]int `json:"to"`
	Arrow [2]int `json:"arrow"`
}

type Amazons struct {
	Turn
	Board    [amazonsSize][amazonsSize]string `json:"board"`
	LastMove *AmazonsMove                     `json:"lastMove"`
}

func NewAmazons() (Game, error) {
	a := &Amazons{}
	a.Reset()
	return a, nil
}

func (a *Amazons) HandleMove(playerIndex int, raw json.RawMessage) error {
	if err := a.check(playerIndex); err != nil {
		return err
	}
	move, err := decodeMove[struct {
		From  *[2]int `json:"from"`
		To    *[2]int `json:"to"`
		Arrow *[2]int `json:"arrow"`
	}](raw)
	if err != nil {
		return err
	}
	from, err := required(move.From, "from")
	if err != nil {
		return err
	}
	to, err := required(move.To, "to")
	if err != nil {
		return err
	}
	arrow, err := required(move.Arrow, "arrow")
	if err != nil {
		return err
	}
	for _, square := range [3][2]int{from, to, arrow} {
		if !inRange(square[0], amazonsSize) || !inRange(square[1], amazonsSize) {
			return ErrOutOfBounds
		}
	}

	symbol := amazonsSymbols[playerIndex]
	if a.Board[from[0]][from[1]] != symbol {
		return errors.New("you must move one of your amazons")
	}
	if !a.queenPath(from, to, from) {
		return errors.New("amazons move like chess queens through empty squares")
	}
	a.Board[from[0]][from[1]] = ""
	a.Board[to[0]][to[1]] = symbol
	if !a.queenPath(to, arrow, to) {
		a.Board[to[0]][to[1]] = ""
		a.Board[from[0]][from[1]] = symbol
		return errors.New("arrows fly like chess queens through empty squares")
	}
	a.Board[arrow[0]][arrow[1]] = amazonsArrow
	a.LastMove = &AmazonsMove{From: from, To: to, Arrow: arrow}

	if !a.canMove(amazonsSymbols[1-playerIndex]) {
		a.Winner = symbol
	}
	a.pass()
	return nil
}

func (a *Amazons) queenPath(from, to, ignore [2]int) bool {
	dr, dc := sign(to[0]-from[0]), sign(to[1]-from[1])
	if from == to || (from[0] != to[0] && from[1] != to[1] && abs(to[0]-from[0]) != abs(to[1]-from[1])) {
		return false
	}
	for r, c := from[0]+dr, from[1]+dc; ; r, c = r+dr, c+dc {
		if a.Board[r][c] != "" && [2]int{r, c} != ignore {
			return false
		}
		if r == to[0] && c == to[1] {
			return true
		}
	}
}

func (a *Amazons) canMove(symbol string) bool {
	for r := range amazonsSize {
		for c := range amazonsSize {
			if a.Board[r][c] != symbol {
				continue
			}
			for _, d := range queenDirections {
				nr, nc := r+d[0], c+d[1]
				if inRange(nr, amazonsSize) && inRange(nc, amazonsSize) && a.Board[nr][nc] == "" {
					return true
				}
			}
		}
	}
	return false
}

func sign(value int) int {
	switch {
	case value > 0:
		return 1
	case value < 0:
		return -1
	}
	return 0
}

func abs(value int) int {
	if value < 0 {
		return -value
	}
	return value
}

func (a *Amazons) GetGameState() any {
	return a
}

func (a *Amazons) Reset() {
	a.resetTurn()
	a.Board = [amazonsSize][amazonsSize]string{}
	for player, squares := range amazonsStart {
		for _, square := range squares {
			a.Board[square[0]][square[1]] = amazonsSymbols[player]
		}
	}
	a.LastMove = nil
}
