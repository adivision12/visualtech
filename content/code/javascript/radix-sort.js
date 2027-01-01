function radixSort(values) {
  const max = Math.max(...values);
  for (let place = 1; place <= max; place *= 10) {
    const buckets = Array.from({ length: 10 }, () => []);
    for (const value of values) {
      const digit = Math.floor(value / place) % 10;
      buckets[digit].push(value);
    }
    let k = 0;
    for (const bucket of buckets) {
      for (const value of bucket) values[k++] = value;
    }
  }
  return values;
}
