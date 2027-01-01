int trapRain(const vector<int>& heights) {
  int left = 0;
  int right = heights.size() - 1;
  int leftMax = 0;
  int rightMax = 0;
  int water = 0;  // @6
  while (left < right) {
    if (heights[left] < heights[right]) {
      leftMax = max(leftMax, heights[left]);
      water += leftMax - heights[left];  // @10
      left++;
    } else {
      rightMax = max(rightMax, heights[right]);
      water += rightMax - heights[right];  // @14
      right--;
    }
  }
  return water;  // @18
}
