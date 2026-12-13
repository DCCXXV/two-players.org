package games

import (
	"encoding/json"
	"testing"
)

func move(t *testing.T, game Game, player int, payload any) error {
	t.Helper()
	raw, err := json.Marshal(payload)
	if err != nil {
		t.Fatal(err)
	}
	return game.HandleMove(player, raw)
}

func mustMove(t *testing.T, game Game, player int, payload any) {
	t.Helper()
	if err := move(t, game, player, payload); err != nil {
		t.Fatalf("move %v by %d: %v", payload, player, err)
	}
}

func TestHexTopToBottomWins(t *testing.T) {
	game, _ := NewHex()
	for row := range hexSize {
		mustMove(t, game, 0, map[string]int{"row": row, "col": 0})
		if row < hexSize-1 {
			mustMove(t, game, 1, map[string]int{"row": row, "col": 5})
		}
	}
	h := game.(*Hex)
	if h.Winner != "P1" || len(h.WinningPath) != hexSize {
		t.Fatalf("expected P1 win with full path, got %q %v", h.Winner, h.WinningPath)
	}
}

func TestHexSwapMirrorsFirstStone(t *testing.T) {
	game, _ := NewHex()
	mustMove(t, game, 0, map[string]int{"row": 2, "col": 7})
	mustMove(t, game, 1, map[string]bool{"swap": true})
	h := game.(*Hex)
	if h.Board[2][7] != "" || h.Board[7][2] != "P2" || h.CurrentTurn != 0 {
		t.Fatalf("swap did not mirror the stone: %v", h.Board)
	}
	mustMove(t, game, 0, map[string]int{"row": 0, "col": 0})
	if err := move(t, game, 1, map[string]bool{"swap": true}); err == nil {
		t.Fatal("swap must only be allowed once, as the second move")
	}
}

func TestAmazonsMoveAndArrow(t *testing.T) {
	game, _ := NewAmazons()
	if err := move(t, game, 0, AmazonsMove{From: [2]int{9, 3}, To: [2]int{6, 3}, Arrow: [2]int{9, 3}}); err != nil {
		t.Fatalf("shooting back to the vacated square must be legal: %v", err)
	}
	a := game.(*Amazons)
	if a.Board[6][3] != "P1" || a.Board[9][3] != amazonsArrow {
		t.Fatalf("unexpected board after move")
	}
	if err := move(t, game, 1, AmazonsMove{From: [2]int{0, 3}, To: [2]int{7, 3}, Arrow: [2]int{0, 0}}); err == nil {
		t.Fatal("moving through an amazon must be rejected")
	}
	if err := move(t, game, 1, AmazonsMove{From: [2]int{0, 3}, To: [2]int{1, 5}, Arrow: [2]int{0, 0}}); err == nil {
		t.Fatal("knight jumps must be rejected")
	}
}

func TestAmazonsTrappedPlayerLoses(t *testing.T) {
	game, _ := NewAmazons()
	a := game.(*Amazons)
	a.Board = [amazonsSize][amazonsSize]string{}
	a.Board[0][0] = "P2"
	a.Board[0][1] = amazonsArrow
	a.Board[1][0] = amazonsArrow
	a.Board[5][5] = "P1"
	mustMove(t, game, 0, AmazonsMove{From: [2]int{5, 5}, To: [2]int{3, 3}, Arrow: [2]int{1, 1}})
	if a.Winner != "P1" {
		t.Fatalf("expected P1 to win, got %q", a.Winner)
	}
}

func TestCramLastMoveWins(t *testing.T) {
	game, _ := NewCram()
	c := game.(*Cram)
	for r := range cramSize {
		for col := range cramSize {
			c.Board[r][col] = "P2"
		}
	}
	c.Board[3][3], c.Board[3][4] = "", ""
	if err := move(t, game, 0, map[string]any{"row": 3, "col": 3, "orientation": "v"}); err == nil {
		t.Fatal("covering an occupied square must be rejected")
	}
	mustMove(t, game, 0, map[string]any{"row": 3, "col": 3, "orientation": "h"})
	if c.Winner != "P1" {
		t.Fatalf("expected P1 win, got %q", c.Winner)
	}
}

