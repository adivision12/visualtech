import { countPrimes } from "./primes.js";

self.onmessage = (event) => {
  const job = event.data;
  job.state = "done";
  self.postMessage(countPrimes(job.limit));
};
