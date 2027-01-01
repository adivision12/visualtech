function rangeSum(values, from, to) {
  const prefix = [0];
  for (let i = 0; i < values.length; i++) {
    prefix.push(prefix[i] + values[i]);
  }
  return prefix[to + 1] - prefix[from];
}
