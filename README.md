# two-players.org

Play classic combinatorial games against a friend in your browser. No sign up needed.

![Home](screenshots/home.png)
![Game](screenshots/game.png)

## Run locally

You need Go and Bun. Rooms live in the backend's memory, so there is no database to set up.

```bash
# backend on :8080
cd backend
go run ./cmd/server

# frontend on :5173
cd frontend
bun install
VITE_SOCKET_URL=http://localhost:8080 bun run dev
```

Open http://localhost:5173. To play yourself, open a second browser profile or a private window and join the room.
