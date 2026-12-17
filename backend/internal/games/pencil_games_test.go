package games

import (
	"testing"
)

func TestKaylesNeedsNeighbouringPins(t *testing.T) {
	game, _ := NewKayles()
	k := game.(*Kayles)
	if err := move(t, game, 0, map[string]int{"pin": 0, "count": 2}); err == nil {
		t.Fatal("the fallen pin must not be taken")
	}
	if err := move(t, game, 0, map[string]int{"pin": 12, "count": 2}); err != ErrOutOfBounds {
		t.Fatalf("expected ErrOutOfBounds, got %v", err)
	}
	if err := move(t, game, 0, map[string]int{"pin": 4, "count": 3}); err == nil {
		t.Fatal("three pins must be rejected")
	}
	k.Pins = [kaylesPins]bool{4: true, 5: true}
	mustMove(t, game, 0, map[string]int{"pin": 4, "count": 2})
	if k.Winner != "P1" {
		t.Fatalf("taking the last pins must win, got %q", k.Winner)
	}
}

func TestSimClosingATriangleLoses(t *testing.T) {
	game, _ := NewSim()
	join := func(player, from, to int) {
		mustMove(t, game, player, map[string]int{"from": from, "to": to})
	}
	join(0, 0, 1)
	if err := move(t, game, 1, map[string]int{"from": 1, "to": 0}); err == nil {
		t.Fatal("a joined pair must be rejected in both directions")
	}
	join(1, 0, 2)
	join(0, 1, 2)
	join(1, 3, 4)
	join(0, 1, 3)
	s := game.(*Sim)
	if s.Winner != "" {
		t.Fatal("a mixed triangle must not end the game")
	}
	join(1, 2, 3)
	join(0, 0, 3)
	if s.Winner != "P2" || len(s.Triangle) != 3 {
		t.Fatalf("expected P1 to lose, got %q %v", s.Winner, s.Triangle)
	}
}

func TestBridgItConnectsOwnSides(t *testing.T) {
	game, _ := NewBridgIt()
	if err := move(t, game, 0, map[string]int{"row": 1, "col": 2}); err == nil {
		t.Fatal("a dot is not a bridge")
	}
	if err := move(t, game, 0, map[string]int{"row": 0, "col": 2}); err != ErrOutOfBounds {
		t.Fatalf("expected ErrOutOfBounds, got %v", err)
	}
	for row := 1; row < bridgItSize; row += 2 {
		mustMove(t, game, 0, map[string]int{"row": row, "col": 1})
		if row < bridgItSize-2 {
			mustMove(t, game, 1, map[string]int{"row": row, "col": 5})
		}
	}
	b := game.(*BridgIt)
	if b.Winner != "P1" || len(b.WinningPath) != bridgItOrder+1 {
		t.Fatalf("expected P1 to connect, got %q %v", b.Winner, b.WinningPath)
	}
}

func drive(row, col int, direction string) map[string]any {
	return map[string]any{"row": row, "col": col, "direction": direction}
}

func TestDodgemDirectionsAndBlocking(t *testing.T) {
	game, _ := NewDodgem()
	d := game.(*Dodgem)
	if err := move(t, game, 0, drive(0, 0, "left")); err == nil {
		t.Fatal("cars must not move backwards")
	}
	if err := move(t, game, 0, drive(0, 0, "up")); err == nil {
		t.Fatal("cars must only leave across their far edge")
	}

	d.Board = dodgemBoard{{"P2", "P1", "", ""}, {"", "", "", ""}, {"", "", "", ""}, {"", "", "", ""}}
	d.Escaped = [2]int{1, 2}
	mustMove(t, game, 0, drive(0, 1, "right"))
	mustMove(t, game, 1, drive(0, 0, "up"))
	if d.Winner != "P2" || d.Escaped[1] != 3 {
		t.Fatalf("expected P2 to escape and win, got %q %v", d.Winner, d.Escaped)
	}

	game, _ = NewDodgem()
	d = game.(*Dodgem)
	d.Board = dodgemBoard{{"", "", "", ""}, {"", "", "", ""}, {"P1", "", "", ""}, {"P2", "", "P1", ""}}
	mustMove(t, game, 0, drive(3, 2, "up"))
	if d.Winner != "" {
		t.Fatal("the car can still move right")
	}
	d.Board = dodgemBoard{{"", "", "", ""}, {"", "", "", ""}, {"P1", "P1", "", ""}, {"P2", "", "", ""}}
	d.CurrentTurn = 0
	mustMove(t, game, 0, drive(2, 1, "down"))
	if d.Winner != "P2" {
		t.Fatalf("a player with no legal move must win, got %q", d.Winner)
	}
}

