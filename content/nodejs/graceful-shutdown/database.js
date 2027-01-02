import { DatabaseSync } from "node:sqlite";
import { setTimeout as sleep } from "node:timers/promises";

const db = new DatabaseSync(":memory:");
db.exec("CREATE TABLE orders (name TEXT)");

export function save(name) {
  db.prepare("INSERT INTO orders VALUES (?)").run(name);
}

export async function closeDatabase() {
  await sleep(100); // most databases are on another computer
  db.close();
  console.log("db closed");
}
