import { setTimeout as sleep } from "node:timers/promises";

async function order(name) {
  try {
    const answer = await fetch(`http://localhost:4000/${name}`);
    console.log(`${name}: ${await answer.text()}`);
  } catch (error) {
    console.error(`${name}: ${error.cause.code}`);
  }
}

// Asha orders, the server is told to stop, and Ben is late.
export async function deploy() {
  order("Asha");
  await sleep(100);
  process.kill(process.pid, "SIGTERM");
  await sleep(100);
  order("Ben");
}
