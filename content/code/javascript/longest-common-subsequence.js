function longestCommon(a, b) {
  const best = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0));
  for (let r = 1; r <= a.length; r++) {
    for (let c = 1; c <= b.length; c++) {
      const isSame = a[r - 1] === b[c - 1];
      if (isSame) best[r][c] = best[r - 1][c - 1] + 1;
      else best[r][c] = Math.max(best[r - 1][c], best[r][c - 1]);
    }
  }
  let common = "";
  let [r, c] = [a.length, b.length];
  while (r > 0 && c > 0) {
    if (a[r - 1] === b[c - 1]) {
      common = a[r - 1] + common;
      r--;
      c--;
    } else if (best[r - 1][c] >= best[r][c - 1]) r--;
    else c--;
  }
  return common;
}
