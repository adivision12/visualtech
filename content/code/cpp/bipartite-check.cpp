bool canSplit(const vector<vector<int>>& graph) {
  int size = graph.size();
  vector<int> team(size, -1);
  for (int start = 0; start < size; start++) {
    if (team[start] != -1) continue;
    team[start] = 0;  // @5
    deque<int> queue = {start};
    while (!queue.empty()) {
      int node = queue.front();
      queue.pop_front();
      for (int next : graph[node]) {
        if (team[next] == team[node]) return false;  // @10
        if (team[next] != -1) continue;  // @11
        team[next] = 1 - team[node];  // @12
        queue.push_back(next);
      }
    }
  }
  return true;  // @17
}
