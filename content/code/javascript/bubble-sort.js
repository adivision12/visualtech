function bubbleSort(values) {
  for (let end = values.length - 1; end > 0; end--) {
    let swapped = false;
    for (let j = 0; j < end; j++) {
      if (values[j] > values[j + 1]) {
        swap(values, j, j + 1);
        swapped = true;
      }
    }
    if (!swapped) break;
  }
  return values;
}

function swap(values, a, b) {
  [values[a], values[b]] = [values[b], values[a]];
}
