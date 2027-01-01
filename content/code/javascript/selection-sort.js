function selectionSort(values) {
  for (let i = 0; i < values.length - 1; i++) {
    let min = i;
    for (let j = i + 1; j < values.length; j++) {
      if (values[j] < values[min]) min = j;
    }
    swap(values, i, min);
  }
  return values;
}

function swap(values, a, b) {
  [values[a], values[b]] = [values[b], values[a]];
}
