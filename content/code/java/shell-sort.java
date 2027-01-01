int[] shellSort(int[] values) {
  for (int gap = values.length / 2; gap > 0; gap /= 2) {  // @2
    for (int i = gap; i < values.length; i++) {
      int key = values[i];
      int j = i;
      while (j >= gap && values[j - gap] > key) {  // @6
        values[j] = values[j - gap];
        j -= gap;
      }
      values[j] = key;  // @10
    }
  }
  return values;  // @13
}
