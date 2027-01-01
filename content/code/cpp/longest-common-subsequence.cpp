string longestCommon(const string& a, const string& b) {
  int rows = a.size();
  int columns = b.size();
  vector<vector<int>> best(rows + 1, vector<int>(columns + 1, 0));  // @2
  for (int r = 1; r <= rows; r++) {
    for (int c = 1; c <= columns; c++) {
      bool isSame = a[r - 1] == b[c - 1];
      if (isSame) best[r][c] = best[r - 1][c - 1] + 1;  // @6
      else best[r][c] = max(best[r - 1][c], best[r][c - 1]);  // @7
    }
  }
  string common = "";
  int r = rows;
  int c = columns;
  while (r > 0 && c > 0) {
    if (a[r - 1] == b[c - 1]) {
      common = a[r - 1] + common;  // @14
      r--;
      c--;
    } else if (best[r - 1][c] >= best[r][c - 1]) r--;
    else c--;
  }
  return common;  // @20
}
