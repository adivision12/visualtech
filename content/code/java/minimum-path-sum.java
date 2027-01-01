int minPathSum(int[][] grid) {
  for (int r = 0; r < grid.length; r++) {
    for (int c = 0; c < grid[r].length; c++) {
      if (r == 0 && c == 0) continue;  // @4
      int above = r > 0 ? grid[r - 1][c] : Integer.MAX_VALUE;
      int left = c > 0 ? grid[r][c - 1] : Integer.MAX_VALUE;
      grid[r][c] += Math.min(above, left);  // @7
    }
  }
  return grid[grid.length - 1][grid[0].length - 1];  // @10
}
