vector<int> insertionSort(vector<int> values) {
  int size = values.size();
  for (int i = 1; i < size; i++) {
    int key = values[i];  // @3
    int j = i - 1;
    while (j >= 0 && values[j] > key) {  // @5
      values[j + 1] = values[j];  // @6
      j--;
    }
    values[j + 1] = key;  // @9
  }
  return values;  // @11
}
