vector<int> bubbleSort(vector<int> values) {
  for (int end = values.size() - 1; end > 0; end--) {  // @2
    bool swapped = false;
    for (int j = 0; j < end; j++) {
      if (values[j] > values[j + 1]) {  // @5
        swap(values[j], values[j + 1]);  // @6
        swapped = true;
      }
    }
    if (!swapped) break;  // @10
  }
  return values;  // @12
}
