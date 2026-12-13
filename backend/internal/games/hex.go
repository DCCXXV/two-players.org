package games

import (
	"encoding/json"
	"errors"
)

func init() {
	RegisterGame("hex", NewHex)
}

const hexSize = 11

var hexSymbols = [2]string{"P1", "P2"}

var hexNeighbors = [6][2]int{{-1, 0}, {-1, 1}, {0, -1}, {0, 1}, {1, -1}, {1, 0}}

type Hex struct {
	Turn
	Board       [hexSize][hexSize]string `json:"board"`
	WinningPath [][2]int                 `json:"winningPath"`
	Moves       int                      `json:"moves"`
	Swapped     bool                     `json:"swapped"`
}

func NewHex() (Game, error) {
	h := &Hex{}
	h.Reset()
	return h, nil
}

func (h *Hex) HandleMove(playerIndex int, raw json.RawMessage) error {
	if err := h.check(playerIndex); err != nil {
		return err
	}
	move, err := decodeMove[struct {
		Row  *int `json:"row"`
		Col  *int `json:"col"`
		Swap bool `json:"swap"`
	}](raw)
	if err != nil {
		return err
	}

	if move.Swap {
		return h.swap(playerIndex)
	}

	row, err := required(move.Row, "row")
	if err != nil {
		return err
	}
	col, err := required(move.Col, "col")
	if err != nil {
		return err
	}
	if !inRange(row, hexSize) || !inRange(col, hexSize) {
		return ErrOutOfBounds
	}
	if h.Board[row][col] != "" {
		return ErrOccupied
	}

	symbol := hexSymbols[playerIndex]
	h.Board[row][col] = symbol
	h.Moves++
	if path := h.connection(playerIndex); path != nil {
		h.Winner = symbol
		h.WinningPath = path
	}
	h.pass()
	return nil
}

func (h *Hex) swap(playerIndex int) error {
	if playerIndex != 1 || h.Moves != 1 || h.Swapped {
		return errors.New("swap is only allowed as the second move")
	}
	for r := range hexSize {
		for c := range hexSize {
			if h.Board[r][c] == hexSymbols[0] {
				h.Board[r][c] = ""
				h.Board[c][r] = hexSymbols[1]
			}
		}
	}
	h.Swapped = true
	h.Moves++
	h.pass()
	return nil
}

func (h *Hex) connection(playerIndex int) [][2]int {
	symbol := hexSymbols[playerIndex]
	cell := func(i, j int) [2]int {
		if playerIndex == 0 {
			return [2]int{i, j}
		}
		return [2]int{j, i}
	}

	parent := map[[2]int][2]int{}
	queue := [][2]int{}
	for j := range hexSize {
		start := cell(0, j)
		if h.Board[start[0]][start[1]] == symbol {
			parent[start] = start
			queue = append(queue, start)
		}
	}

	for len(queue) > 0 {
		current := queue[0]
		queue = queue[1:]
		end := current[0]
		if playerIndex == 1 {
			end = current[1]
		}
		if end == hexSize-1 {
			path := [][2]int{current}
			for parent[current] != current {
				current = parent[current]
				path = append(path, current)
			}
			return path
		}
		for _, d := range hexNeighbors {
			next := [2]int{current[0] + d[0], current[1] + d[1]}
			if !inRange(next[0], hexSize) || !inRange(next[1], hexSize) {
				continue
			}
			if _, seen := parent[next]; seen || h.Board[next[0]][next[1]] != symbol {
				continue
			}
			parent[next] = current
			queue = append(queue, next)
		}
	}
	return nil
}

func (h *Hex) GetGameState() any {
	return h
}

func (h *Hex) Reset() {
	h.resetTurn()
	h.Board = [hexSize][hexSize]string{}
	h.WinningPath = nil
	h.Moves = 0
	h.Swapped = false
}
