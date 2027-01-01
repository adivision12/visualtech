int binarySearch(const vector<int>& values, int target) {
  int low = 0;
  int high = values.size() - 1;  // @3
  while (low <= high) {
    int mid = (low + high) / 2;  // @5
    if (values[mid] == target) return mid;  // @6
    if (values[mid] < target) low = mid + 1;  // @7
    else high = mid - 1;  // @8
  }
  return -1;  // @10
}
