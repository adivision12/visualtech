int rob(const vector<int>& money) {
  vector<int> best;
  int size = money.size();
  for (int i = 0; i < size; i++) {
    int skip = i >= 1 ? best[i - 1] : 0;
    int take = (i >= 2 ? best[i - 2] : 0) + money[i];
    best.push_back(max(skip, take));  // @6
  }
  return best.back();  // @8
}
