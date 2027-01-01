int countSubarrays(const vector<int>& values, int k) {
  unordered_map<int, int> seen = {{0, 1}};  // @2
  int sum = 0;
  int count = 0;
  for (int value : values) {
    sum += value;
    count += seen[sum - k];  // @7
    seen[sum]++;
  }
  return count;  // @10
}
