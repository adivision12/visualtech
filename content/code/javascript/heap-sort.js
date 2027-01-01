function heapSort(values) {
  const lastParent = Math.floor(values.length / 2) - 1;
  for (let i = lastParent; i >= 0; i--) {
    siftDown(values, i, values.length);
  }
  for (let end = values.length - 1; end > 0; end--) {
    swap(values, 0, end);
    siftDown(values, 0, end);
  }
  return values;
}

function siftDown(values, parent, size) {
  while (true) {
    let largest = parent;
    const left = 2 * parent + 1;
    const right = 2 * parent + 2;
    if (left < size && values[left] > values[largest]) largest = left;
    if (right < size && values[right] > values[largest]) largest = right;
    if (largest === parent) return;
    swap(values, parent, largest);
    parent = largest;
  }
}

function swap(values, a, b) {
  [values[a], values[b]] = [values[b], values[a]];
}
