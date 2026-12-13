package games

import "encoding/json"

func init() {
	RegisterGame("domineering", NewDomineering)
}

const domineeringSize = 8

var domineeringSymbols = [2]string{"H", "V"}

type Domineering struct {
	Turn
	Board [domineeringSize][domineeringSize]string `json:"board"`
}

func NewDomineering() (Game, error) {
	d := &Domineering{}
	d.Reset()
	return d, nil
}

func (d *Domineering) HandleMove(playerIndex int, raw json.RawMessage) error {
	if err := d.check(playerIndex); err != nil {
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
	if !inRange(row, domineeringSize) || !inRange(col, domineeringSize) {
		return ErrOutOfBounds
	}

	symbol := domineeringSymbols[playerIndex]
	row2, col2 := domineeringPartner(symbol, row, col)
	if d.Board[row][col] != "" || d.Board[row2][col2] != "" {
		return ErrOccupied
	}
	d.Board[row][col] = symbol
	d.Board[row2][col2] = symbol

	if !d.hasValidMoves(domineeringSymbols[1-playerIndex]) {
		d.Winner = symbol
	}
	d.pass()
	return nil
}

func domineeringPartner(symbol string, row, col int) (int, int) {
	last := domineeringSize - 1
	if symbol == "H" {
		if col == last {
			return row, col - 1
		}
		return row, col + 1
	}
	if row == last {
		return row - 1, col
	}
	return row + 1, col
}

func (d *Domineering) hasValidMoves(symbol string) bool {
	for r := range domineeringSize {
		for c := range domineeringSize {
			if d.Board[r][c] != "" {
				continue
			}
			if symbol == "H" && c+1 < domineeringSize && d.Board[r][c+1] == "" {
				return true
			}
			if symbol == "V" && r+1 < domineeringSize && d.Board[r+1][c] == "" {
				return true
			}
		}
	}
	return false
}

func (d *Domineering) GetGameState() any {
	return d
}

func (d *Domineering) Reset() {
	d.resetTurn()
	d.Board = [domineeringSize][domineeringSize]string{}
}
