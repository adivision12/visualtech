int kthSmallest(int[] values, int k) {
  int low = 0;
  int high = values.length - 1;
  while (true) {
    int p = partition(values, low, high);
    if (p == k - 1) return values[p];  // @6
    if (p < k - 1) low = p + 1;  // @7
    else high = p - 1;  // @8
  }
}

int partition(int[] values, int low, int high) {
  int pivot = values[high];  // @13
  int i = low;
  for (int j = low; j < high; j++) {
    if (values[j] < pivot) {
      swap(values, i, j);
      i++;
    }
  }
  swap(values, i, high);
  return i;  // @22
}

void swap(int[] values, int a, int b) {
  int temp = values[a];
  values[a] = values[b];
  values[b] = temp;
}
