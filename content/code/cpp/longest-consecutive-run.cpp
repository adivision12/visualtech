int longestRun(const vector<int>& values) {
  unordered_set<int> all(values.begin(), values.end());  // @2
  int best = 0;
  for (int value : all) {
    if (all.count(value - 1)) continue;  // @5
    int length = 1;
    while (all.count(value + length)) length++;  // @7
    best = max(best, length);
  }
  return best;  // @10
}
