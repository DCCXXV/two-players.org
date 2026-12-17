package games

import (
	"encoding/json"
	"errors"
)

func init() {
	RegisterGame("kayles", NewKayles)
}

const (
	kaylesPins   = 13
	kaylesFallen = 1
)

var kaylesSymbols = [2]string{"P1", "P2"}

type Kayles struct {
	Turn
	Pins     [kaylesPins]bool `json:"pins"`
	LastMove []int            `json:"lastMove"`
}

func NewKayles() (Game, error) {
	k := &Kayles{}
	k.Reset()
	return k, nil
}

func (k *Kayles) HandleMove(playerIndex int, raw json.RawMessage) error {
	if err := k.check(playerIndex); err != nil {
		return err
	}
	move, err := decodeMove[struct {
		Pin   *int `json:"pin"`
		Count *int `json:"count"`
	}](raw)
	if err != nil {
		return err
	}
	pin, err := required(move.Pin, "pin")
	if err != nil {
		return err
	}
	count, err := required(move.Count, "count")
	if err != nil {
		return err
	}
	if count != 1 && count != 2 {
		return errors.New("you can only knock down one or two pins")
	}
	if !inRange(pin, kaylesPins) || !inRange(pin+count-1, kaylesPins) {
		return ErrOutOfBounds
	}
	if !k.Pins[pin] || !k.Pins[pin+count-1] {
		return errors.New("that pin is already down")
	}

	k.LastMove = []int{}
	for i := pin; i < pin+count; i++ {
		k.Pins[i] = false
		k.LastMove = append(k.LastMove, i)
	}
	if k.Pins == [kaylesPins]bool{} {
		k.Winner = kaylesSymbols[playerIndex]
	}
	k.pass()
	return nil
}

func (k *Kayles) GetGameState() any {
	return k
}

func (k *Kayles) Reset() {
	k.resetTurn()
	for i := range k.Pins {
		k.Pins[i] = i != kaylesFallen
	}
	k.LastMove = nil
}
