void visit(const vector<vector<int>>& graph, int node, unordered_set<int>& seen,
           vector<int>& order) {
  seen.insert(node);
  order.push_back(node);  // @6
  for (int next : graph[node]) {
    if (!seen.count(next)) visit(graph, next, seen, order);  // @8
  }
}

vector<int> dfs(const vector<vector<int>>& graph, int start) {
  unordered_set<int> seen;
  vector<int> order;
  visit(graph, start, seen, order);
  return order;  // @12
}
