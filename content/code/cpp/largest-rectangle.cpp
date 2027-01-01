int largestRectangle(const vector<int>& heights) {
  vector<int> stack;
  int best = 0;
  int size = heights.size();
  for (int i = 0; i <= size; i++) {
    int height = i < size ? heights[i] : 0;
    while (!stack.empty() && heights[stack.back()] >= height) {
      int top = heights[stack.back()];
      stack.pop_back();
      int left = stack.empty() ? 0 : stack.back() + 1;
      best = max(best, top * (i - left));  // @9
    }
    stack.push_back(i);  // @11
  }
  return best;  // @13
}
