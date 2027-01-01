function uniquePaths(rows, columns) {
  const ways = Array.from({ length: rows }, () => Array(columns).fill(1));
  for (let r = 1; r < rows; r++) {
    for (let c = 1; c < columns; c++) {
      ways[r][c] = ways[r - 1][c] + ways[r][c - 1];
    }
  }
  return ways[rows - 1][columns - 1];
}
