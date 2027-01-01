int longestRun(int[] values) {
  Set<Integer> all = new HashSet<>();  // @2
  for (int value : values) all.add(value);  // @2
  int best = 0;
  for (int value : all) {
    if (all.contains(value - 1)) continue;  // @5
    int length = 1;
    while (all.contains(value + length)) length++;  // @7
    best = Math.max(best, length);
  }
  return best;  // @10
}
