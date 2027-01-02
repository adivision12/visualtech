import { parentPort } from "node:worker_threads";

function isPrime(n) {
  for (let i = 2; i * i <= n; i++) {
    if (n % i === 0) return false;
  }
  return n > 1;
}

parentPort.once("message", (job) => {
  for (let n = 1; n <= job.limit; n++) {
    if (isPrime(n)) job.found += 1;
  }
  parentPort.postMessage(job);
});
