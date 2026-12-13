package games

import (
	"encoding/json"
	"errors"
)

func init() {
	RegisterGame("toads-and-frogs", NewToadsAndFrogs)
}

const (
	toadsCells  = 14
	toadsPieces = 5
)

var toadsSymbols = [2]string{"P1", "P2"}

var toadsDirection = [2]int{1, -1}

type ToadsMove struct {
	From int `json:"from"`
	To   int `json:"to"`
}

type ToadsAndFrogs struct {
	Turn
	Board    [toadsCells]string `json:"board"`
	LastMove *ToadsMove         `json:"lastMove"`
}

func NewToadsAndFrogs() (Game, error) {
	t := &ToadsAndFrogs{}
	t.Reset()
	return t, nil
}

func (t *ToadsAndFrogs) destination(playerIndex, cell int) (int, bool) {
	if !inRange(cell, toadsCells) || t.Board[cell] != toadsSymbols[playerIndex] {
		return 0, false
	}
	step := cell + toadsDirection[playerIndex]
	if !inRange(step, toadsCells) {
		return 0, false
	}
	if t.Board[step] == "" {
		return step, true
	}
	jump := step + toadsDirection[playerIndex]
	if t.Board[step] == toadsSymbols[1-playerIndex] && inRange(jump, toadsCells) && t.Board[jump] == "" {
		return jump, true
	}
	return 0, false
}

func (t *ToadsAndFrogs) HandleMove(playerIndex int, raw json.RawMessage) error {
	if err := t.check(playerIndex); err != nil {
		return err
	}
	move, err := decodeMove[struct {
		Cell *int `json:"cell"`
	}](raw)
	if err != nil {
		return err
	}
	cell, err := required(move.Cell, "cell")
	if err != nil {
		return err
	}
	if !inRange(cell, toadsCells) {
		return ErrOutOfBounds
	}
	to, ok := t.destination(playerIndex, cell)
	if !ok {
		return errors.New("that piece cannot move")
	}

	t.Board[to] = t.Board[cell]
	t.Board[cell] = ""
	t.LastMove = &ToadsMove{From: cell, To: to}

	if !t.canMove(1 - playerIndex) {
		t.Winner = toadsSymbols[playerIndex]
	}
	t.pass()
	return nil
}

func (t *ToadsAndFrogs) canMove(playerIndex int) bool {
	for cell := range toadsCells {
		if _, ok := t.destination(playerIndex, cell); ok {
			return true
		}
	}
	return false
}

func (t *ToadsAndFrogs) GetGameState() any {
	return t
}

func (t *ToadsAndFrogs) Reset() {
	t.resetTurn()
	for cell := range toadsCells {
		switch {
		case cell < toadsPieces:
			t.Board[cell] = toadsSymbols[0]
		case cell >= toadsCells-toadsPieces:
			t.Board[cell] = toadsSymbols[1]
		default:
			t.Board[cell] = ""
		}
	}
	t.LastMove = nil
}
