int[] bubbleSort(int[] values) {
  for (int end = values.length - 1; end > 0; end--) {  // @2
    boolean swapped = false;
    for (int j = 0; j < end; j++) {
      if (values[j] > values[j + 1]) {  // @5
        swap(values, j, j + 1);  // @6
        swapped = true;
      }
    }
    if (!swapped) break;  // @10
  }
  return values;  // @12
}

void swap(int[] values, int a, int b) {
  int temp = values[a];
  values[a] = values[b];
  values[b] = temp;
}
