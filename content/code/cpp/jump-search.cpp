int jumpSearch(const vector<int>& values, int target) {
  int size = values.size();
  int jump = sqrt(size);  // @2
  int start = 0;
  while (start + jump < size && values[start + jump] <= target) {
    start += jump;  // @5
  }
  for (int i = start; i < size && i <= start + jump; i++) {
    if (values[i] == target) return i;  // @8
  }
  return -1;  // @10
}
