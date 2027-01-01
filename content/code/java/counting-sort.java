int[] countingSort(int[] values) {
  int min = Arrays.stream(values).min().getAsInt();
  int max = Arrays.stream(values).max().getAsInt();
  int[] counts = new int[max - min + 1];  // @4
  for (int value : values) {
    counts[value - min]++;  // @6
  }
  List<Integer> result = new ArrayList<>();
  for (int c = 0; c < counts.length; c++) {
    for (int n = 0; n < counts[c]; n++) {  // @10
      result.add(c + min);  // @11
    }
  }
  for (int k = 0; k < values.length; k++) values[k] = result.get(k);  // @14
  return values;  // @15
}
