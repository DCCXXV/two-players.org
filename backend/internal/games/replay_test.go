package games

import (
	"encoding/json"
	"os"
	"reflect"
	"testing"
)

func TestReplaysMatchTheFrontendRules(t *testing.T) {
	path := "testdata/replays.json"
	if custom := os.Getenv("REPLAYS"); custom != "" {
		path = custom
	}
	raw, err := os.ReadFile(path)
	if err != nil {
		t.Fatal(err)
	}
	var replays []struct {
		Game  string `json:"game"`
		Moves []struct {
			Side int             `json:"side"`
			Move json.RawMessage `json:"move"`
		} `json:"moves"`
		Final map[string]any `json:"final"`
	}
	if err := json.Unmarshal(raw, &replays); err != nil {
		t.Fatal(err)
	}

	for index, replay := range replays {
		game, err := NewGame(replay.Game)
		if err != nil {
			t.Fatal(err)
		}
		for i, m := range replay.Moves {
			if game.IsGameOver() {
				t.Fatalf("%s replay %d ended before move %d", replay.Game, index, i)
			}
			if err := game.HandleMove(m.Side, m.Move); err != nil {
				t.Fatalf("%s replay %d move %d: %v", replay.Game, index, i, err)
			}
		}
		state, err := json.Marshal(game.GetGameState())
		if err != nil {
			t.Fatal(err)
		}
		var final map[string]any
		if err := json.Unmarshal(state, &final); err != nil {
			t.Fatal(err)
		}
		for key, want := range replay.Final {
			if !reflect.DeepEqual(final[key], want) {
				t.Fatalf("%s replay %d: %s is %v, want %v", replay.Game, index, key, final[key], want)
			}
		}
	}
}
