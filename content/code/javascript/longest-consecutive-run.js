function longestRun(values) {
  const all = new Set(values);
  let best = 0;
  for (const value of all) {
    if (all.has(value - 1)) continue;
    let length = 1;
    while (all.has(value + length)) length++;
    best = Math.max(best, length);
  }
  return best;
}
