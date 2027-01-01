int maxSubarray(int[] values) {
  int current = values[0];
  int best = values[0];  // @3
  for (int i = 1; i < values.length; i++) {
    current = Math.max(values[i], current + values[i]);  // @5
    best = Math.max(best, current);
  }
  return best;  // @8
}
