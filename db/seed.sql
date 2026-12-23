INSERT INTO events (name, starts_at) VALUES ('Test concert', now() + interval '30 days');

INSERT INTO seats (event_id, row_label, seat_number)
SELECT 1, chr(64 + row_index), seat_number
FROM generate_series(1, 10) AS row_index, generate_series(1, 10) AS seat_number;