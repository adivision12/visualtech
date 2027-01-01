void sink(vector<vector<char>>& grid, int row, int column) {
  int rows = grid.size();
  int columns = grid[0].size();
  if (row < 0 || row >= rows || column < 0 || column >= columns) return;
  if (grid[row][column] != '1') return;
  grid[row][column] = '0';  // @5
  sink(grid, row + 1, column);
  sink(grid, row - 1, column);
  sink(grid, row, column + 1);
  sink(grid, row, column - 1);
}

int countIslands(vector<vector<char>> grid) {
  int islands = 0;  // @2
  int rows = grid.size();
  int columns = grid[0].size();
  for (int row = 0; row < rows; row++) {
    for (int column = 0; column < columns; column++) {
      if (grid[row][column] != '1') continue;
      islands++;  // @14
      sink(grid, row, column);
    }
  }
  return islands;  // @18
}
