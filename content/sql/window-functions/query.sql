SELECT seller, sum(amount) AS total
FROM sales GROUP BY seller
ORDER BY seller;

SELECT day, seller, amount,
  sum(amount) OVER (PARTITION BY seller) AS total
FROM sales ORDER BY day;

SELECT day, amount,
  sum(amount) OVER (ORDER BY day) AS so_far
FROM sales ORDER BY day;

SELECT day, seller, row_number() OVER (
  PARTITION BY seller ORDER BY day) AS nr
FROM sales ORDER BY day;
