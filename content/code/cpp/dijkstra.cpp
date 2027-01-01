// graph[node] holds pairs of a neighbour and the length of the road to it.
vector<int> shortestPaths(const vector<vector<pair<int, int>>>& graph, int start) {
  int size = graph.size();
  vector<int> distance(size, INT_MAX);
  unordered_set<int> finished;
  distance[start] = 0;  // @4
  while (true) {
    int node = -1;
    for (int i = 0; i < size; i++) {
      if (finished.count(i) || distance[i] == INT_MAX) continue;
      if (node == -1 || distance[i] < distance[node]) node = i;
    }
    if (node == -1) return distance;  // @11
    finished.insert(node);  // @12
    for (auto [next, weight] : graph[node]) {
      int through = distance[node] + weight;  // @14
      if (through < distance[next]) distance[next] = through;  // @15
    }
  }
}
