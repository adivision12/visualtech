List<Integer> placeQueens(int size) {
  List<Integer> columns = new ArrayList<>();
  return solve(0, size, columns) ? columns : List.of();  // @16
}

boolean solve(int row, int size, List<Integer> columns) {
  if (row == size) return true;
  for (int column = 0; column < size; column++) {
    if (!isSafe(row, column, columns)) continue;
    columns.add(column);  // @10
    if (solve(row + 1, size, columns)) return true;
    columns.remove(columns.size() - 1);  // @12
  }
  return false;  // @14
}

boolean isSafe(int row, int column, List<Integer> columns) {
  for (int r = 0; r < row; r++) {
    int c = columns.get(r);
    if (c == column || Math.abs(c - column) == row - r) return false;
  }
  return true;
}
