bool isSafe(int row, int column, const vector<int>& columns) {
  for (int r = 0; r < row; r++) {
    int c = columns[r];
    if (c == column || abs(c - column) == row - r) return false;
  }
  return true;
}

bool solve(int row, int size, vector<int>& columns) {
  if (row == size) return true;
  for (int column = 0; column < size; column++) {
    if (!isSafe(row, column, columns)) continue;
    columns.push_back(column);  // @10
    if (solve(row + 1, size, columns)) return true;
    columns.pop_back();  // @12
  }
  return false;  // @14
}

vector<int> placeQueens(int size) {
  vector<int> columns;
  solve(0, size, columns);  // @16
  return columns;  // @16
}
