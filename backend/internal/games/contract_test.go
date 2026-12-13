package games

import (
	"encoding/json"
	"testing"
)

func TestRegisteredGamesFollowContract(t *testing.T) {
	if len(Types()) == 0 {
		t.Fatal("no games registered")
	}
	for _, gameType := range Types() {
		t.Run(gameType, func(t *testing.T) {
			game, err := NewGame(gameType)
			if err != nil {
				t.Fatalf("NewGame: %v", err)
			}

			raw, err := json.Marshal(game.GetGameState())
			if err != nil {
				t.Fatalf("marshal state: %v", err)
			}
			var state map[string]any
			if err := json.Unmarshal(raw, &state); err != nil {
				t.Fatalf("unmarshal state: %v", err)
			}
			if turn, ok := state["currentTurn"].(float64); !ok || turn != 0 {
				t.Errorf("state must start with currentTurn 0, got %v", state["currentTurn"])
			}
			if winner, ok := state["winner"].(string); !ok || winner != "" {
				t.Errorf("state must start with empty winner, got %v", state["winner"])
			}
			if game.IsGameOver() {
				t.Error("new game must not be over")
			}

			for _, payload := range []string{`{}`, `"nope"`, `{"row":-1,"col":-1,"cellIndex":-1,"column":-1,"sticks":-1,"type":"x"}`} {
				if err := game.HandleMove(0, json.RawMessage(payload)); err == nil {
					t.Errorf("payload %s must be rejected", payload)
				}
			}
			if err := game.HandleMove(1, json.RawMessage(`{}`)); err != ErrNotYourTurn {
				t.Errorf("player 1 moving first must get ErrNotYourTurn, got %v", err)
			}
		})
	}
}

func TestUnknownGame(t *testing.T) {
	if Exists("not-a-game") {
		t.Fatal("unexpected game registered")
	}
	if _, err := NewGame("not-a-game"); err == nil {
		t.Fatal("expected error for unknown game")
	}
}
