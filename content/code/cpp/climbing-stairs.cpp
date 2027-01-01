long long climbStairs(int n) {
  vector<long long> ways = {1, 1};  // @2
  for (int i = 2; i <= n; i++) {
    ways.push_back(ways[i - 1] + ways[i - 2]);  // @4
  }
  return ways[n];  // @6
}
