CREATE TABLE customers (
  id INTEGER PRIMARY KEY, name TEXT
);
INSERT INTO customers
  VALUES (1, 'Asha'), (2, 'Ben'), (3, 'Chen');

CREATE TABLE orders (
  id INTEGER PRIMARY KEY, customer_id INTEGER,
  item TEXT, total INTEGER
);
INSERT INTO orders VALUES
  (10, 1, 'Lamp', 30), (11, 3, 'Chair', 80),
  (12, 1, 'Desk', 90);
