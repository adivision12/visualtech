vector<int> selectionSort(vector<int> values) {
  int size = values.size();
  for (int i = 0; i < size - 1; i++) {
    int min = i;  // @3
    for (int j = i + 1; j < size; j++) {
      if (values[j] < values[min]) min = j;  // @5
    }
    swap(values[i], values[min]);  // @7
  }
  return values;  // @9
}
