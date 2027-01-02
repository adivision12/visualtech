SELECT name, item
FROM customers
LEFT JOIN orders ON customer_id = customers.id
ORDER BY customers.id, orders.id;

-- only orders over 50: first try
SELECT name, item, total
FROM customers
LEFT JOIN orders ON customer_id = customers.id
WHERE total > 50
ORDER BY customers.id;

-- only orders over 50: second try
SELECT name, item, total
FROM customers
LEFT JOIN orders ON customer_id = customers.id
  AND total > 50
ORDER BY customers.id;

-- customers without an order
SELECT name FROM customers
LEFT JOIN orders ON customer_id = customers.id
WHERE orders.id IS NULL;
