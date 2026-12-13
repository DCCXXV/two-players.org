package games

import (
	"encoding/json"
	"errors"
)

func init() {
	RegisterGame("clobber", NewClobber)
}

const (
	clobberRows = 5
	clobberCols = 6
)

var clobberSymbols = [2]string{"P1", "P2"}

type ClobberMove struct {
	From [2]int `json:"from"`
	To   [2]int `json:"to"`
}

type Clobber struct {
	Turn
	Board    [clobberRows][clobberCols]string `json:"board"`
	LastMove *ClobberMove                     `json:"lastMove"`
}

func NewClobber() (Game, error) {
	c := &Clobber{}
	c.Reset()
	return c, nil
}

func (c *Clobber) HandleMove(playerIndex int, raw json.RawMessage) error {
	if err := c.check(playerIndex); err != nil {
		return err
	}
	move, err := decodeMove[struct {
		From *[2]int `json:"from"`
		To   *[2]int `json:"to"`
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
	if !c.onBoard(from) || !c.onBoard(to) {
		return ErrOutOfBounds
	}
	if abs(from[0]-to[0])+abs(from[1]-to[1]) != 1 {
		return errors.New("stones move one square orthogonally")
	}
	symbol := clobberSymbols[playerIndex]
	if c.Board[from[0]][from[1]] != symbol {
		return errors.New("you must move one of your stones")
	}
	if c.Board[to[0]][to[1]] != clobberSymbols[1-playerIndex] {
		return errors.New("you must capture an opponent's stone")
	}

	c.Board[from[0]][from[1]] = ""
	c.Board[to[0]][to[1]] = symbol
	c.LastMove = &ClobberMove{From: from, To: to}

	if !c.canMove(1 - playerIndex) {
		c.Winner = symbol
	}
	c.pass()
	return nil
}

func (c *Clobber) onBoard(square [2]int) bool {
	return inRange(square[0], clobberRows) && inRange(square[1], clobberCols)
}

func (c *Clobber) canMove(playerIndex int) bool {
	own, enemy := clobberSymbols[playerIndex], clobberSymbols[1-playerIndex]
	for r := range clobberRows {
		for col := range clobberCols {
			if c.Board[r][col] != own {
				continue
			}
			for _, d := range orthogonal {
				next := [2]int{r + d[0], col + d[1]}
				if c.onBoard(next) && c.Board[next[0]][next[1]] == enemy {
					return true
				}
			}
		}
	}
	return false
}

func (c *Clobber) GetGameState() any {
	return c
}

func (c *Clobber) Reset() {
	c.resetTurn()
	for r := range clobberRows {
		for col := range clobberCols {
			c.Board[r][col] = clobberSymbols[(r+col)%2]
		}
	}
	c.LastMove = nil
}
