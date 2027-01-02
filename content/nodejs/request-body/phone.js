import { setTimeout as wait } from "node:timers/promises";

// A phone with a weak signal. It sends one piece, waits,
// and then sends the next one.
export async function post(...pieces) {
  async function* slowly() {
    for (const piece of pieces) {
      yield Buffer.from(piece);
      await wait(50);
    }
  }
  const res = await fetch("http://localhost:4000", {
    method: "POST",
    body: slowly(),
    duplex: "half", // needed when the body is not ready
  });
  console.log(res.status, await res.text());
}
