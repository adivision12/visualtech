int minPathSum(vector<vector<int>> grid) {
  int rows = grid.size();
  int columns = grid[0].size();
  for (int r = 0; r < rows; r++) {
    for (int c = 0; c < columns; c++) {
      if (r == 0 && c == 0) continue;  // @4
      int above = r > 0 ? grid[r - 1][c] : INT_MAX;
      int left = c > 0 ? grid[r][c - 1] : INT_MAX;
      grid[r][c] += min(above, left);  // @7
    }
  }
  return grid[rows - 1][columns - 1];  // @10
}
