package games

import (
	"encoding/json"
	"errors"
)

func init() {
	RegisterGame("hackenbush", NewHackenbush)
}

var hackenbushSymbols = [2]string{"P1", "P2"}

type Hackenbush struct {
	Turn
	Nodes    [][2]float64 `json:"nodes"`
	Edges    [][3]int     `json:"edges"`
	Alive    []bool       `json:"alive"`
	LastEdge int          `json:"lastEdge"`
}

func NewHackenbush() (Game, error) {
	h := &Hackenbush{}
	h.Reset()
	return h, nil
}

func (h *Hackenbush) HandleMove(playerIndex int, raw json.RawMessage) error {
	if err := h.check(playerIndex); err != nil {
		return err
	}
	move, err := decodeMove[struct {
		Edge *int `json:"edge"`
	}](raw)
	if err != nil {
		return err
	}
	edge, err := required(move.Edge, "edge")
	if err != nil {
		return err
	}
	if !inRange(edge, len(h.Edges)) {
		return ErrOutOfBounds
	}
	if !h.Alive[edge] {
		return errors.New("that edge is already gone")
	}
	if h.Edges[edge][2] != playerIndex {
		return errors.New("you can only cut edges of your own color")
	}

	h.Alive[edge] = false
	h.dropFloating()
	h.LastEdge = edge

	if !h.hasEdge(1 - playerIndex) {
		h.Winner = hackenbushSymbols[playerIndex]
	}
	h.pass()
	return nil
}

func (h *Hackenbush) dropFloating() {
	grounded := map[int]bool{}
	queue := []int{}
	for node, position := range h.Nodes {
		if position[1] == 0 {
			grounded[node] = true
			queue = append(queue, node)
		}
	}
	for len(queue) > 0 {
		node := queue[0]
		queue = queue[1:]
		for i, e := range h.Edges {
			if !h.Alive[i] {
				continue
			}
			for _, pair := range [2][2]int{{e[0], e[1]}, {e[1], e[0]}} {
				if pair[0] == node && !grounded[pair[1]] {
					grounded[pair[1]] = true
					queue = append(queue, pair[1])
				}
			}
		}
	}
	for i, e := range h.Edges {
		if h.Alive[i] && !grounded[e[0]] && !grounded[e[1]] {
			h.Alive[i] = false
		}
	}
}

func (h *Hackenbush) hasEdge(playerIndex int) bool {
	for i, e := range h.Edges {
		if h.Alive[i] && e[2] == playerIndex {
			return true
		}
	}
	return false
}

func (h *Hackenbush) GetGameState() any {
	return h
}

func (h *Hackenbush) Reset() {
	h.resetTurn()
	picture := generateHackenbush(newRandom())
	h.Nodes = picture.Nodes
	h.Edges = picture.Edges
	h.Alive = make([]bool, len(h.Edges))
	for i := range h.Alive {
		h.Alive[i] = true
	}
	h.LastEdge = -1
}
