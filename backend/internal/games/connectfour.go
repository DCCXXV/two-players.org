package games

import (
	"encoding/json"
	"errors"
)

func init() {
	RegisterGame("connect-four", NewConnectFour)
}

const (
	connectFourRows = 6
	connectFourCols = 7
)

var connectFourSymbols = [2]string{"R", "B"}

var connectFourDirections = [4][2]int{{0, 1}, {1, 0}, {1, 1}, {1, -1}}

type ConnectFour struct {
	Turn
	Board        [connectFourRows][connectFourCols]string `json:"board"`
	WinningCells [][2]int                                 `json:"winningCells"`
	moves        int
}

func NewConnectFour() (Game, error) {
	c := &ConnectFour{}
	c.Reset()
	return c, nil
}

func (c *ConnectFour) HandleMove(playerIndex int, raw json.RawMessage) error {
	if err := c.check(playerIndex); err != nil {
		return err
	}
	move, err := decodeMove[struct {
		Column *int `json:"column"`
	}](raw)
	if err != nil {
		return err
	}
	col, err := required(move.Column, "column")
	if err != nil {
		return err
	}
	if !inRange(col, connectFourCols) {
		return ErrOutOfBounds
	}

	row := c.lowestEmptyRow(col)
	if row == -1 {
		return errors.New("column is full")
	}

	symbol := connectFourSymbols[playerIndex]
	c.Board[row][col] = symbol
	c.moves++

	if cells := c.winningLine(row, col, symbol); cells != nil {
		c.Winner = symbol
		c.WinningCells = cells
	} else if c.moves == connectFourRows*connectFourCols {
		c.Winner = Draw
	}
	c.pass()
	return nil
}

func (c *ConnectFour) lowestEmptyRow(col int) int {
	for row := connectFourRows - 1; row >= 0; row-- {
		if c.Board[row][col] == "" {
			return row
		}
	}
	return -1
}

func (c *ConnectFour) winningLine(row, col int, symbol string) [][2]int {
	for _, dir := range connectFourDirections {
		cells := [][2]int{{row, col}}
		for _, sign := range [2]int{1, -1} {
			r, co := row+dir[0]*sign, col+dir[1]*sign
			for inRange(r, connectFourRows) && inRange(co, connectFourCols) && c.Board[r][co] == symbol {
				cells = append(cells, [2]int{r, co})
				r, co = r+dir[0]*sign, co+dir[1]*sign
			}
		}
		if len(cells) >= 4 {
			return cells
		}
	}
	return nil
}

func (c *ConnectFour) GetGameState() any {
	return c
}

func (c *ConnectFour) Reset() {
	c.resetTurn()
	c.Board = [connectFourRows][connectFourCols]string{}
	c.WinningCells = nil
	c.moves = 0
}
