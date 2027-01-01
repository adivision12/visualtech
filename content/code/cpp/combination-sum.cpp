void explore(const vector<int>& values, int start, int left, vector<int>& chosen,
             vector<vector<int>>& result) {
  if (left == 0) {
    result.push_back(chosen);  // @6
    return;
  }
  int size = values.size();
  for (int i = start; i < size; i++) {
    if (values[i] > left) break;  // @10
    chosen.push_back(values[i]);  // @11
    explore(values, i, left - values[i], chosen, result);
    chosen.pop_back();
  }
}

vector<vector<int>> combinationSum(const vector<int>& values, int target) {
  vector<vector<int>> result;
  vector<int> chosen;
  explore(values, 0, target, chosen, result);
  return result;  // @17
}
