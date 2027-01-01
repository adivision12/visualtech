int trapRain(int[] heights) {
  int left = 0;
  int right = heights.length - 1;
  int leftMax = 0;
  int rightMax = 0;
  int water = 0;  // @6
  while (left < right) {
    if (heights[left] < heights[right]) {
      leftMax = Math.max(leftMax, heights[left]);
      water += leftMax - heights[left];  // @10
      left++;
    } else {
      rightMax = Math.max(rightMax, heights[right]);
      water += rightMax - heights[right];  // @14
      right--;
    }
  }
  return water;  // @18
}
