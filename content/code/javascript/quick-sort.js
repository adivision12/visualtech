function quickSort(values, low = 0, high = values.length - 1) {
  if (low >= high) return values;
  const p = partition(values, low, high);
  quickSort(values, low, p - 1);
  quickSort(values, p + 1, high);
  return values;
}

function partition(values, low, high) {
  const pivot = values[high];
  let i = low;
  for (let j = low; j < high; j++) {
    if (values[j] < pivot) {
      swap(values, i, j);
      i++;
    }
  }
  swap(values, i, high);
  return i;
}

function swap(values, a, b) {
  [values[a], values[b]] = [values[b], values[a]];
}
