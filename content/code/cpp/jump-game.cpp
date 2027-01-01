bool canReachEnd(const vector<int>& jumps) {
  int reach = 0;
  int size = jumps.size();
  for (int i = 0; i < size; i++) {
    if (i > reach) return false;  // @4
    reach = max(reach, i + jumps[i]);  // @5
  }
  return true;  // @7
}
