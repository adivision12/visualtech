int[] mergeSort(int[] values) {
  mergeSort(values, 0, values.length - 1);
  return values;  // @7
}

void mergeSort(int[] values, int start, int end) {
  if (start >= end) return;
  int mid = (start + end) / 2;  // @3
  mergeSort(values, start, mid);
  mergeSort(values, mid + 1, end);
  merge(values, start, mid, end);
}

void merge(int[] values, int start, int mid, int end) {
  int[] merged = new int[end - start + 1];
  int i = start;
  int j = mid + 1;
  int k = 0;
  while (i <= mid && j <= end) {
    if (values[i] <= values[j]) merged[k++] = values[i++];  // @15
    else merged[k++] = values[j++];  // @16
  }
  while (i <= mid) merged[k++] = values[i++];  // @18
  while (j <= end) merged[k++] = values[j++];  // @19
  System.arraycopy(merged, 0, values, start, k);  // @20
}
