EXPLAIN QUERY PLAN
SELECT city FROM users WHERE name = 'Dana';

CREATE INDEX by_name ON users (name);

EXPLAIN QUERY PLAN
SELECT city FROM users WHERE name = 'Dana';

SELECT city FROM users WHERE name = 'Dana';

UPDATE users SET name = 'Zoe' WHERE id = 1;
