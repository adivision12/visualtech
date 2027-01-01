void merge(vector<int>& values, int start, int mid, int end) {
  vector<int> merged;
  int i = start;
  int j = mid + 1;
  while (i <= mid && j <= end) {
    if (values[i] <= values[j]) merged.push_back(values[i++]);  // @15
    else merged.push_back(values[j++]);  // @16
  }
  while (i <= mid) merged.push_back(values[i++]);  // @18
  while (j <= end) merged.push_back(values[j++]);  // @19
  copy(merged.begin(), merged.end(), values.begin() + start);  // @20
}

void mergeSort(vector<int>& values, int start, int end) {
  if (start >= end) return;
  int mid = (start + end) / 2;  // @3
  mergeSort(values, start, mid);
  mergeSort(values, mid + 1, end);
  merge(values, start, mid, end);
}

vector<int> mergeSort(vector<int> values) {
  mergeSort(values, 0, values.size() - 1);
  return values;  // @7
}
