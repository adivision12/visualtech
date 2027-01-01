int findMaximum(const vector<int>& values) {
  int max = values[0];  // @2
  int size = values.size();
  for (int i = 1; i < size; i++) {
    if (values[i] > max) max = values[i];  // @4
  }
  return max;  // @6
}
