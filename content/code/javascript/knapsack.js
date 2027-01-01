function knapsack(items, capacity) {
  const best = [Array(capacity + 1).fill(0)];
  for (const [weight, value] of items) {
    const before = best.at(-1);
    const now = before.map((skip, room) => {
      if (room < weight) return skip;
      return Math.max(skip, value + before[room - weight]);
    });
    best.push(now);
  }
  return best.at(-1)[capacity];
}
