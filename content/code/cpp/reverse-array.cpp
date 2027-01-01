vector<int> reverse(vector<int> values) {
  int left = 0;
  int right = values.size() - 1;  // @3
  while (left < right) {
    swap(values[left], values[right]);  // @5
    left++;
    right--;
  }
  return values;  // @9
}
