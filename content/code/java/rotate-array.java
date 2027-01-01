int[] rotate(int[] values, int k) {
  k = k % values.length;  // @2
  reverse(values, 0, values.length - 1);  // @3
  reverse(values, 0, k - 1);  // @4
  reverse(values, k, values.length - 1);  // @5
  return values;  // @6
}

void reverse(int[] values, int left, int right) {
  while (left < right) {
    int temp = values[left];
    values[left] = values[right];
    values[right] = temp;
    left++;
    right--;
  }
}
