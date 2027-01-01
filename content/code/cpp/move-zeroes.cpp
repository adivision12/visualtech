vector<int> moveZeroes(vector<int> values) {
  int write = 0;
  int size = values.size();
  for (int read = 0; read < size; read++) {
    if (values[read] != 0) {  // @4
      swap(values[write], values[read]);  // @5
      write++;
    }
  }
  return values;  // @9
}
