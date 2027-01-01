function editDistance(from, to) {
  const changes = Array.from({ length: from.length + 1 }, (_, r) =>
    Array.from({ length: to.length + 1 }, (_, c) => r + c)
  );
  for (let r = 1; r <= from.length; r++) {
    for (let c = 1; c <= to.length; c++) {
      const [swap, remove, add] = [changes[r - 1][c - 1], changes[r - 1][c], changes[r][c - 1]];
      if (from[r - 1] === to[c - 1]) changes[r][c] = swap;
      else changes[r][c] = 1 + Math.min(swap, remove, add);
    }
  }
  return changes[from.length][to.length];
}
