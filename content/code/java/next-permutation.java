int[] nextPermutation(int[] values) {
  int i = values.length - 2;
  while (i >= 0 && values[i] >= values[i + 1]) i--;  // @3
  if (i >= 0) {
    int j = values.length - 1;
    while (values[j] <= values[i]) j--;  // @6
    swap(values, i, j);  // @7
  }
  int right = values.length - 1;
  for (int left = i + 1; left < right; left++) swap(values, left, right--);  // @9
  return values;  // @11
}

void swap(int[] values, int a, int b) {
  int temp = values[a];
  values[a] = values[b];
  values[b] = temp;
}
