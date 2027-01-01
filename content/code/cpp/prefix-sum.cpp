int rangeSum(const vector<int>& values, int from, int to) {
  vector<int> prefix = {0};  // @2
  int size = values.size();
  for (int i = 0; i < size; i++) {
    prefix.push_back(prefix[i] + values[i]);  // @4
  }
  return prefix[to + 1] - prefix[from];  // @6
}
