int findPeak(const vector<int>& values) {
  int low = 0;
  int high = values.size() - 1;
  while (low < high) {
    int mid = (low + high) / 2;
    if (values[mid] < values[mid + 1]) low = mid + 1;  // @6
    else high = mid;  // @7
  }
  return low;  // @9
}
