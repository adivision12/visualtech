function countingSort(values) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const counts = new Array(max - min + 1).fill(0);
  for (const value of values) {
    counts[value - min]++;
  }
  const result = [];
  for (let c = 0; c < counts.length; c++) {
    for (let n = 0; n < counts[c]; n++) {
      result.push(c + min);
    }
  }
  result.forEach((value, k) => (values[k] = value));
  return values;
}
