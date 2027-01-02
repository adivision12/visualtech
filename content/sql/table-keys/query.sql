INSERT INTO customers VALUES (2, 'Chen');

INSERT INTO customers VALUES (3, 'Chen');

INSERT INTO orders VALUES (12, 9, 'Sofa');

INSERT INTO orders VALUES (12, 3, 'Sofa');

DELETE FROM customers WHERE id = 1;

DELETE FROM orders WHERE customer_id = 1;
DELETE FROM customers WHERE id = 1;
