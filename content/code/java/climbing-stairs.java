long climbStairs(int n) {
  List<Long> ways = new ArrayList<>(List.of(1L, 1L));  // @2
  for (int i = 2; i <= n; i++) {
    ways.add(ways.get(i - 1) + ways.get(i - 2));  // @4
  }
  return ways.get(n);  // @6
}
