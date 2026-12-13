package games

import (
	"encoding/json"
	"errors"
)

func init() {
	RegisterGame("dots-and-boxes", NewDotsAndBoxes)
}

const dotsAndBoxesSize = 4

var dotsAndBoxesSymbols = [2]string{"P1", "P2"}

type DotsAndBoxes struct {
	Turn
	HLines         [dotsAndBoxesSize + 1][dotsAndBoxesSize]string `json:"hLines"`
	VLines         [dotsAndBoxesSize][dotsAndBoxesSize + 1]string `json:"vLines"`
	Boxes          [dotsAndBoxesSize][dotsAndBoxesSize]string     `json:"boxes"`
	BoxesCompleted int                                            `json:"boxesCompleted"`
	Scores         [2]int                                         `json:"scores"`
}

func NewDotsAndBoxes() (Game, error) {
	d := &DotsAndBoxes{}
	d.Reset()
	return d, nil
}

func (d *DotsAndBoxes) HandleMove(playerIndex int, raw json.RawMessage) error {
	if err := d.check(playerIndex); err != nil {
		return err
	}
	move, err := decodeMove[struct {
		Type string `json:"type"`
		Row  *int   `json:"row"`
		Col  *int   `json:"col"`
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

	symbol := dotsAndBoxesSymbols[playerIndex]
	switch move.Type {
	case "h":
		if !inRange(row, dotsAndBoxesSize+1) || !inRange(col, dotsAndBoxesSize) {
			return ErrOutOfBounds
		}
		if d.HLines[row][col] != "" {
			return errors.New("line is already occupied")
		}
		d.HLines[row][col] = symbol
	case "v":
		if !inRange(row, dotsAndBoxesSize) || !inRange(col, dotsAndBoxesSize+1) {
			return ErrOutOfBounds
		}
		if d.VLines[row][col] != "" {
			return errors.New("line is already occupied")
		}
		d.VLines[row][col] = symbol
	default:
		return errors.New("invalid line type: must be 'h' or 'v'")
	}

	completed := d.claimBoxes(symbol)
	d.BoxesCompleted = completed
	d.Scores[playerIndex] += completed

	if d.Scores[0]+d.Scores[1] == dotsAndBoxesSize*dotsAndBoxesSize {
		switch {
		case d.Scores[0] > d.Scores[1]:
			d.Winner = dotsAndBoxesSymbols[0]
		case d.Scores[1] > d.Scores[0]:
			d.Winner = dotsAndBoxesSymbols[1]
		default:
			d.Winner = Draw
		}
		return nil
	}
	if completed == 0 {
		d.pass()
	}
	return nil
}

func (d *DotsAndBoxes) claimBoxes(symbol string) int {
	completed := 0
	for r := range dotsAndBoxesSize {
		for c := range dotsAndBoxesSize {
			closed := d.HLines[r][c] != "" && d.HLines[r+1][c] != "" &&
				d.VLines[r][c] != "" && d.VLines[r][c+1] != ""
			if closed && d.Boxes[r][c] == "" {
				d.Boxes[r][c] = symbol
				completed++
			}
		}
	}
	return completed
}

func (d *DotsAndBoxes) GetGameState() any {
	return d
}

func (d *DotsAndBoxes) Reset() {
	d.resetTurn()
	d.HLines = [dotsAndBoxesSize + 1][dotsAndBoxesSize]string{}
	d.VLines = [dotsAndBoxesSize][dotsAndBoxesSize + 1]string{}
	d.Boxes = [dotsAndBoxesSize][dotsAndBoxesSize]string{}
	d.BoxesCompleted = 0
	d.Scores = [2]int{}
}
