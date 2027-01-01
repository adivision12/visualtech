int editDistance(String from, String to) {
  int[][] changes = new int[from.length() + 1][to.length() + 1];  // @2
  for (int r = 0; r <= from.length(); r++) changes[r][0] = r;  // @2
  for (int c = 0; c <= to.length(); c++) changes[0][c] = c;  // @2
  for (int r = 1; r <= from.length(); r++) {
    for (int c = 1; c <= to.length(); c++) {
      int swap = changes[r - 1][c - 1];
      int remove = changes[r - 1][c];
      int add = changes[r][c - 1];
      if (from.charAt(r - 1) == to.charAt(c - 1)) changes[r][c] = swap;  // @8
      else changes[r][c] = 1 + Math.min(swap, Math.min(remove, add));  // @9
    }
  }
  return changes[from.length()][to.length()];  // @12
}
