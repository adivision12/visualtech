List<Integer> primesUpTo(int limit) {
  boolean[] isPrime = new boolean[limit + 1];  // @2
  Arrays.fill(isPrime, true);  // @2
  List<Integer> primes = new ArrayList<>();
  for (int n = 2; n <= limit; n++) {
    if (!isPrime[n]) continue;
    primes.add(n);  // @6
    // long, because n * n can be too big for an int
    for (long m = (long) n * n; m <= limit; m += n) isPrime[(int) m] = false;  // @7
  }
  return primes;  // @9
}
