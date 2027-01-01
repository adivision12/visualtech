int uniquePaths(int rows, int columns) {
  int[][] ways = new int[rows][columns];  // @2
  for (int[] row : ways) Arrays.fill(row, 1);  // @2
  for (int r = 1; r < rows; r++) {
    for (int c = 1; c < columns; c++) {
      ways[r][c] = ways[r - 1][c] + ways[r][c - 1];  // @5
    }
  }
  return ways[rows - 1][columns - 1];  // @8
}
