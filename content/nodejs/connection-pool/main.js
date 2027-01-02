import { setTimeout as sleep } from "node:timers/promises";
import { Pool } from "./pool.js";

let pool = new Pool();
const quick = () => sleep(100);
const broken = () => Promise.reject(new Error("bad SQL"));
const log = (error) => console.error(error.message);

async function answer(name, query) {
  const connection = await pool.take(name);
  await query(connection);
  pool.giveBack(connection);
}

await Promise.all([
  answer("Asha", quick),
  answer("Ben", quick),
  answer("Chen", quick),
]);
await answer("Dora", broken).catch(log);
await answer("Emil", broken).catch(log);
await Promise.race([answer("Finn", quick), sleep(500)]);
console.log("Finn still waits");

pool = new Pool(); // the server starts again
await pool.use("Dora", broken).catch(log);
await pool.use("Emil", broken).catch(log);
await pool.use("Finn", quick);
