int linearSearch(const vector<int>& values, int target) {
  int size = values.size();
  for (int i = 0; i < size; i++) {
    if (values[i] == target) return i;  // @3
  }
  return -1;  // @5
}
