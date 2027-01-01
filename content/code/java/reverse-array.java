int[] reverse(int[] values) {
  int left = 0;
  int right = values.length - 1;  // @3
  while (left < right) {
    int temp = values[left];  // @5
    values[left] = values[right];  // @5
    values[right] = temp;  // @5
    left++;
    right--;
  }
  return values;  // @9
}
