vector<int> removeDuplicates(vector<int> values) {
  int write = 1;  // @2
  int size = values.size();
  for (int read = 1; read < size; read++) {
    if (values[read] != values[read - 1]) {  // @4
      values[write] = values[read];  // @5
      write++;
    }
  }
  values.resize(write);  // @9
  return values;  // @9
}
