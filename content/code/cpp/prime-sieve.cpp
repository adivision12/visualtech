vector<int> primesUpTo(int limit) {
  vector<bool> isPrime(limit + 1, true);  // @2
  vector<int> primes;
  for (int n = 2; n <= limit; n++) {
    if (!isPrime[n]) continue;
    primes.push_back(n);  // @6
    // long long, because n * n can be too big for an int
    for (long long m = (long long)n * n; m <= limit; m += n) isPrime[m] = false;  // @7
  }
  return primes;  // @9
}
