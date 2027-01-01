int maxSubarray(const vector<int>& values) {
  int current = values[0];
  int best = values[0];  // @3
  int size = values.size();
  for (int i = 1; i < size; i++) {
    current = max(values[i], current + values[i]);  // @5
    best = max(best, current);
  }
  return best;  // @8
}
