String longestCommon(String a, String b) {
  int[][] best = new int[a.length() + 1][b.length() + 1];  // @2
  for (int r = 1; r <= a.length(); r++) {
    for (int c = 1; c <= b.length(); c++) {
      boolean isSame = a.charAt(r - 1) == b.charAt(c - 1);
      if (isSame) best[r][c] = best[r - 1][c - 1] + 1;  // @6
      else best[r][c] = Math.max(best[r - 1][c], best[r][c - 1]);  // @7
    }
  }
  String common = "";
  int r = a.length();
  int c = b.length();
  while (r > 0 && c > 0) {
    if (a.charAt(r - 1) == b.charAt(c - 1)) {
      common = a.charAt(r - 1) + common;  // @14
      r--;
      c--;
    } else if (best[r - 1][c] >= best[r][c - 1]) r--;
    else c--;
  }
  return common;  // @20
}
