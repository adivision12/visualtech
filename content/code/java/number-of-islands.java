int countIslands(char[][] grid) {
  int islands = 0;  // @2
  for (int row = 0; row < grid.length; row++) {
    for (int column = 0; column < grid[row].length; column++) {
      if (grid[row][column] != '1') continue;
      islands++;  // @14
      sink(grid, row, column);
    }
  }
  return islands;  // @18
}

void sink(char[][] grid, int row, int column) {
  if (row < 0 || row >= grid.length || column < 0 || column >= grid[row].length) return;
  if (grid[row][column] != '1') return;
  grid[row][column] = '0';  // @5
  sink(grid, row + 1, column);
  sink(grid, row - 1, column);
  sink(grid, row, column + 1);
  sink(grid, row, column - 1);
}
