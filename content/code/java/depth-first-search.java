List<Integer> dfs(int[][] graph, int start) {
  List<Integer> order = new ArrayList<>();
  visit(graph, start, new HashSet<>(), order);
  return order;  // @12
}

void visit(int[][] graph, int node, Set<Integer> seen, List<Integer> order) {
  seen.add(node);
  order.add(node);  // @6
  for (int next : graph[node]) {
    if (!seen.contains(next)) visit(graph, next, seen, order);  // @8
  }
}
