vector<vector<string>> groupAnagrams(const vector<string>& words) {
  vector<vector<string>> groups;
  unordered_map<string, int> places;  // key to its place in groups
  for (const string& word : words) {
    string key = word;
    sort(key.begin(), key.end());
    if (!places.count(key)) {
      places[key] = groups.size();
      groups.push_back({});
    }
    groups[places[key]].push_back(word);  // @6
  }
  return groups;  // @8
}