func TestDodgemRepetitionIsADraw(t *testing.T) {
	game, _ := NewDodgem()
	mustMove(t, game, 0, drive(0, 0, "right"))
	mustMove(t, game, 1, drive(3, 3, "up"))
	for range 2 {
		mustMove(t, game, 0, drive(0, 1, "down"))
		mustMove(t, game, 1, drive(2, 3, "left"))
		mustMove(t, game, 0, drive(1, 1, "up"))
		mustMove(t, game, 1, drive(2, 2, "right"))
	}
	if winner := game.GetWinner(); winner != Draw {
		t.Fatalf("expected a draw on the third repetition, got %q", winner)
	}
}

func TestPhutballJumps(t *testing.T) {
	game, _ := NewPhutball()
	p := game.(*Phutball)
	if err := move(t, game, 0, map[string]any{"place": p.Ball}); err != ErrOccupied {
		t.Fatalf("expected ErrOccupied, got %v", err)
	}
	if err := move(t, game, 0, map[string]any{"jumps": [][2]int{{7, 7}}}); err == nil {
		t.Fatal("the ball must jump over at least one man")
	}
	p.Men[8][7], p.Men[7][7], p.Men[6][8] = true, true, true
	if err := move(t, game, 0, map[string]any{"jumps": [][2]int{{6, 7}, {4, 9}}}); err == nil {
		t.Fatal("a chain with an illegal second jump must be rejected")
	}
	if p.Ball != [2]int{9, 7} || !p.Men[8][7] {
		t.Fatal("a rejected chain must leave the board alone")
	}
	mustMove(t, game, 0, map[string]any{"jumps": [][2]int{{6, 7}, {6, 9}}})
	if p.Ball != [2]int{6, 9} || p.Men[8][7] || p.Men[7][7] || p.Men[6][8] {
		t.Fatalf("jumped men must be removed, ball at %v", p.Ball)
	}
}

func TestPhutballGoals(t *testing.T) {
	game, _ := NewPhutball()
	p := game.(*Phutball)
	p.Ball = [2]int{2, 7}
	p.Men[1][7] = true
	p.CurrentTurn = 1
	mustMove(t, game, 1, map[string]any{"jumps": [][2]int{{0, 7}}})
	if p.Winner != "P1" {
		t.Fatalf("the top line belongs to P1 whoever jumps, got %q", p.Winner)
	}

	game, _ = NewPhutball()
	p = game.(*Phutball)
	p.Ball = [2]int{phutballRows - 2, 7}
	p.Men[phutballRows-1][7] = true
	mustMove(t, game, 0, map[string]any{"jumps": [][2]int{{phutballRows, 7}}})
	if p.Winner != "P2" {
		t.Fatalf("leaving past the bottom line must score for P2, got %q", p.Winner)
	}
}

func TestSproutsRejectsIllegalLines(t *testing.T) {
	game, _ := NewSprouts()
	line := func(from, to, dot int, points ...[2]int) map[string]any {
		return map[string]any{"from": from, "to": to, "dot": dot, "points": points}
	}
	for name, payload := range map[string]map[string]any{
		"no points":     line(1, 2, 0),
		"through a dot": line(1, 2, 0, [2]int{500, 240}),
		"off the board": line(1, 2, 0, [2]int{500, 1200}),
		"bad dot index": line(1, 2, 3, [2]int{500, 700}),
		"crossing itself": line(1, 2, 0,
			[2]int{600, 500}, [2]int{600, 800}, [2]int{450, 800}, [2]int{450, 550}, [2]int{800, 550}),
		"dot on a dot": line(1, 2, 0, [2]int{250, 705}, [2]int{500, 700}),
	} {
		if err := move(t, game, 0, payload); err == nil {
			t.Errorf("%s must be rejected", name)
		}
	}
	mustMove(t, game, 0, line(1, 2, 0, [2]int{500, 700}))
	if err := move(t, game, 1, line(0, 3, 1, [2]int{400, 600}, [2]int{400, 800}, [2]int{480, 800})); err == nil {
		t.Error("crossing another line must be rejected")
	}
	if err := move(t, game, 1, line(3, 3, 0, [2]int{450, 800}, [2]int{550, 800})); err == nil {
		t.Error("a dot with one free line must not take a loop")
	}
}
