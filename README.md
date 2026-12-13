# two-players.org

Play classic combinatorial games against a friend in your browser. No sign up needed.

![Home](screenshots/home.png)
![Game](screenshots/game.png)

## Run locally

You need Go, Bun and PostgreSQL.

```bash
# database
createdb twoplayers
psql twoplayers -f backend/db/migrate/000001_create_initial_tables.up.sql
psql twoplayers -f backend/db/migrate/000002_host_leave_cascade.up.sql

# backend on :8080
cd backend
DATABASE_URL="postgres://localhost/twoplayers?sslmode=disable" go run ./cmd/server

# frontend on :5173
cd frontend
bun install
VITE_SOCKET_URL=http://localhost:8080 bun run dev
```

Open http://localhost:5173. To play yourself, open a second browser profile or a private window and join the room.
