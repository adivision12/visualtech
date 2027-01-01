int longestIncreasing(const vector<int>& numbers) {
  vector<int> length;
  int size = numbers.size();
  for (int i = 0; i < size; i++) {
    length.push_back(1);  // @4
    for (int j = 0; j < i; j++) {
      if (numbers[j] >= numbers[i]) continue;
      length[i] = max(length[i], length[j] + 1);  // @7
    }
  }
  return *max_element(length.begin(), length.end());  // @10
}
