int searchRotated(const vector<int>& values, int target) {
  int low = 0;
  int high = values.size() - 1;
  while (low <= high) {
    int mid = (low + high) / 2;
    if (values[mid] == target) return mid;  // @6
    if (values[low] <= values[mid]) {  // @7
      if (values[low] <= target && target < values[mid]) high = mid - 1;
      else low = mid + 1;
    } else {
      if (values[mid] < target && target <= values[high]) low = mid + 1;  // @11
      else high = mid - 1;
    }
  }
  return -1;  // @15
}
