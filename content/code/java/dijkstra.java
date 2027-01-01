// graph[node] holds pairs of a neighbour and the length of the road to it.
int[] shortestPaths(int[][][] graph, int start) {
  int[] distance = new int[graph.length];
  Arrays.fill(distance, Integer.MAX_VALUE);
  Set<Integer> finished = new HashSet<>();
  distance[start] = 0;  // @4
  while (true) {
    int node = -1;
    for (int i = 0; i < graph.length; i++) {
      if (finished.contains(i) || distance[i] == Integer.MAX_VALUE) continue;
      if (node == -1 || distance[i] < distance[node]) node = i;
    }
    if (node == -1) return distance;  // @11
    finished.add(node);  // @12
    for (int[] edge : graph[node]) {
      int next = edge[0];
      int through = distance[node] + edge[1];  // @14
      if (through < distance[next]) distance[next] = through;  // @15
    }
  }
}
