int findMaximum(int[] values) {
  int max = values[0];  // @2
  for (int i = 1; i < values.length; i++) {
    if (values[i] > max) max = values[i];  // @4
  }
  return max;  // @6
}
