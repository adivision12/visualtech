import { addMoney, attempt, db, printTotal } from "./bank.js";

function send(from, to, amount) {
  addMoney(from, -amount);
  addMoney(to, amount);
}

function sendSafely(from, to, amount) {
  db.exec("BEGIN");
  try {
    send(from, to, amount);
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

printTotal();
attempt(() => send("Asha", "Bne", 30));
attempt(() => sendSafely("Asha", "Bne", 30));
attempt(() => sendSafely("Asha", "Ben", 30));
