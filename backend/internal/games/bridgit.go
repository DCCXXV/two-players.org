package games

import (
	"encoding/json"
	"errors"
)

func init() {
	RegisterGame("bridg-it", NewBridgIt)
}

const (
	bridgItOrder = 6
	bridgItSize  = 2*bridgItOrder + 1
)

var bridgItSymbols = [2]string{"P1", "P2"}

type BridgIt struct {
	Turn
	Board       [bridgItSize][bridgItSize]string `json:"board"`
	LastMove    *[2]int                          `json:"lastMove"`
	WinningPath [][2]int                         `json:"winningPath"`
}

func NewBridgIt() (Game, error) {
	b := &BridgIt{}
	b.Reset()
	return b, nil
}

func (b *BridgIt) HandleMove(playerIndex int, raw json.RawMessage) error {
	if err := b.check(playerIndex); err != nil {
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
	if row < 1 || col < 1 || row > bridgItSize-2 || col > bridgItSize-2 {
		return ErrOutOfBounds
	}
	if row%2 != col%2 {
		return errors.New("a bridge must go between two dots")
	}
	if b.Board[row][col] != "" {
		return ErrOccupied
	}

	b.Board[row][col] = bridgItSymbols[playerIndex]
	b.LastMove = &[2]int{row, col}
	if path := b.connection(playerIndex); path != nil {
		b.Winner = bridgItSymbols[playerIndex]
		b.WinningPath = path
	}
	b.pass()
	return nil
}

func (b *BridgIt) connection(playerIndex int) [][2]int {
	symbol := bridgItSymbols[playerIndex]
	parent := map[[2]int][2]int{}
	queue := [][2]int{}
	for i := 1; i < bridgItSize; i += 2 {
		start := [2]int{0, i}
		if playerIndex == 1 {
			start = [2]int{i, 0}
		}
		parent[start] = start
		queue = append(queue, start)
	}

	for len(queue) > 0 {
		current := queue[0]
		queue = queue[1:]
		if current[playerIndex] == bridgItSize-1 {
			path := [][2]int{current}
			for parent[current] != current {
				current = parent[current]
				path = append(path, current)
			}
			return path
		}
		for _, d := range [4][2]int{{-1, 0}, {1, 0}, {0, -1}, {0, 1}} {
			next := [2]int{current[0] + 2*d[0], current[1] + 2*d[1]}
			if !inRange(next[0], bridgItSize) || !inRange(next[1], bridgItSize) {
				continue
			}
			if _, seen := parent[next]; seen || b.Board[current[0]+d[0]][current[1]+d[1]] != symbol {
				continue
			}
			parent[next] = current
			queue = append(queue, next)
		}
	}
	return nil
}

func (b *BridgIt) GetGameState() any {
	return b
}

func (b *BridgIt) Reset() {
	b.resetTurn()
	b.Board = [bridgItSize][bridgItSize]string{}
	b.LastMove = nil
	b.WinningPath = nil
}
