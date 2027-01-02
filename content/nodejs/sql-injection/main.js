import { DatabaseSync } from "node:sqlite";

const db = new DatabaseSync(":memory:");
db.exec(`
  CREATE TABLE orders (code TEXT, name TEXT, city TEXT);
  INSERT INTO orders VALUES ('A7', 'Asha', 'Pune'),
    ('K2', 'Ben', 'Bonn'), ('X9', 'Chen', 'Taipei');
`);

function findUnsafe(code) {
  const sql = `SELECT * FROM orders WHERE code = '${code}'`;
  return db.prepare(sql).all();
}

function findSafe(code) {
  const sql = "SELECT * FROM orders WHERE code = ?";
  return db.prepare(sql).all(code);
}

const attack = "' OR '1'='1";
console.log("A7:", findUnsafe("A7").length);
console.log("attack:", findUnsafe(attack).length);
console.log("attack with ?:", findSafe(attack).length);
console.log("A7 with ?:", findSafe("A7").length);
