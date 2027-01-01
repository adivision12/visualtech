int knapsack(int[][] items, int capacity) {
  int[][] best = new int[items.length + 1][capacity + 1];  // @2
  for (int i = 0; i < items.length; i++) {
    int weight = items[i][0];
    int value = items[i][1];
    for (int room = 0; room <= capacity; room++) {
      int skip = best[i][room];
      if (room < weight) best[i + 1][room] = skip;  // @6
      else best[i + 1][room] = Math.max(skip, value + best[i][room - weight]);  // @7
    }
  }
  return best[items.length][capacity];  // @11
}
