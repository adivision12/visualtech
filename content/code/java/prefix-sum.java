int rangeSum(int[] values, int from, int to) {
  int[] prefix = new int[values.length + 1];  // @2
  for (int i = 0; i < values.length; i++) {
    prefix[i + 1] = prefix[i] + values[i];  // @4
  }
  return prefix[to + 1] - prefix[from];  // @6
}
