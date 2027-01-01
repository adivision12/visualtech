function kthSmallest(values, k) {
  let low = 0;
  let high = values.length - 1;
  while (true) {
    const p = partition(values, low, high);
    if (p === k - 1) return values[p];
    if (p < k - 1) low = p + 1;
    else high = p - 1;
  }
}

function partition(values, low, high) {
  const pivot = values[high];
  let i = low;
  for (let j = low; j < high; j++) {
    if (values[j] < pivot) {
      [values[i], values[j]] = [values[j], values[i]];
      i++;
    }
  }
  [values[i], values[high]] = [values[high], values[i]];
  return i;
}
