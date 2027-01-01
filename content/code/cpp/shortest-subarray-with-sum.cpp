int shortestWithSum(const vector<int>& values, int target) {
  int start = 0;
  int sum = 0;
  int best = INT_MAX;
  int size = values.size();
  for (int end = 0; end < size; end++) {
    sum += values[end];  // @6
    while (sum >= target) {
      best = min(best, end - start + 1);
      sum -= values[start];  // @9
      start++;
    }
  }
  return best == INT_MAX ? 0 : best;  // @13
}
