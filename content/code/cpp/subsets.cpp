void explore(const vector<int>& values, int i, vector<int>& chosen, vector<vector<int>>& result) {
  int size = values.size();
  if (i == size) {
    result.push_back(chosen);  // @6
    return;
  }
  chosen.push_back(values[i]);  // @9
  explore(values, i + 1, chosen, result);
  chosen.pop_back();  // @11
  explore(values, i + 1, chosen, result);
}

vector<vector<int>> subsets(const vector<int>& values) {
  vector<vector<int>> result;
  vector<int> chosen;
  explore(values, 0, chosen, result);
  return result;
}
