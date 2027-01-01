vector<int> countingSort(vector<int> values) {
  int min = *min_element(values.begin(), values.end());
  int max = *max_element(values.begin(), values.end());
  vector<int> counts(max - min + 1, 0);  // @4
  for (int value : values) {
    counts[value - min]++;  // @6
  }
  vector<int> result;
  int size = counts.size();
  for (int c = 0; c < size; c++) {
    for (int n = 0; n < counts[c]; n++) {  // @10
      result.push_back(c + min);  // @11
    }
  }
  values = result;  // @14
  return values;  // @15
}
