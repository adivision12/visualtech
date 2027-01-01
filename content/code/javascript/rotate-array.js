function rotate(values, k) {
  k = k % values.length;
  reverse(values, 0, values.length - 1);
  reverse(values, 0, k - 1);
  reverse(values, k, values.length - 1);
  return values;
}

function reverse(values, left, right) {
  while (left < right) {
    [values[left], values[right]] = [values[right], values[left]];
    left++;
    right--;
  }
}
