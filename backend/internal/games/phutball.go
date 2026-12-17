package games

import (
	"encoding/json"
	"errors"
)

func init() {
	RegisterGame("phutball", NewPhutball)
}

const (
	phutballRows = 19
	phutballCols = 15
)

var phutballSymbols = [2]string{"P1", "P2"}

type Phutball struct {
	Turn
	Men      [phutballRows][phutballCols]bool `json:"men"`
	Ball     [2]int                           `json:"ball"`
	LastMove [][2]int                         `json:"lastMove"`
}

func NewPhutball() (Game, error) {
	p := &Phutball{}
	p.Reset()
	return p, nil
}

func (p *Phutball) HandleMove(playerIndex int, raw json.RawMessage) error {
	if err := p.check(playerIndex); err != nil {
		return err
	}
	move, err := decodeMove[struct {
		Place *[2]int  `json:"place"`
		Jumps [][2]int `json:"jumps"`
	}](raw)
	if err != nil {
		return err
	}

	switch {
	case move.Place != nil && len(move.Jumps) > 0:
		return errors.New("place a man or jump, not both")
	case move.Place != nil:
		r, c := move.Place[0], move.Place[1]
		if !inRange(r, phutballRows) || !inRange(c, phutballCols) {
			return ErrOutOfBounds
		}
		if p.Men[r][c] || p.Ball == *move.Place {
			return ErrOccupied
		}
		p.Men[r][c] = true
		p.LastMove = [][2]int{*move.Place}
	case len(move.Jumps) > 0:
		men, ball := p.Men, p.Ball
		for _, to := range move.Jumps {
			if !phutballJump(&men, ball, to) {
				return errors.New("the ball cannot jump there")
			}
			ball = to
		}
		p.LastMove = append([][2]int{p.Ball}, move.Jumps...)
		p.Men, p.Ball = men, ball
		if ball[0] <= 0 {
			p.Winner = phutballSymbols[0]
		} else if ball[0] >= phutballRows-1 {
			p.Winner = phutballSymbols[1]
		}
	default:
		return errors.New("place or jumps is required")
	}
	p.pass()
	return nil
}

func phutballJump(men *[phutballRows][phutballCols]bool, ball, to [2]int) bool {
	if !inRange(ball[0], phutballRows) {
		return false
	}
	for dr := -1; dr <= 1; dr++ {
		for dc := -1; dc <= 1; dc++ {
			if dr == 0 && dc == 0 {
				continue
			}
			r, c := ball[0]+dr, ball[1]+dc
			for inRange(r, phutballRows) && inRange(c, phutballCols) && men[r][c] {
				r, c = r+dr, c+dc
			}
			jumped := r != ball[0]+dr || c != ball[1]+dc
			if !jumped || !inRange(c, phutballCols) || to != [2]int{r, c} {
				continue
			}
			for r, c = ball[0]+dr, ball[1]+dc; to != [2]int{r, c}; r, c = r+dr, c+dc {
				men[r][c] = false
			}
			return true
		}
	}
	return false
}

func (p *Phutball) GetGameState() any {
	return p
}

func (p *Phutball) Reset() {
	p.resetTurn()
	p.Men = [phutballRows][phutballCols]bool{}
	p.Ball = [2]int{phutballRows / 2, phutballCols / 2}
	p.LastMove = nil
}
