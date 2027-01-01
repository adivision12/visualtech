void explore(const vector<int>& values, vector<int>& chosen, vector<vector<int>>& result) {
  if (chosen.size() == values.size()) {
    result.push_back(chosen);  // @6
    return;
  }
  for (int value : values) {
    if (find(chosen.begin(), chosen.end(), value) != chosen.end()) continue;
    chosen.push_back(value);  // @11
    explore(values, chosen, result);
    chosen.pop_back();
  }
}

vector<vector<int>> permutations(const vector<int>& values) {
  vector<vector<int>> result;
  vector<int> chosen;
  explore(values, chosen, result);
  return result;
}
