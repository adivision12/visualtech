SELECT name FROM staff WHERE boss = NULL;

SELECT name FROM staff WHERE boss IS NULL;

SELECT name FROM staff WHERE boss <> 1;

SELECT count(*), count(boss) FROM staff;

-- who is nobody's boss?
SELECT name FROM staff
WHERE id NOT IN (SELECT boss FROM staff);

SELECT name FROM staff
WHERE id NOT IN (
  SELECT boss FROM staff WHERE boss IS NOT NULL
);
