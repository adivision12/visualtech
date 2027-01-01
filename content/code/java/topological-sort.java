List<Integer> sortTasks(int[][] graph) {
  int[] waiting = new int[graph.length];
  for (int[] nexts : graph) {
    for (int next : nexts) waiting[next]++;
  }
  Queue<Integer> ready = new ArrayDeque<>();
  for (int node = 0; node < graph.length; node++) {
    if (waiting[node] == 0) ready.add(node);  // @8
  }
  List<Integer> order = new ArrayList<>();
  while (!ready.isEmpty()) {
    int task = ready.remove();
    order.add(task);  // @13
    for (int next : graph[task]) {
      waiting[next]--;  // @15
      if (waiting[next] == 0) ready.add(next);
    }
  }
  return order.size() == graph.length ? order : List.of();  // @19
}
