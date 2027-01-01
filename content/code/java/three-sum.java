List<List<Integer>> threeSum(int[] values) {
  Arrays.sort(values);  // @2
  List<List<Integer>> triples = new ArrayList<>();
  for (int i = 0; i < values.length - 2; i++) {
    if (i > 0 && values[i] == values[i - 1]) continue;  // @5
    int left = i + 1;
    int right = values.length - 1;
    while (left < right) {
      int sum = values[i] + values[left] + values[right];
      if (sum < 0) left++;  // @10
      else if (sum > 0) right--;  // @11
      else {
        triples.add(List.of(values[i], values[left], values[right]));  // @13
        left++;
        while (left < right && values[left] == values[left - 1]) left++;
      }
    }
  }
  return triples;  // @19
}
