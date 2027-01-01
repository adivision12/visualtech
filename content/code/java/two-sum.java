int[] twoSum(int[] values, int target) {
  Map<Integer, Integer> seen = new HashMap<>();
  for (int i = 0; i < values.length; i++) {
    int need = target - values[i];
    if (seen.containsKey(need)) return new int[] {seen.get(need), i};  // @5
    seen.put(values[i], i);  // @6
  }
  return new int[] {};  // @8
}
