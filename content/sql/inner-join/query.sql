SELECT customers.name, orders.item
FROM orders
INNER JOIN customers
  ON customers.id = orders.customer_id
ORDER BY orders.id;
