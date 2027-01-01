int[] selectionSort(int[] values) {
  for (int i = 0; i < values.length - 1; i++) {
    int min = i;  // @3
    for (int j = i + 1; j < values.length; j++) {
      if (values[j] < values[min]) min = j;  // @5
    }
    swap(values, i, min);  // @7
  }
  return values;  // @9
}

void swap(int[] values, int a, int b) {
  int temp = values[a];
  values[a] = values[b];
  values[b] = temp;
}
