function mostWater(heights) {
  let left = 0;
  let right = heights.length - 1;
  let best = 0;
  while (left < right) {
    const height = Math.min(heights[left], heights[right]);
    best = Math.max(best, height * (right - left));
    if (heights[left] < heights[right]) left++;
    else right--;
  }
  return best;
}
