int singleNumber(const vector<int>& values) {
  int result = 0;  // @2
  for (int value : values) {
    result = result ^ value;  // @4
  }
  return result;  // @6
}
