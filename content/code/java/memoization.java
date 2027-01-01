long fib(int n) {
  return fib(n, new HashMap<>(Map.of(0, 0L, 1, 1L)));
}

long fib(int n, Map<Integer, Long> memo) {  // @1
  if (memo.containsKey(n)) return memo.get(n);  // @2
  long answer = fib(n - 1, memo) + fib(n - 2, memo);  // @3
  memo.put(n, answer);  // @4
  return answer;  // @5
}
