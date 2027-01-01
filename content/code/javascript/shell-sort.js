function shellSort(values) {
  for (let gap = Math.floor(values.length / 2); gap > 0; gap = Math.floor(gap / 2)) {
    for (let i = gap; i < values.length; i++) {
      const key = values[i];
      let j = i;
      while (j >= gap && values[j - gap] > key) {
        values[j] = values[j - gap];
        j -= gap;
      }
      values[j] = key;
    }
  }
  return values;
}
