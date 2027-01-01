function mergeSort(values, start = 0, end = values.length - 1) {
  if (start >= end) return values;
  const mid = Math.floor((start + end) / 2);
  mergeSort(values, start, mid);
  mergeSort(values, mid + 1, end);
  merge(values, start, mid, end);
  return values;
}

function merge(values, start, mid, end) {
  const merged = [];
  let i = start;
  let j = mid + 1;
  while (i <= mid && j <= end) {
    if (values[i] <= values[j]) merged.push(values[i++]);
    else merged.push(values[j++]);
  }
  while (i <= mid) merged.push(values[i++]);
  while (j <= end) merged.push(values[j++]);
  merged.forEach((value, k) => (values[start + k] = value));
}
