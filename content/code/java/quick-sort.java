int[] quickSort(int[] values) {
  quickSort(values, 0, values.length - 1);
  return values;  // @6
}

void quickSort(int[] values, int low, int high) {
  if (low >= high) return;  // @2
  int p = partition(values, low, high);
  quickSort(values, low, p - 1);
  quickSort(values, p + 1, high);
}

int partition(int[] values, int low, int high) {
  int pivot = values[high];  // @10
  int i = low;
  for (int j = low; j < high; j++) {
    if (values[j] < pivot) {  // @13
      swap(values, i, j);  // @14
      i++;
    }
  }
  swap(values, i, high);  // @18
  return i;
}

void swap(int[] values, int a, int b) {
  int temp = values[a];
  values[a] = values[b];
  values[b] = temp;
}
