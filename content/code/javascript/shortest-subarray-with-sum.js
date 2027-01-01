function shortestWithSum(values, target) {
  let start = 0;
  let sum = 0;
  let best = Infinity;
  for (let end = 0; end < values.length; end++) {
    sum += values[end];
    while (sum >= target) {
      best = Math.min(best, end - start + 1);
      sum -= values[start];
      start++;
    }
  }
  return best === Infinity ? 0 : best;
}
