package games

import (
	"encoding/json"
	"errors"
)

func init() {
	RegisterGame("konane", NewKonane)
}

const konaneSize = 6

var konaneSymbols = [2]string{"P1", "P2"}

var konaneOpenings = [][2]int{{2, 2}, {3, 3}, {0, 0}, {konaneSize - 1, konaneSize - 1}}

type KonaneMove struct {
	From   *[2]int `json:"from,omitempty"`
	To     *[2]int `json:"to,omitempty"`
	Remove *[2]int `json:"remove,omitempty"`
}

type Konane struct {
	Turn
	Board    [konaneSize][konaneSize]string `json:"board"`
	Removed  int                            `json:"removed"`
	FirstOut *[2]int                        `json:"firstOut"`
	LastMove *KonaneMove                    `json:"lastMove"`
}

func NewKonane() (Game, error) {
	k := &Konane{}
	k.Reset()
	return k, nil
}

func konaneOnBoard(square [2]int) bool {
	return inRange(square[0], konaneSize) && inRange(square[1], konaneSize)
}

func (k *Konane) HandleMove(playerIndex int, raw json.RawMessage) error {
	if err := k.check(playerIndex); err != nil {
		return err
	}
	move, err := decodeMove[KonaneMove](raw)
	if err != nil {
		return err
	}
	own := konaneSymbols[playerIndex]

	if k.Removed < 2 {
		square, err := required(move.Remove, "remove")
		if err != nil {
			return err
		}
		if !konaneOnBoard(square) {
			return ErrOutOfBounds
		}
		if k.Board[square[0]][square[1]] != own {
			return errors.New("you must remove one of your own stones")
		}
		if !k.canRemove(square) {
			if k.Removed == 0 {
				return errors.New("the first stone removed must come from the centre or a corner")
			}
			return errors.New("the second stone removed must sit next to the empty square")
		}
		k.Board[square[0]][square[1]] = ""
		if k.Removed == 0 {
			k.FirstOut = &square
		}
		k.Removed++
		k.LastMove = &KonaneMove{Remove: &square}
	} else {
		from, err := required(move.From, "from")
		if err != nil {
			return err
		}
		to, err := required(move.To, "to")
		if err != nil {
			return err
		}
		if !konaneOnBoard(from) || !konaneOnBoard(to) {
			return ErrOutOfBounds
		}
		if k.Board[from[0]][from[1]] != own {
			return errors.New("you must move one of your stones")
		}
		if !k.isJump(playerIndex, from, to) {
			return errors.New("stones jump in a straight line over enemy stones into empty squares")
		}
		dr, dc := sign(to[0]-from[0]), sign(to[1]-from[1])
		for r, c := from[0], from[1]; r != to[0] || c != to[1]; r, c = r+2*dr, c+2*dc {
			k.Board[r+dr][c+dc] = ""
		}
		k.Board[from[0]][from[1]] = ""
		k.Board[to[0]][to[1]] = own
		k.LastMove = &KonaneMove{From: &from, To: &to}
	}

	if k.Removed == 2 && !k.canMove(1-playerIndex) {
		k.Winner = own
	}
	k.pass()
	return nil
}

func (k *Konane) canRemove(square [2]int) bool {
	if k.Removed == 0 {
		for _, s := range konaneOpenings {
			if s == square {
				return true
			}
		}
		return false
	}
	return k.FirstOut != nil && abs(square[0]-k.FirstOut[0])+abs(square[1]-k.FirstOut[1]) == 1
}

func (k *Konane) isJump(playerIndex int, from, to [2]int) bool {
	for _, d := range orthogonal {
		for _, landing := range k.jumps(playerIndex, from, d) {
			if landing == to {
				return true
			}
		}
	}
	return false
}

func (k *Konane) jumps(playerIndex int, from [2]int, d [2]int) [][2]int {
	enemy := konaneSymbols[1-playerIndex]
	var landings [][2]int
	r, c := from[0], from[1]
	for {
		over := [2]int{r + d[0], c + d[1]}
		land := [2]int{r + 2*d[0], c + 2*d[1]}
		if !konaneOnBoard(land) || k.Board[over[0]][over[1]] != enemy || k.Board[land[0]][land[1]] != "" {
			return landings
		}
		landings = append(landings, land)
		r, c = land[0], land[1]
	}
}

func (k *Konane) canMove(playerIndex int) bool {
	own := konaneSymbols[playerIndex]
	for r := range konaneSize {
		for c := range konaneSize {
			if k.Board[r][c] != own {
				continue
			}
			for _, d := range orthogonal {
				if len(k.jumps(playerIndex, [2]int{r, c}, d)) > 0 {
					return true
				}
			}
		}
	}
	return false
}

func (k *Konane) GetGameState() any {
	return k
}

func (k *Konane) Reset() {
	k.resetTurn()
	for r := range konaneSize {
		for c := range konaneSize {
			k.Board[r][c] = konaneSymbols[(r+c)%2]
		}
	}
	k.Removed = 0
	k.FirstOut = nil
	k.LastMove = nil
}
