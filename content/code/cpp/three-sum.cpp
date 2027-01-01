vector<vector<int>> threeSum(vector<int> values) {
  sort(values.begin(), values.end());  // @2
  vector<vector<int>> triples;
  int size = values.size();
  for (int i = 0; i < size - 2; i++) {
    if (i > 0 && values[i] == values[i - 1]) continue;  // @5
    int left = i + 1;
    int right = size - 1;
    while (left < right) {
      int sum = values[i] + values[left] + values[right];
      if (sum < 0) left++;  // @10
      else if (sum > 0) right--;  // @11
      else {
        triples.push_back({values[i], values[left], values[right]});  // @13
        left++;
        while (left < right && values[left] == values[left - 1]) left++;
      }
    }
  }
  return triples;  // @19
}
