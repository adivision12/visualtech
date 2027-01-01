int longestIncreasing(int[] numbers) {
  int[] length = new int[numbers.length];
  for (int i = 0; i < numbers.length; i++) {
    length[i] = 1;  // @4
    for (int j = 0; j < i; j++) {
      if (numbers[j] >= numbers[i]) continue;
      length[i] = Math.max(length[i], length[j] + 1);  // @7
    }
  }
  return Arrays.stream(length).max().getAsInt();  // @10
}
