vector<int> shellSort(vector<int> values) {
  int size = values.size();
  for (int gap = size / 2; gap > 0; gap /= 2) {  // @2
    for (int i = gap; i < size; i++) {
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
