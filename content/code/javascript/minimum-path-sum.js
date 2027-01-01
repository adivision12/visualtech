function minPathSum(grid) {
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      if (r === 0 && c === 0) continue;
      const above = r > 0 ? grid[r - 1][c] : Infinity;
      const left = c > 0 ? grid[r][c - 1] : Infinity;
      grid[r][c] += Math.min(above, left);
    }
  }
  return grid.at(-1).at(-1);
}
