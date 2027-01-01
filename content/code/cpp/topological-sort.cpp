vector<int> sortTasks(const vector<vector<int>>& graph) {
  int size = graph.size();
  vector<int> waiting(size, 0);
  for (const vector<int>& nexts : graph) {
    for (int next : nexts) waiting[next]++;
  }
  deque<int> ready;
  for (int node = 0; node < size; node++) {
    if (waiting[node] == 0) ready.push_back(node);  // @8
  }
  vector<int> order;
  while (!ready.empty()) {
    int task = ready.front();
    ready.pop_front();
    order.push_back(task);  // @13
    for (int next : graph[task]) {
      waiting[next]--;  // @15
      if (waiting[next] == 0) ready.push_back(next);
    }
  }
  if (order.size() == graph.size()) return order;  // @19
  return {};  // @19
}
