int knapsack(const vector<pair<int, int>>& items, int capacity) {
  vector<vector<int>> best = {vector<int>(capacity + 1, 0)};  // @2
  for (auto [weight, value] : items) {
    vector<int> before = best.back();
    vector<int> now = before;
    for (int room = 0; room <= capacity; room++) {
      if (room < weight) continue;  // @6
      now[room] = max(before[room], value + before[room - weight]);  // @7
    }
    best.push_back(now);
  }
  return best.back()[capacity];  // @11
}
