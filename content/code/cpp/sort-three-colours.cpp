vector<int> sortColours(vector<int> values) {
  int low = 0;
  int mid = 0;
  int high = values.size() - 1;
  while (mid <= high) {
    if (values[mid] == 0) {
      swap(values[low], values[mid]);  // @7
      low++;
      mid++;
    } else if (values[mid] == 1) {  // @10
      mid++;
    } else {
      swap(values[mid], values[high]);  // @13
      high--;
    }
  }
  return values;  // @17
}
