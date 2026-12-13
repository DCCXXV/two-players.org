package games

import (
	"testing"
)

func TestGomokuFiveInARowWins(t *testing.T) {
	game, _ := NewGomoku()
	for col := range 4 {
		mustMove(t, game, 0, map[string]int{"row": 7, "col": col})
		mustMove(t, game, 1, map[string]int{"row": 8, "col": col})
	}
	g := game.(*Gomoku)
	if g.Winner != "" {
		t.Fatalf("four in a row must not win, got %q", g.Winner)
	}
	if err := move(t, game, 0, map[string]int{"row": 8, "col": 0}); err != ErrOccupied {
		t.Fatalf("expected ErrOccupied, got %v", err)
	}
	mustMove(t, game, 0, map[string]int{"row": 7, "col": 4})
	if g.Winner != "P1" || len(g.WinningLine) != 5 {
		t.Fatalf("expected P1 win with a five stone line, got %q %v", g.Winner, g.WinningLine)
	}
}

func TestMorrisMillRemovesAPiece(t *testing.T) {
	game, _ := NewMorris()
	mustMove(t, game, 0, map[string]int{"to": 0})
	mustMove(t, game, 1, map[string]int{"to": 9})
	mustMove(t, game, 0, map[string]int{"to": 1})
	mustMove(t, game, 1, map[string]int{"to": 10})
	if err := move(t, game, 0, map[string]int{"to": 2}); err == nil {
		t.Fatal("closing a mill without removing must be rejected")
	}
	if err := move(t, game, 0, map[string]int{"to": 3, "remove": 9}); err == nil {
		t.Fatal("removing without a mill must be rejected")
	}
	mustMove(t, game, 0, map[string]int{"to": 2, "remove": 9})
	m := game.(*Morris)
	if m.Board[9] != "" || m.InHand != [2]int{6, 7} {
		t.Fatalf("unexpected state after mill: %v %v", m.Board, m.InHand)
	}
	if err := move(t, game, 1, map[string]int{"from": 10, "to": 11}); err == nil {
		t.Fatal("moving while pieces are still in hand must be rejected")
	}
}

func morrisPosition(p1, p2 []int) *Morris {
	m := &Morris{}
	m.Reset()
	m.InHand = [2]int{0, 0}
	for _, p := range p1 {
		m.Board[p] = "P1"
	}
	for _, p := range p2 {
		m.Board[p] = "P2"
	}
	return m
}

func TestMorrisProtectsMillsUnlessAllAreInMills(t *testing.T) {
	m := morrisPosition([]int{9, 10, 15, 23}, []int{0, 1, 2, 4})
	if err := move(t, m, 0, map[string]int{"from": 15, "to": 11, "remove": 0}); err == nil {
		t.Fatal("a piece in a mill must be protected while others are free")
	}
	mustMove(t, m, 0, map[string]int{"from": 15, "to": 11, "remove": 4})

	m = morrisPosition([]int{9, 10, 15, 23}, []int{0, 1, 2, 3, 4, 5})
	mustMove(t, m, 0, map[string]int{"from": 15, "to": 11, "remove": 0})
	if m.Board[0] != "" {
		t.Fatal("pieces in mills must be removable when every piece is in a mill")
	}
}

func TestMorrisFewerThanThreeLoses(t *testing.T) {
	m := morrisPosition([]int{9, 10, 15, 4}, []int{0, 1, 23})
	mustMove(t, m, 0, map[string]int{"from": 15, "to": 11, "remove": 23})
	if m.Winner != "P1" {
		t.Fatalf("expected P1 to win, got %q", m.Winner)
	}
}

func TestMorrisFlyingWithThreePieces(t *testing.T) {
	m := morrisPosition([]int{0, 5, 23}, []int{9, 13, 16, 22})
	mustMove(t, m, 0, map[string]int{"from": 0, "to": 18})
	if err := move(t, m, 1, map[string]int{"from": 9, "to": 1}); err == nil {
		t.Fatal("a player with more than three pieces must not fly")
	}
}

func TestOwareSowsAndCaptures(t *testing.T) {
	o := &Oware{}
	o.Reset()
	o.Pits = [owarePits]int{0, 0, 0, 0, 0, 2, 1, 2, 4, 4, 4, 4}
	mustMove(t, o, 0, map[string]int{"pit": 5})
	if o.Stores[0] != 5 || o.Pits[6] != 0 || o.Pits[7] != 0 {
		t.Fatalf("expected a capture of 2 and 3, got stores %v pits %v", o.Stores, o.Pits)
	}
}

