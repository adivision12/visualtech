import { countPrimes } from "./primes.js";

const job = { limit: 5_000_000, state: "new" };
let likes = 0;

export function like() {
  likes++;
  console.log("likes", likes);
}

export function countHere() {
  console.log("found", countPrimes(job.limit));
}

export function countInWorker() {
  const url = new URL("./worker.js", import.meta.url);
  const worker = new Worker(url, { type: "module" });
  worker.onmessage = (event) => {
    console.log("found", event.data);
    console.log("my job is", job.state);
    worker.terminate();
  };
  worker.postMessage(job);
}
