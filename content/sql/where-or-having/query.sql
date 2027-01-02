SELECT city, sum(price) AS total
FROM orders
WHERE status = 'paid'
GROUP BY city
HAVING sum(price) > 40
ORDER BY total DESC
LIMIT 1;

-- the same again, without WHERE
SELECT city, sum(price) AS total
FROM orders
GROUP BY city
HAVING sum(price) > 40
ORDER BY total DESC
LIMIT 1;
