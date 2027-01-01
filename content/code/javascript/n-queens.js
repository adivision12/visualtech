function placeQueens(size) {
  const columns = [];
  function isSafe(row, column) {
    return columns.every((c, r) => c !== column && Math.abs(c - column) !== row - r);
  }
  function solve(row) {
    if (row === size) return true;
    for (let column = 0; column < size; column++) {
      if (!isSafe(row, column)) continue;
      columns.push(column);
      if (solve(row + 1)) return true;
      columns.pop();
    }
    return false;
  }
  return solve(0) ? columns : [];
}
