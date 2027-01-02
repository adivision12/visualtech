import { query, sent } from "./db.js";

function withLoop(limit) {
  const posts = query(
    "SELECT * FROM posts ORDER BY id LIMIT ?", limit);
  for (const post of posts) {
    const [author] = query(
      "SELECT * FROM authors WHERE id = ?", post.author_id);
    post.name = author.name;
  }
  return posts;
}

function withJoin(limit) {
  return query(`
    SELECT posts.title, authors.name FROM posts
    JOIN authors ON authors.id = posts.author_id
    ORDER BY posts.id LIMIT ?`, limit);
}

function load(getPosts, limit) {
  sent.count = 0;
  const posts = getPosts(limit);
  console.log(`${posts.length} posts, queries: ${sent.count}`);
}

load(withLoop, 3);
load(withLoop, 100);
load(withJoin, 100);
