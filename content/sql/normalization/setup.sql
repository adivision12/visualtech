CREATE TABLE customers (
  id INTEGER PRIMARY KEY, name TEXT
);
INSERT INTO customers
  VALUES (1, 'Asha'), (2, 'Ben');

CREATE TABLE orders (
  id INTEGER PRIMARY KEY, item TEXT,
  customer_id INTEGER, city TEXT
);
INSERT INTO orders VALUES
  (10, 'Lamp', 1, 'Pune'),
  (11, 'Desk', 2, 'Agra'),
  (12, 'Bag', 1, 'Pune');
