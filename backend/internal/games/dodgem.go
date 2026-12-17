package games

import (
	"encoding/json"
	"errors"
)

func init() {
	RegisterGame("dodgem", NewDodgem)
}

const (
	dodgemSize       = 4
	dodgemRepetition = 3
)

var dodgemSymbols = [2]string{"P1", "P2"}

var dodgemSteps = map[string][2]int{
	"up":    {-1, 0},
	"down":  {1, 0},
	"left":  {0, -1},
	"right": {0, 1},
}

var dodgemBackwards = [2]string{"left", "down"}

type dodgemBoard = [dodgemSize][dodgemSize]string

type DodgemMove struct {
	Row       int    `json:"row"`
	Col       int    `json:"col"`
	Direction string `json:"direction"`
}

type Dodgem struct {
	Turn
	Board    dodgemBoard `json:"board"`
	Escaped  [2]int      `json:"escaped"`
	LastMove *DodgemMove `json:"lastMove"`
	seen     map[dodgemPosition]int
}

type dodgemPosition struct {
	board dodgemBoard
	turn  int
}

func NewDodgem() (Game, error) {
	d := &Dodgem{}
	d.Reset()
	return d, nil
}

func (d *Dodgem) HandleMove(playerIndex int, raw json.RawMessage) error {
	if err := d.check(playerIndex); err != nil {
		return err
	}
	move, err := decodeMove[struct {
		Row       *int   `json:"row"`
		Col       *int   `json:"col"`
		Direction string `json:"direction"`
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
	if !inRange(row, dodgemSize) || !inRange(col, dodgemSize) {
		return ErrOutOfBounds
	}
	if d.Board[row][col] != dodgemSymbols[playerIndex] {
		return errors.New("you can only move your own cars")
	}
	if !d.canMove(playerIndex, row, col, move.Direction) {
		return errors.New("that car cannot move there")
	}

	step := dodgemSteps[move.Direction]
	toRow, toCol := row+step[0], col+step[1]
	d.Board[row][col] = ""
	if dodgemExits(playerIndex, toRow, toCol) {
		d.Escaped[playerIndex]++
	} else {
		d.Board[toRow][toCol] = dodgemSymbols[playerIndex]
	}
	d.LastMove = &DodgemMove{row, col, move.Direction}
	d.pass()

	position := dodgemPosition{d.Board, d.CurrentTurn}
	d.seen[position]++
	switch {
	case d.Escaped[playerIndex] == dodgemSize-1:
		d.Winner = dodgemSymbols[playerIndex]
	case !d.hasMove(1 - playerIndex):
		d.Winner = dodgemSymbols[1-playerIndex]
	case d.seen[position] == dodgemRepetition:
		d.Winner = Draw
	}
	return nil
}

func dodgemExits(playerIndex, row, col int) bool {
	if playerIndex == 0 {
		return col == dodgemSize
	}
	return row == -1
}

func (d *Dodgem) canMove(playerIndex, row, col int, direction string) bool {
	step, ok := dodgemSteps[direction]
	if !ok || direction == dodgemBackwards[playerIndex] {
		return false
	}
	toRow, toCol := row+step[0], col+step[1]
	if dodgemExits(playerIndex, toRow, toCol) {
		return true
	}
	return inRange(toRow, dodgemSize) && inRange(toCol, dodgemSize) && d.Board[toRow][toCol] == ""
}

func (d *Dodgem) hasMove(playerIndex int) bool {
	for r := range dodgemSize {
		for c := range dodgemSize {
			if d.Board[r][c] != dodgemSymbols[playerIndex] {
				continue
			}
			for direction := range dodgemSteps {
				if d.canMove(playerIndex, r, c, direction) {
					return true
				}
			}
		}
	}
	return false
}

func (d *Dodgem) GetGameState() any {
	return d
}

func (d *Dodgem) Reset() {
	d.resetTurn()
	d.Board = dodgemBoard{}
	for i := range dodgemSize - 1 {
		d.Board[i][0] = dodgemSymbols[0]
		d.Board[dodgemSize-1][i+1] = dodgemSymbols[1]
	}
	d.Escaped = [2]int{}
	d.LastMove = nil
	d.seen = map[dodgemPosition]int{{d.Board, 0}: 1}
}
