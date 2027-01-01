int lowerBound(const vector<int>& values, int target) {
  int low = 0;
  int high = values.size();  // @3
  while (low < high) {
    int mid = (low + high) / 2;  // @5
    if (values[mid] < target) low = mid + 1;  // @6
    else high = mid;  // @7
  }
  return low;  // @9
}
