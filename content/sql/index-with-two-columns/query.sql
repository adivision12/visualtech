EXPLAIN QUERY PLAN
SELECT phone FROM people WHERE last = 'Khan';
SELECT phone FROM people WHERE last = 'Khan';

EXPLAIN QUERY PLAN
SELECT phone FROM people
WHERE last = 'Khan' AND first = 'Ben';
SELECT phone FROM people
WHERE last = 'Khan' AND first = 'Ben';

EXPLAIN QUERY PLAN
SELECT phone FROM people WHERE first = 'Ben';
SELECT phone FROM people WHERE first = 'Ben';
