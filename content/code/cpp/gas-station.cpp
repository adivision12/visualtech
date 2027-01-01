int startStation(const vector<int>& gains) {
  int start = 0;
  int tank = 0;
  int total = 0;
  int size = gains.size();
  for (int i = 0; i < size; i++) {
    tank += gains[i];  // @6
    total += gains[i];
    if (tank < 0) {
      start = i + 1;  // @9
      tank = 0;
    }
  }
  return total >= 0 ? start : -1;  // @13
}
