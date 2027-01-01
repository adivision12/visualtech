int[] heapSort(int[] values) {
  int lastParent = values.length / 2 - 1;  // @2
  for (int i = lastParent; i >= 0; i--) {
    siftDown(values, i, values.length);
  }
  for (int end = values.length - 1; end > 0; end--) {
    swap(values, 0, end);  // @7
    siftDown(values, 0, end);
  }
  return values;  // @10
}

void siftDown(int[] values, int parent, int size) {
  while (true) {
    int largest = parent;
    int left = 2 * parent + 1;
    int right = 2 * parent + 2;
    if (left < size && values[left] > values[largest]) largest = left;  // @18
    if (right < size && values[right] > values[largest]) largest = right;  // @19
    if (largest == parent) return;  // @20
    swap(values, parent, largest);  // @21
    parent = largest;
  }
}

void swap(int[] values, int a, int b) {
  int temp = values[a];
  values[a] = values[b];
  values[b] = temp;
}
