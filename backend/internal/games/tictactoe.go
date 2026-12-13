package games

import "encoding/json"

func init() {
	RegisterGame("tic-tac-toe", NewTicTacToe)
}

var ticTacToeSymbols = [2]string{"X", "O"}

var ticTacToeLines = [8][3]int{
	{0, 1, 2}, {3, 4, 5}, {6, 7, 8},
	{0, 3, 6}, {1, 4, 7}, {2, 5, 8},
	{0, 4, 8}, {2, 4, 6},
}

type TicTacToe struct {
	Turn
	Board [9]string `json:"board"`
	moves int
}

func NewTicTacToe() (Game, error) {
	t := &TicTacToe{}
	t.Reset()
	return t, nil
}

func (t *TicTacToe) HandleMove(playerIndex int, raw json.RawMessage) error {
	if err := t.check(playerIndex); err != nil {
		return err
	}
	move, err := decodeMove[struct {
		CellIndex *int `json:"cellIndex"`
	}](raw)
	if err != nil {
		return err
	}
	cell, err := required(move.CellIndex, "cellIndex")
	if err != nil {
		return err
	}
	if !inRange(cell, 9) {
		return ErrOutOfBounds
	}
	if t.Board[cell] != "" {
		return ErrOccupied
	}

	symbol := ticTacToeSymbols[playerIndex]
	t.Board[cell] = symbol
	t.moves++

	if t.hasLine(symbol) {
		t.Winner = symbol
	} else if t.moves == len(t.Board) {
		t.Winner = Draw
	}
	t.pass()
	return nil
}

func (t *TicTacToe) hasLine(symbol string) bool {
	for _, line := range ticTacToeLines {
		if t.Board[line[0]] == symbol && t.Board[line[1]] == symbol && t.Board[line[2]] == symbol {
			return true
		}
	}
	return false
}

func (t *TicTacToe) GetGameState() any {
	return t
}

func (t *TicTacToe) Reset() {
	t.resetTurn()
	t.Board = [9]string{}
	t.moves = 0
}
