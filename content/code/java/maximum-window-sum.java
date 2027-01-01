int maxWindowSum(int[] values, int size) {
  int sum = 0;
  for (int i = 0; i < size; i++) sum += values[i];
  int best = sum;  // @4
  for (int end = size; end < values.length; end++) {
    sum += values[end] - values[end - size];  // @6
    best = Math.max(best, sum);
  }
  return best;  // @9
}
