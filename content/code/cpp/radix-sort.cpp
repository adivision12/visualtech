vector<int> radixSort(vector<int> values) {
  int max = *max_element(values.begin(), values.end());
  // long long, because place can grow past the biggest int
  for (long long place = 1; place <= max; place *= 10) {
    vector<vector<int>> buckets(10);  // @4
    for (int value : values) {
      int digit = value / place % 10;
      buckets[digit].push_back(value);  // @7
    }
    int k = 0;
    for (const vector<int>& bucket : buckets) {
      for (int value : bucket) values[k++] = value;  // @11
    }
  }
  return values;  // @14
}
