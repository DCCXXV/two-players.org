package games

import (
	"encoding/json"
	"errors"
)

func init() {
	RegisterGame("nine-mens-morris", NewMorris)
}

const (
	morrisPoints    = 24
	morrisPieces    = 9
	morrisQuietDraw = 50
)

var morrisSymbols = [2]string{"P1", "P2"}

var morrisMills = [][3]int{
	{0, 1, 2}, {3, 4, 5}, {6, 7, 8}, {9, 10, 11}, {12, 13, 14}, {15, 16, 17}, {18, 19, 20}, {21, 22, 23},
	{0, 9, 21}, {3, 10, 18}, {6, 11, 15}, {1, 4, 7}, {16, 19, 22}, {8, 12, 17}, {5, 13, 20}, {2, 14, 23},
}

var morrisAdjacent = func() [morrisPoints][]int {
	var adjacent [morrisPoints][]int
	for _, mill := range morrisMills {
		for i := range 2 {
			a, b := mill[i], mill[i+1]
			adjacent[a] = append(adjacent[a], b)
			adjacent[b] = append(adjacent[b], a)
		}
	}
	return adjacent
}()

type MorrisMove struct {
	From   *int `json:"from"`
	To     int  `json:"to"`
	Remove *int `json:"remove"`
}

type Morris struct {
	Turn
	Board    [morrisPoints]string `json:"board"`
	InHand   [2]int               `json:"inHand"`
	LastMove *MorrisMove          `json:"lastMove"`
	Quiet    int                  `json:"quiet"`
}

func NewMorris() (Game, error) {
	m := &Morris{}
	m.Reset()
	return m, nil
}

func (m *Morris) HandleMove(playerIndex int, raw json.RawMessage) error {
	if err := m.check(playerIndex); err != nil {
		return err
	}
	move, err := decodeMove[struct {
		From   *int `json:"from"`
		To     *int `json:"to"`
		Remove *int `json:"remove"`
	}](raw)
	if err != nil {
		return err
	}
	to, err := required(move.To, "to")
	if err != nil {
		return err
	}
	if !inRange(to, morrisPoints) {
		return ErrOutOfBounds
	}
	if m.Board[to] != "" {
		return ErrOccupied
	}

	own, enemy := morrisSymbols[playerIndex], morrisSymbols[1-playerIndex]
	if m.InHand[playerIndex] > 0 {
		if move.From != nil {
			return errors.New("place all your pieces before moving")
		}
	} else {
		from, err := required(move.From, "from")
		if err != nil {
			return err
		}
		if !inRange(from, morrisPoints) {
			return ErrOutOfBounds
		}
		if m.Board[from] != own {
			return errors.New("you must move one of your pieces")
		}
		if m.count(playerIndex) > 3 && !morrisNeighbors(from, to) {
			return errors.New("pieces move along a line to a neighbouring point")
		}
	}

	next := m.Board
	if move.From != nil {
		next[*move.From] = ""
	}
	next[to] = own

	if morrisInMill(next, to) {
		remove, err := required(move.Remove, "remove")
		if err != nil {
			return err
		}
		if !inRange(remove, morrisPoints) {
			return ErrOutOfBounds
		}
		if next[remove] != enemy {
			return errors.New("you must remove one of your opponent's pieces")
		}
		if morrisInMill(next, remove) && !morrisAllInMills(next, enemy) {
			return errors.New("pieces in a mill can only be removed when every piece is in a mill")
		}
		next[remove] = ""
	} else if move.Remove != nil {
		return errors.New("you can only remove a piece after closing a mill")
	}

	m.Board = next
	if move.From == nil {
		m.InHand[playerIndex]--
	}
	m.LastMove = &MorrisMove{From: move.From, To: to, Remove: move.Remove}
	if move.Remove != nil || m.InHand[0]+m.InHand[1] > 0 {
		m.Quiet = 0
	} else {
		m.Quiet++
	}

	opponent := 1 - playerIndex
	switch {
	case m.count(opponent)+m.InHand[opponent] < 3 || !m.canMove(opponent):
		m.Winner = own
	case m.Quiet >= morrisQuietDraw:
		m.Winner = Draw
	}
	m.pass()
	return nil
}

func morrisNeighbors(a, b int) bool {
	for _, n := range morrisAdjacent[a] {
		if n == b {
			return true
		}
	}
	return false
}

func morrisInMill(board [morrisPoints]string, point int) bool {
	symbol := board[point]
	if symbol == "" {
		return false
	}
	for _, mill := range morrisMills {
		if (mill[0] == point || mill[1] == point || mill[2] == point) &&
			board[mill[0]] == symbol && board[mill[1]] == symbol && board[mill[2]] == symbol {
			return true
		}
	}
	return false
}

func morrisAllInMills(board [morrisPoints]string, symbol string) bool {
	for point, value := range board {
		if value == symbol && !morrisInMill(board, point) {
			return false
		}
	}
	return true
}

func (m *Morris) count(playerIndex int) int {
	total := 0
	for _, value := range m.Board {
		if value == morrisSymbols[playerIndex] {
			total++
		}
	}
	return total
}

func (m *Morris) canMove(playerIndex int) bool {
	if m.InHand[playerIndex] > 0 || m.count(playerIndex) <= 3 {
		return true
	}
	for point, value := range m.Board {
		if value != morrisSymbols[playerIndex] {
			continue
		}
		for _, n := range morrisAdjacent[point] {
			if m.Board[n] == "" {
				return true
			}
		}
	}
	return false
}

func (m *Morris) GetGameState() any {
	return m
}

func (m *Morris) Reset() {
	m.resetTurn()
	m.Board = [morrisPoints]string{}
	m.InHand = [2]int{morrisPieces, morrisPieces}
	m.LastMove = nil
	m.Quiet = 0
}
