long long fib(int n, unordered_map<int, long long>& memo) {  // @1
  if (memo.count(n)) return memo[n];  // @2
  long long answer = fib(n - 1, memo) + fib(n - 2, memo);  // @3
  memo[n] = answer;  // @4
  return answer;  // @5
}

long long fib(int n) {
  unordered_map<int, long long> memo = {{0, 0}, {1, 1}};
  return fib(n, memo);
}
