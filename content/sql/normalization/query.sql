-- the city stands in every order
UPDATE orders SET city = 'Goa' WHERE id = 12;
SELECT DISTINCT city FROM orders
WHERE customer_id = 1 ORDER BY city;

-- the city moves to the customer
ALTER TABLE customers ADD COLUMN city TEXT;
UPDATE customers SET city = 'Goa' WHERE id = 1;
UPDATE customers SET city = 'Agra' WHERE id = 2;
ALTER TABLE orders DROP COLUMN city;

-- the next move of Asha
UPDATE customers SET city = 'Kota' WHERE id = 1;
SELECT item, name, city
FROM orders
JOIN customers ON customers.id = customer_id
ORDER BY orders.id;
