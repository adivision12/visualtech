int partition(vector<int>& values, int low, int high) {
  int pivot = values[high];  // @10
  int i = low;
  for (int j = low; j < high; j++) {
    if (values[j] < pivot) {  // @13
      swap(values[i], values[j]);  // @14
      i++;
    }
  }
  swap(values[i], values[high]);  // @18
  return i;
}

void quickSort(vector<int>& values, int low, int high) {
  if (low >= high) return;  // @2
  int p = partition(values, low, high);
  quickSort(values, low, p - 1);
  quickSort(values, p + 1, high);
}

vector<int> quickSort(vector<int> values) {
  quickSort(values, 0, values.size() - 1);
  return values;  // @6
}
