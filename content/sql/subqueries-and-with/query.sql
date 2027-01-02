SELECT name, salary FROM staff
WHERE salary > (SELECT avg(salary) FROM staff)
ORDER BY name;

WITH teams AS (
  SELECT team, avg(salary) AS average
  FROM staff
  GROUP BY team
)
SELECT name, salary, average
FROM staff
JOIN teams ON teams.team = staff.team
WHERE salary > average
ORDER BY name;

WITH teams AS (
  SELECT team, avg(salary) AS average
  FROM staff GROUP BY team
)
SELECT team FROM teams
WHERE average = (SELECT max(average) FROM teams);
