int jumpSearch(int[] values, int target) {
  int jump = (int) Math.sqrt(values.length);  // @2
  int start = 0;
  while (start + jump < values.length && values[start + jump] <= target) {
    start += jump;  // @5
  }
  for (int i = start; i < values.length && i <= start + jump; i++) {
    if (values[i] == target) return i;  // @8
  }
  return -1;  // @10
}
