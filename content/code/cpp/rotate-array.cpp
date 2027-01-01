void reverse(vector<int>& values, int left, int right) {
  while (left < right) {
    swap(values[left], values[right]);
    left++;
    right--;
  }
}

vector<int> rotate(vector<int> values, int k) {
  int size = values.size();
  k = k % size;  // @2
  reverse(values, 0, size - 1);  // @3
  reverse(values, 0, k - 1);  // @4
  reverse(values, k, size - 1);  // @5
  return values;  // @6
}
