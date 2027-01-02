import { once } from "node:events";
import { Worker } from "node:worker_threads";

const job = { limit: 3_000_000, found: 0 };
const file = new URL("./primes.js", import.meta.url);
const worker = new Worker(file);

worker.postMessage(job);
job.limit = 10;

setTimeout(() => console.log("page sent to Asha"), 20);
setTimeout(() => console.log("page sent to Ben"), 40);

const [answer] = await once(worker, "message");
console.log("found by the worker:", answer.found);
console.log("found in main:", job.found);
