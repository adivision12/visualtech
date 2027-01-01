function maxWindowSum(values, size) {
  let sum = 0;
  for (let i = 0; i < size; i++) sum += values[i];
  let best = sum;
  for (let end = size; end < values.length; end++) {
    sum += values[end] - values[end - size];
    best = Math.max(best, sum);
  }
  return best;
}