func TestOwareGrandSlamCapturesNothing(t *testing.T) {
	o := &Oware{}
	o.Reset()
	o.Pits = [owarePits]int{1, 0, 0, 0, 0, 2, 1, 2, 0, 0, 0, 0}
	mustMove(t, o, 0, map[string]int{"pit": 5})
	if o.Stores[0] != 0 || o.Pits[6] != 2 || o.Pits[7] != 3 {
		t.Fatalf("grand slam must not capture, got stores %v pits %v", o.Stores, o.Pits)
	}
}

func TestOwareSkipsOriginPit(t *testing.T) {
	o := &Oware{}
	o.Reset()
	o.Pits = [owarePits]int{12, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1}
	mustMove(t, o, 0, map[string]int{"pit": 0})
	if o.Pits[0] != 0 || o.Pits[1] != 2 {
		t.Fatalf("sowing must skip the origin pit, got %v", o.Pits)
	}
}

func TestOwareMustFeed(t *testing.T) {
	o := &Oware{}
	o.Reset()
	o.Pits = [owarePits]int{1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0}
	if err := move(t, o, 0, map[string]int{"pit": 0}); err == nil {
		t.Fatal("a move that does not feed an empty opponent must be rejected")
	}
	mustMove(t, o, 0, map[string]int{"pit": 5})
	if o.Pits[6] != 1 {
		t.Fatalf("expected the opponent to be fed, got %v", o.Pits)
	}
}

func TestOwareCannotFeedEndsGame(t *testing.T) {
	o := &Oware{}
	o.Reset()
	o.Stores = [2]int{20, 20}
	o.Pits = [owarePits]int{0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0}
	mustMove(t, o, 0, map[string]int{"pit": 5})
	if o.Winner != "P2" || o.Stores != [2]int{20, 21} {
		t.Fatalf("expected P2 to collect and win, got %q %v", o.Winner, o.Stores)
	}
}

func TestKonaneOpeningAndMultiJump(t *testing.T) {
	game, _ := NewKonane()
	if err := move(t, game, 0, map[string][2]int{"remove": {1, 1}}); err == nil {
		t.Fatal("the first removal must be a centre or corner stone")
	}
	mustMove(t, game, 0, map[string][2]int{"remove": {0, 0}})
	if err := move(t, game, 1, map[string][2]int{"remove": {2, 1}}); err == nil {
		t.Fatal("the second removal must be next to the hole")
	}
	mustMove(t, game, 1, map[string][2]int{"remove": {0, 1}})
	k := game.(*Konane)
	k.Board[0] = [konaneSize]string{"", "P2", "", "P2", "P1", "P2"}
	mustMove(t, game, 0, map[string][2]int{"from": {0, 4}, "to": {0, 0}})
	if k.Board[0][0] != "P1" || k.Board[0][4] != "" || k.Board[0][3] != "" || k.Board[0][1] != "" {
		t.Fatalf("double jump did not resolve, row %v", k.Board[0])
	}
}

func TestToadsAndFrogsSlideJumpAndWin(t *testing.T) {
	game, _ := NewToadsAndFrogs()
	tf := game.(*ToadsAndFrogs)
	if err := move(t, game, 0, map[string]int{"cell": 0}); err == nil {
		t.Fatal("a blocked toad must not move")
	}
	tf.Board = [toadsCells]string{"P1", "P2", ""}
	mustMove(t, game, 0, map[string]int{"cell": 0})
	if tf.Board[2] != "P1" || tf.Board[0] != "" || tf.Board[1] != "P2" {
		t.Fatalf("toad must jump the frog, got %v", tf.Board)
	}
	if tf.Winner != "" {
		t.Fatal("the frog can still slide")
	}

	game, _ = NewToadsAndFrogs()
	tf = game.(*ToadsAndFrogs)
	tf.Board = [toadsCells]string{"P2", "P1", ""}
	mustMove(t, game, 0, map[string]int{"cell": 1})
	if tf.Winner != "P1" {
		t.Fatalf("frog with no moves must lose, got %q", tf.Winner)
	}
}

func TestChompPoisonAndWin(t *testing.T) {
	game, _ := NewChomp()
	if err := move(t, game, 0, map[string]int{"row": 0, "col": 0}); err == nil {
		t.Fatal("the poisoned square must not be playable")
	}
	mustMove(t, game, 0, map[string]int{"row": 1, "col": 1})
	if err := move(t, game, 1, map[string]int{"row": 2, "col": 3}); err == nil {
		t.Fatal("eaten squares must be rejected")
	}
	mustMove(t, game, 1, map[string]int{"row": 0, "col": 1})
	c := game.(*Chomp)
	if c.Winner != "" {
		t.Fatal("a column of squares is still left")
	}
	mustMove(t, game, 0, map[string]int{"row": 1, "col": 0})
	if c.Winner != "P1" {
		t.Fatalf("leaving only the poison must win, got %q", c.Winner)
	}
}
