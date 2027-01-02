import { DatabaseSync } from "node:sqlite";

const db = new DatabaseSync(":memory:");
db.exec(`
  CREATE TABLE authors (id INTEGER PRIMARY KEY, name TEXT);
  CREATE TABLE posts (id INTEGER PRIMARY KEY,
    title TEXT, author_id INTEGER);
  INSERT INTO authors VALUES (1, 'Asha'), (2, 'Ben');
`);

const add = db.prepare("INSERT INTO posts VALUES (?, ?, ?)");
for (let i = 1; i <= 100; i++) {
  const author = i % 2 === 1 ? 1 : 2;
  add.run(i, `Post ${i}`, author);
}

export const sent = { count: 0 };

export function query(sql, value) {
  sent.count += 1;
  return db.prepare(sql).all(value);
}
