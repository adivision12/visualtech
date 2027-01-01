vector<int> productExceptSelf(const vector<int>& values) {
  int size = values.size();
  vector<int> result(size, 1);  // @2
  int before = 1;
  for (int i = 0; i < size; i++) {
    result[i] = before;  // @5
    before *= values[i];
  }
  int after = 1;
  for (int i = size - 1; i >= 0; i--) {
    result[i] *= after;  // @10
    after *= values[i];
  }
  return result;  // @13
}
