DROP TABLE IF EXISTS holds, seats, events;

CREATE TABLE events (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    starts_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE seats (    
    id SERIAL PRIMARY KEY,
    event_id INT NOT NULL REFERENCES events(id),
    row_label TEXT NOT NULL,
    seat_number INT NOT NULL,
    status TEXT NOT NULL DEFAULT 'available' CHECK(status IN ('available', 'held', 'booked')),
    held_by TEXT,
    hold_expires_at TIMESTAMPTZ,
    UNIQUE(event_id, row_label, seat_number)
);

CREATE TABLE holds (
    id SERIAL PRIMARY KEY,
    seat_id INT NOT NULL REFERENCES seats(id),
    user_id TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);