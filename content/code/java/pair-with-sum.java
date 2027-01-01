int[] pairWithSum(int[] values, int target) {
  int left = 0;
  int right = values.length - 1;
  while (left < right) {
    int sum = values[left] + values[right];
    if (sum == target) return new int[] {left, right};  // @6
    if (sum < target) left++;  // @7
    else right--;  // @8
  }
  return new int[] {};  // @10
}
