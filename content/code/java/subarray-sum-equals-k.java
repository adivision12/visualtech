int countSubarrays(int[] values, int k) {
  Map<Integer, Integer> seen = new HashMap<>();  // @2
  seen.put(0, 1);  // @2
  int sum = 0;
  int count = 0;
  for (int value : values) {
    sum += value;
    count += seen.getOrDefault(sum - k, 0);  // @7
    seen.put(sum, seen.getOrDefault(sum, 0) + 1);
  }
  return count;  // @10
}
