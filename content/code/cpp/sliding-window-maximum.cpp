vector<int> windowMaximums(const vector<int>& values, int size) {
  deque<int> queue;
  vector<int> result;
  int count = values.size();
  for (int i = 0; i < count; i++) {
    if (!queue.empty() && queue.front() <= i - size) queue.pop_front();
    while (!queue.empty() && values[queue.back()] <= values[i]) queue.pop_back();
    queue.push_back(i);  // @7
    if (i >= size - 1) result.push_back(values[queue.front()]);  // @8
  }
  return result;  // @10
}
