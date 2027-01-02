CREATE TABLE staff (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  boss INTEGER  -- the id of another person
);
INSERT INTO staff VALUES
  (1, 'Asha', NULL), (2, 'Ben', 1),
  (3, 'Chen', 1), (4, 'Dana', 2);
