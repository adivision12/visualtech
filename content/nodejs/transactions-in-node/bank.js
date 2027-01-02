import { DatabaseSync } from "node:sqlite";

export const db = new DatabaseSync(":memory:");
db.exec(`
  CREATE TABLE accounts (name TEXT, money INTEGER);
  INSERT INTO accounts VALUES ('Asha', 100), ('Ben', 50);
`);

export function addMoney(name, amount) {
  const sql =
    "UPDATE accounts SET money = money + ? WHERE name = ?";
  const { changes } = db.prepare(sql).run(amount, name);
  if (changes === 0) throw new Error(`no account ${name}`);
}

export function printTotal() {
  const sql = "SELECT sum(money) AS total FROM accounts";
  console.log("total:", db.prepare(sql).get().total);
}

export function attempt(transfer) {
  try {
    transfer();
  } catch (error) {
    console.error(error.message);
  }
  printTotal();
}
