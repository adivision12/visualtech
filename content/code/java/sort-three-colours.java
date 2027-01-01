int[] sortColours(int[] values) {
  int low = 0;
  int mid = 0;
  int high = values.length - 1;
  while (mid <= high) {
    if (values[mid] == 0) {
      swap(values, low, mid);  // @7
      low++;
      mid++;
    } else if (values[mid] == 1) {  // @10
      mid++;
    } else {
      swap(values, mid, high);  // @13
      high--;
    }
  }
  return values;  // @17
}

void swap(int[] values, int a, int b) {
  int temp = values[a];
  values[a] = values[b];
  values[b] = temp;
}
