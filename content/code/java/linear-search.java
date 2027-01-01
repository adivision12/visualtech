int linearSearch(int[] values, int target) {
  for (int i = 0; i < values.length; i++) {
    if (values[i] == target) return i;  // @3
  }
  return -1;  // @5
}
