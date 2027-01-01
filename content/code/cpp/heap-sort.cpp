void siftDown(vector<int>& values, int parent, int size) {
  while (true) {
    int largest = parent;
    int left = 2 * parent + 1;
    int right = 2 * parent + 2;
    if (left < size && values[left] > values[largest]) largest = left;  // @18
    if (right < size && values[right] > values[largest]) largest = right;  // @19
    if (largest == parent) return;  // @20
    swap(values[parent], values[largest]);  // @21
    parent = largest;
  }
}

vector<int> heapSort(vector<int> values) {
  int size = values.size();
  int lastParent = size / 2 - 1;  // @2
  for (int i = lastParent; i >= 0; i--) {
    siftDown(values, i, size);
  }
  for (int end = size - 1; end > 0; end--) {
    swap(values[0], values[end]);  // @7
    siftDown(values, 0, end);
  }
  return values;  // @10
}
