vector<int> nextPermutation(vector<int> values) {
  int size = values.size();
  int i = size - 2;
  while (i >= 0 && values[i] >= values[i + 1]) i--;  // @3
  if (i >= 0) {
    int j = size - 1;
    while (values[j] <= values[i]) j--;  // @6
    swap(values[i], values[j]);  // @7
  }
  reverse(values.begin() + i + 1, values.end());  // @9
  return values;  // @11
}
