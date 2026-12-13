package games

import (
	"encoding/json"
	"errors"
)

func init() {
	RegisterGame("oware", NewOware)
}

const (
	owarePits      = 12
	owareSide      = 6
	owareSeeds     = 4
	owareHalf      = owarePits * owareSeeds / 2
	owareQuietDraw = 100
)

var owareSymbols = [2]string{"P1", "P2"}

type Oware struct {
	Turn
	Pits     [owarePits]int `json:"pits"`
	Stores   [2]int         `json:"stores"`
	LastMove *int           `json:"lastMove"`
	Captured []int          `json:"captured"`
	Quiet    int            `json:"quiet"`
}

func NewOware() (Game, error) {
	o := &Oware{}
	o.Reset()
	return o, nil
}

func owareOwner(pit int) int {
	return pit / owareSide
}

func owareSideTotal(pits [owarePits]int, playerIndex int) int {
	total := 0
	for i := range owareSide {
		total += pits[playerIndex*owareSide+i]
	}
	return total
}

func owareSow(pits [owarePits]int, pit int) ([owarePits]int, []int) {
	seeds := pits[pit]
	pits[pit] = 0
	last := pit
	for seeds > 0 {
		last = (last + 1) % owarePits
		if last == pit {
			continue
		}
		pits[last]++
		seeds--
	}

	mover := owareOwner(pit)
	var captured []int
	sum := 0
	for i := last; owareOwner(i) != mover && (pits[i] == 2 || pits[i] == 3); i-- {
		captured = append(captured, i)
		sum += pits[i]
		if i%owareSide == 0 {
			break
		}
	}
	if len(captured) == 0 || sum == owareSideTotal(pits, 1-mover) {
		return pits, nil
	}
	return pits, captured
}

func (o *Oware) legal(playerIndex, pit int) bool {
	if owareOwner(pit) != playerIndex || o.Pits[pit] == 0 {
		return false
	}
	if owareSideTotal(o.Pits, 1-playerIndex) > 0 {
		return true
	}
	next, _ := owareSow(o.Pits, pit)
	return owareSideTotal(next, 1-playerIndex) > 0
}

func (o *Oware) hasMove(playerIndex int) bool {
	for i := range owareSide {
		if o.legal(playerIndex, playerIndex*owareSide+i) {
			return true
		}
	}
	return false
}

func (o *Oware) HandleMove(playerIndex int, raw json.RawMessage) error {
	if err := o.check(playerIndex); err != nil {
		return err
	}
	move, err := decodeMove[struct {
		Pit *int `json:"pit"`
	}](raw)
	if err != nil {
		return err
	}
	pit, err := required(move.Pit, "pit")
	if err != nil {
		return err
	}
	if !inRange(pit, owarePits) {
		return ErrOutOfBounds
	}
	if owareOwner(pit) != playerIndex {
		return errors.New("you can only sow from your own pits")
	}
	if o.Pits[pit] == 0 {
		return errors.New("that pit is empty")
	}
	if !o.legal(playerIndex, pit) {
		return errors.New("your opponent has no seeds, so you must give them some")
	}

	next, captured := owareSow(o.Pits, pit)
	for _, i := range captured {
		o.Stores[playerIndex] += next[i]
		next[i] = 0
	}
	o.Pits = next
	o.LastMove = &pit
	o.Captured = captured
	if len(captured) > 0 {
		o.Quiet = 0
	} else {
		o.Quiet++
	}

	opponent := 1 - playerIndex
	switch {
	case o.Stores[playerIndex] > owareHalf:
		o.Winner = owareSymbols[playerIndex]
	case !o.hasMove(opponent):
		o.collect()
	case o.Quiet >= owareQuietDraw:
		o.collect()
	}
	o.pass()
	return nil
}

func (o *Oware) collect() {
	for i := range owarePits {
		o.Stores[owareOwner(i)] += o.Pits[i]
		o.Pits[i] = 0
	}
	switch {
	case o.Stores[0] > o.Stores[1]:
		o.Winner = owareSymbols[0]
	case o.Stores[1] > o.Stores[0]:
		o.Winner = owareSymbols[1]
	default:
		o.Winner = Draw
	}
}

func (o *Oware) GetGameState() any {
	return o
}

func (o *Oware) Reset() {
	o.resetTurn()
	for i := range owarePits {
		o.Pits[i] = owareSeeds
	}
	o.Stores = [2]int{}
	o.LastMove = nil
	o.Captured = nil
	o.Quiet = 0
}
