def primes_up_to(limit):
    is_prime = [True] * (limit + 1)  # @2
    primes = []
    for n in range(2, limit + 1):
        if not is_prime[n]:
            continue
        primes.append(n)  # @6
        for m in range(n * n, limit + 1, n):  # @7
            is_prime[m] = False  # @7
    return primes  # @9
