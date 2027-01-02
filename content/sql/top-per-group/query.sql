SELECT name, salary FROM staff
ORDER BY salary DESC
LIMIT 1 OFFSET 1;

SELECT name, salary,
  row_number() OVER w AS nr,
  rank() OVER w AS rnk,
  dense_rank() OVER w AS dense
FROM staff
WINDOW w AS (ORDER BY salary DESC)
ORDER BY nr;

WITH places AS (
  SELECT team, name, dense_rank() OVER (
    PARTITION BY team ORDER BY salary DESC
  ) AS place
  FROM staff
)
SELECT team, name FROM places
WHERE place = 1
ORDER BY team, name;
