SELECT sum(price) AS total FROM orders;

SELECT city, count(*) AS orders, sum(price) AS total
FROM orders
GROUP BY city
ORDER BY total DESC;

SELECT city, item FROM orders GROUP BY city;
