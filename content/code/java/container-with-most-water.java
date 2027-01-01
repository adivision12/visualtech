int mostWater(int[] heights) {
  int left = 0;
  int right = heights.length - 1;
  int best = 0;
  while (left < right) {
    int height = Math.min(heights[left], heights[right]);
    best = Math.max(best, height * (right - left));  // @7
    if (heights[left] < heights[right]) left++;
    else right--;
  }
  return best;  // @11
}
