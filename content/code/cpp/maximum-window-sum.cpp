int maxWindowSum(const vector<int>& values, int size) {
  int sum = 0;
  for (int i = 0; i < size; i++) sum += values[i];
  int best = sum;  // @4
  int count = values.size();
  for (int end = size; end < count; end++) {
    sum += values[end] - values[end - size];  // @6
    best = max(best, sum);
  }
  return best;  // @9
}
