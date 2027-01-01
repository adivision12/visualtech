function fib(n, memo = [0, 1]) {
  if (memo[n] !== undefined) return memo[n];
  const answer = fib(n - 1, memo) + fib(n - 2, memo);
  memo[n] = answer;
  return answer;
}
