CREATE TABLE orders (
  id INTEGER PRIMARY KEY,
  city TEXT, status TEXT, price INTEGER
);
INSERT INTO orders VALUES
  (1, 'Pune', 'paid', 30), (2, 'Delhi', 'open', 90),
  (3, 'Pune', 'paid', 20), (4, 'Delhi', 'paid', 10),
  (5, 'Goa', 'paid', 60);
