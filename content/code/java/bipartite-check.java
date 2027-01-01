boolean canSplit(int[][] graph) {
  int[] team = new int[graph.length];
  Arrays.fill(team, -1);
  for (int start = 0; start < graph.length; start++) {
    if (team[start] != -1) continue;
    team[start] = 0;  // @5
    Queue<Integer> queue = new ArrayDeque<>(List.of(start));
    while (!queue.isEmpty()) {
      int node = queue.remove();
      for (int next : graph[node]) {
        if (team[next] == team[node]) return false;  // @10
        if (team[next] != -1) continue;  // @11
        team[next] = 1 - team[node];  // @12
        queue.add(next);
      }
    }
  }
  return true;  // @17
}
