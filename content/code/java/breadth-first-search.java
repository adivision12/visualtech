List<Integer> bfs(int[][] graph, int start) {
  Set<Integer> seen = new HashSet<>(Set.of(start));
  Queue<Integer> queue = new ArrayDeque<>(List.of(start));  // @3
  List<Integer> order = new ArrayList<>();
  while (!queue.isEmpty()) {
    int node = queue.remove();  // @6
    order.add(node);
    for (int next : graph[node]) {
      if (seen.contains(next)) continue;  // @9
      seen.add(next);
      queue.add(next);  // @11
    }
  }
  return order;  // @14
}
