SELECT id, title FROM posts
ORDER BY id DESC LIMIT 2;

SELECT id, title FROM posts
ORDER BY id DESC LIMIT 2 OFFSET 2;

INSERT INTO posts VALUES (5, 'Party');

-- page 2 again, with OFFSET
SELECT id, title FROM posts
ORDER BY id DESC LIMIT 2 OFFSET 2;

-- page 2 again, with a cursor
SELECT id, title FROM posts
WHERE id < 3
ORDER BY id DESC LIMIT 2;
