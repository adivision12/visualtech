int mostWater(const vector<int>& heights) {
  int left = 0;
  int right = heights.size() - 1;
  int best = 0;
  while (left < right) {
    int height = min(heights[left], heights[right]);
    best = max(best, height * (right - left));  // @7
    if (heights[left] < heights[right]) left++;
    else right--;
  }
  return best;  // @11
}
