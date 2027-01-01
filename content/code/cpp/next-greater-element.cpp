vector<int> nextGreater(const vector<int>& values) {
  int size = values.size();
  vector<int> result(size, -1);
  vector<int> waiting;
  for (int i = 0; i < size; i++) {
    while (!waiting.empty() && values[waiting.back()] < values[i]) {
      result[waiting.back()] = values[i];  // @6
      waiting.pop_back();  // @6
    }
    waiting.push_back(i);  // @8
  }
  return result;  // @10
}
