package games

import (
	"encoding/json"
	"errors"
)

func init() {
	RegisterGame("sprouts", NewSprouts)
}

var sproutsSymbols = [2]string{"P1", "P2"}

var sproutsStart = []sproutsPoint{{500, 240}, {240, 700}, {760, 700}}

type Sprouts struct {
	Turn
	sproutsDrawing
	LastDot int `json:"lastDot"`
}

func NewSprouts() (Game, error) {
	s := &Sprouts{}
	s.Reset()
	return s, nil
}

func (s *Sprouts) HandleMove(playerIndex int, raw json.RawMessage) error {
	if err := s.check(playerIndex); err != nil {
		return err
	}
	move, err := decodeMove[struct {
		From   *int           `json:"from"`
		To     *int           `json:"to"`
		Points []sproutsPoint `json:"points"`
		Dot    *int           `json:"dot"`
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
	dot, err := required(move.Dot, "dot")
	if err != nil {
		return err
	}
	if !inRange(from, len(s.Dots)) || !inRange(to, len(s.Dots)) {
		return ErrOutOfBounds
	}
	if !s.canJoin(from, to) {
		return errors.New("a dot can have at most three lines")
	}
	if !inRange(dot, len(move.Points)) || len(move.Points) > sproutsMaxPoints {
		return errors.New("invalid line")
	}
	for _, p := range move.Points {
		for _, value := range p {
			if value < sproutsMargin || value > sproutsSize-sproutsMargin {
				return ErrOutOfBounds
			}
		}
	}

	path := make([]sproutsPoint, 0, len(move.Points)+2)
	path = append(path, s.Dots[from])
	path = append(path, move.Points...)
	path = append(path, s.Dots[to])
	if !s.isClear(path, from, to) {
		return errors.New("lines cannot cross or touch")
	}
	for _, other := range s.Dots {
		if sproutsDot(move.Points[dot], other, other) < sproutsDotGap*sproutsDotGap {
			return errors.New("the new dot is too close to another dot")
		}
	}

	added := len(s.Dots)
	s.Dots = append(s.Dots, move.Points[dot])
	s.Arcs = append(s.Arcs,
		sproutsArc{from, added, append([]sproutsPoint{}, path[:dot+2]...), playerIndex},
		sproutsArc{added, to, append([]sproutsPoint{}, path[dot+1:]...), playerIndex},
	)
	s.LastDot = added
	if !s.hasMove() {
		s.Winner = sproutsSymbols[playerIndex]
	}
	s.sproutsDrawing = relaxSprouts(s.sproutsDrawing)
	s.pass()
	return nil
}

func (s *Sprouts) GetGameState() any {
	return s
}

func (s *Sprouts) Reset() {
	s.resetTurn()
	s.Dots = append([]sproutsPoint{}, sproutsStart...)
	s.Arcs = []sproutsArc{}
	s.LastDot = -1
}
