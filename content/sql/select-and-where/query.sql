SELECT name, price
FROM products
WHERE price < 50 AND stock > 0
ORDER BY price DESC
LIMIT 2;

SELECT name, price
FROM products
WHERE price > 500;
