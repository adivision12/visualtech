PRAGMA foreign_keys = ON;  -- only SQLite needs this

CREATE TABLE customers (
  id INTEGER PRIMARY KEY,
  name TEXT
);
INSERT INTO customers
  VALUES (1, 'Asha'), (2, 'Ben');

CREATE TABLE orders (
  id INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL,
  item TEXT,
  FOREIGN KEY (customer_id)
    REFERENCES customers (id)
);
INSERT INTO orders
  VALUES (10, 1, 'Lamp'), (11, 2, 'Desk');
