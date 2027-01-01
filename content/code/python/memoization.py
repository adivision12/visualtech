def fib(n, memo=None):  # @1
    if memo is None:
        memo = {0: 0, 1: 1}
    if n in memo:  # @2
        return memo[n]  # @2
    answer = fib(n - 1, memo) + fib(n - 2, memo)  # @3
    memo[n] = answer  # @4
    return answer  # @5
