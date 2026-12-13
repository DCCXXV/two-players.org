-- name: CreateRoom :one
INSERT INTO rooms (
    name,
    game_type,
    host_display_name,
    game_options,
    is_private
) VALUES (
    $1, $2, $3, $4, $5
)
RETURNING *;

-- name: GetRoomByID :one
SELECT * FROM rooms
WHERE id = $1
LIMIT 1;

-- name: ListPublicRooms :many
SELECT * FROM rooms
WHERE is_private = FALSE
ORDER BY created_at DESC;

-- name: ListRoomsByGameType :many
SELECT * FROM rooms
WHERE game_type = $1 AND is_private = FALSE
ORDER BY created_at DESC;

-- name: DeleteRoom :exec
DELETE FROM rooms
WHERE id = $1;

-- name: ListPublicRoomsWithPlayers :many
SELECT
    r.id,
    r.name,
    r.game_type,
    r.is_private,
    r.created_at,
    p1.player_display_name AS created_by,
    p2.player_display_name AS other_player
FROM rooms r
LEFT JOIN players p1 ON p1.room_id = r.id AND p1.player_order = 0
LEFT JOIN players p2 ON p2.room_id = r.id AND p2.player_order = 1
WHERE r.is_private = FALSE
  AND (sqlc.narg('game_type')::text IS NULL OR r.game_type = sqlc.narg('game_type'))
ORDER BY r.created_at ASC
LIMIT sqlc.arg('limit') OFFSET sqlc.arg('offset');
