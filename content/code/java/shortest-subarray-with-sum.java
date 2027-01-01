int shortestWithSum(int[] values, int target) {
  int start = 0;
  int sum = 0;
  int best = Integer.MAX_VALUE;
  for (int end = 0; end < values.length; end++) {
    sum += values[end];  // @6
    while (sum >= target) {
      best = Math.min(best, end - start + 1);
      sum -= values[start];  // @9
      start++;
    }
  }
  return best == Integer.MAX_VALUE ? 0 : best;  // @13
}
