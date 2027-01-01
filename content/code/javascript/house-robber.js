function rob(money) {
  const best = [];
  for (let i = 0; i < money.length; i++) {
    const skip = best[i - 1] ?? 0;
    const take = (best[i - 2] ?? 0) + money[i];
    best[i] = Math.max(skip, take);
  }
  return best.at(-1);
}
