vector<int> bfs(const vector<vector<int>>& graph, int start) {
  unordered_set<int> seen = {start};
  deque<int> queue = {start};  // @3
  vector<int> order;
  while (!queue.empty()) {
    int node = queue.front();  // @6
    queue.pop_front();  // @6
    order.push_back(node);
    for (int next : graph[node]) {
      if (seen.count(next)) continue;  // @9
      seen.insert(next);
      queue.push_back(next);  // @11
    }
  }
  return order;  // @14
}