func TestSnortAndColAdjacency(t *testing.T) {
	snort, _ := NewGame("snort")
	mustMove(t, snort, 0, map[string]int{"row": 2, "col": 2})
	if err := move(t, snort, 1, map[string]int{"row": 2, "col": 3}); err == nil {
		t.Fatal("snort must forbid playing next to the opponent")
	}
	mustMove(t, snort, 1, map[string]int{"row": 4, "col": 4})
	mustMove(t, snort, 0, map[string]int{"row": 2, "col": 3})

	col, _ := NewGame("col")
	mustMove(t, col, 0, map[string]int{"row": 2, "col": 2})
	mustMove(t, col, 1, map[string]int{"row": 2, "col": 3})
	if err := move(t, col, 0, map[string]int{"row": 1, "col": 2}); err == nil {
		t.Fatal("col must forbid playing next to your own color")
	}
}

func TestClobberCaptureAndWin(t *testing.T) {
	game, _ := NewClobber()
	if err := move(t, game, 0, ClobberMove{From: [2]int{0, 0}, To: [2]int{1, 1}}); err == nil {
		t.Fatal("diagonal moves must be rejected")
	}
	mustMove(t, game, 0, ClobberMove{From: [2]int{0, 0}, To: [2]int{0, 1}})
	c := game.(*Clobber)
	if c.Board[0][0] != "" || c.Board[0][1] != "P1" {
		t.Fatal("capture did not move the stone")
	}
	c.Board = [clobberRows][clobberCols]string{}
	c.Board[2][2], c.Board[2][3], c.Board[4][5] = "P1", "P2", "P2"
	c.CurrentTurn = 0
	mustMove(t, game, 0, ClobberMove{From: [2]int{2, 2}, To: [2]int{2, 3}})
	if c.Winner != "P1" {
		t.Fatalf("expected P1 to win, got %q", c.Winner)
	}
}

func TestHackenbushEdgeValues(t *testing.T) {
	stalk := func(colors ...int) float64 {
		value := 0.0
		for i := len(colors) - 1; i >= 0; i-- {
			value = edgeValue(colors[i], value)
		}
		return value
	}
	cases := []struct {
		colors []int
		want   float64
	}{
		{[]int{0}, 1},
		{[]int{1}, -1},
		{[]int{0, 0}, 2},
		{[]int{0, 1}, 0.5},
		{[]int{0, 0, 1}, 1.5},
		{[]int{0, 1, 1}, 0.25},
		{[]int{1, 0}, -0.5},
		{[]int{0, 1, 0}, 0.75},
	}
	for _, c := range cases {
		if got := stalk(c.colors...); got != c.want {
			t.Errorf("stalk %v: got %v want %v", c.colors, got, c.want)
		}
	}
}

func TestHackenbushPicturesAreBalancedForests(t *testing.T) {
	for range 25 {
		game, _ := NewHackenbush()
		h := game.(*Hackenbush)
		if n := len(h.Edges); n < hackenbushMinEdges || n > hackenbushMaxEdges+3 {
			t.Fatalf("unexpected edge count %d", n)
		}
		counts := [2]int{}
		parents := map[int]int{}
		for _, e := range h.Edges {
			counts[e[2]]++
			parents[e[1]]++
			if h.Nodes[e[1]][1] <= h.Nodes[e[0]][1] {
				t.Fatal("edges must grow upward")
			}
		}
		for node, count := range parents {
			if count != 1 {
				t.Fatalf("node %d has %d parents", node, count)
			}
		}
		if counts[0] < hackenbushMinPerSide || counts[1] < hackenbushMinPerSide {
			t.Fatalf("unbalanced colors %v", counts)
		}
		value := hackenbushValue(HackenbushPicture{Nodes: h.Nodes, Edges: h.Edges})
		if value != 0 {
			t.Fatalf("expected value 0, got %v", value)
		}
		before := append([]bool(nil), h.Alive...)
		h.dropFloating()
		for i := range before {
			if !h.Alive[i] {
				t.Fatalf("edge %d not grounded at start", i)
			}
		}
	}
}

func TestHackenbushCutDropsFloatingEdges(t *testing.T) {
	game, _ := NewHackenbush()
	h := game.(*Hackenbush)
	h.Nodes = [][2]float64{{1, 0}, {1, 1}, {1, 2}, {3, 0}, {3, 1}}
	h.Edges = [][3]int{{0, 1, 0}, {1, 2, 1}, {3, 4, 1}}
	h.Alive = []bool{true, true, true}
	if err := move(t, game, 0, map[string]int{"edge": 1}); err == nil {
		t.Fatal("cutting an opponent's edge must be rejected")
	}
	mustMove(t, game, 0, map[string]int{"edge": 0})
	if h.Alive[0] || h.Alive[1] || !h.Alive[2] {
		t.Fatalf("unexpected alive edges %v", h.Alive)
	}
	if h.Winner != "" {
		t.Fatal("red still has an edge")
	}
}
