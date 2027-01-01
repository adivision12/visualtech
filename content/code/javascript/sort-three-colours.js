function sortColours(values) {
  let low = 0;
  let mid = 0;
  let high = values.length - 1;
  while (mid <= high) {
    if (values[mid] === 0) {
      [values[low], values[mid]] = [values[mid], values[low]];
      low++;
      mid++;
    } else if (values[mid] === 1) {
      mid++;
    } else {
      [values[mid], values[high]] = [values[high], values[mid]];
      high--;
    }
  }
  return values;
}
