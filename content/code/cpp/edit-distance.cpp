int editDistance(const string& from, const string& to) {
  int rows = from.size();
  int columns = to.size();
  vector<vector<int>> changes(rows + 1, vector<int>(columns + 1));  // @2
  for (int r = 0; r <= rows; r++) changes[r][0] = r;  // @2
  for (int c = 0; c <= columns; c++) changes[0][c] = c;  // @2
  for (int r = 1; r <= rows; r++) {
    for (int c = 1; c <= columns; c++) {
      int swap = changes[r - 1][c - 1];
      int remove = changes[r - 1][c];
      int add = changes[r][c - 1];
      if (from[r - 1] == to[c - 1]) changes[r][c] = swap;  // @8
      else changes[r][c] = 1 + min({swap, remove, add});  // @9
    }
  }
  return changes[rows][columns];  // @12
}
