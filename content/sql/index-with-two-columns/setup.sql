CREATE TABLE people (
  id INTEGER PRIMARY KEY,
  last TEXT, first TEXT, phone TEXT
);
INSERT INTO people VALUES
  (1, 'Khan', 'Ben', '501'),
  (2, 'Rao', 'Ben', '502'),
  (3, 'Shah', 'Asha', '503'),
  (4, 'Khan', 'Asha', '504'),
  (5, 'Mehta', 'Chen', '505');

CREATE INDEX by_name ON people (last, first);
