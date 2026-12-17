package games

import (
	"encoding/json"
	"errors"
)

func init() {
	RegisterGame("sim", NewSim)
}

const simDots = 6

var simSymbols = [2]string{"P1", "P2"}

type Sim struct {
	Turn
	Lines    [simDots][simDots]string `json:"lines"`
	LastMove []int                    `json:"lastMove"`
	Triangle []int                    `json:"triangle"`
}

func NewSim() (Game, error) {
	s := &Sim{}
	s.Reset()
	return s, nil
}

func (s *Sim) HandleMove(playerIndex int, raw json.RawMessage) error {
	if err := s.check(playerIndex); err != nil {
		return err
	}
	move, err := decodeMove[struct {
		From *int `json:"from"`
		To   *int `json:"to"`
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
	if !inRange(from, simDots) || !inRange(to, simDots) {
		return ErrOutOfBounds
	}
	if from == to {
		return errors.New("a line must join two different dots")
	}
	if s.Lines[from][to] != "" {
		return errors.New("those dots are already joined")
	}

	symbol := simSymbols[playerIndex]
	s.Lines[from][to] = symbol
	s.Lines[to][from] = symbol
	s.LastMove = []int{from, to}
	for dot := range simDots {
		if s.Lines[from][dot] == symbol && s.Lines[to][dot] == symbol {
			s.Triangle = []int{from, to, dot}
			s.Winner = simSymbols[1-playerIndex]
			break
		}
	}
	s.pass()
	return nil
}

func (s *Sim) GetGameState() any {
	return s
}

func (s *Sim) Reset() {
	s.resetTurn()
	s.Lines = [simDots][simDots]string{}
	s.LastMove = nil
	s.Triangle = nil
}
