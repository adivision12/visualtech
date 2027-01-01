vector<int> twoSum(const vector<int>& values, int target) {
  unordered_map<int, int> seen;
  int size = values.size();
  for (int i = 0; i < size; i++) {
    int need = target - values[i];
    if (seen.count(need)) return {seen[need], i};  // @5
    seen[values[i]] = i;  // @6
  }
  return {};  // @8
}
