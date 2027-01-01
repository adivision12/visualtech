function primesUpTo(limit) {
  const isPrime = new Array(limit + 1).fill(true);
  const primes = [];
  for (let n = 2; n <= limit; n++) {
    if (!isPrime[n]) continue;
    primes.push(n);
    for (let m = n * n; m <= limit; m += n) isPrime[m] = false;
  }
  return primes;
}
