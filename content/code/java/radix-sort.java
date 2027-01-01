int[] radixSort(int[] values) {
  int max = Arrays.stream(values).max().getAsInt();
  // long, because place can grow past the biggest int
  for (long place = 1; place <= max; place *= 10) {
    List<List<Integer>> buckets = new ArrayList<>();  // @4
    for (int i = 0; i < 10; i++) buckets.add(new ArrayList<>());  // @4
    for (int value : values) {
      int digit = (int) (value / place % 10);
      buckets.get(digit).add(value);  // @7
    }
    int k = 0;
    for (List<Integer> bucket : buckets) {
      for (int value : bucket) values[k++] = value;  // @11
    }
  }
  return values;  // @14
}
