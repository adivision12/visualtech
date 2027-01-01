boolean isPalindrome(String word) {
  int left = 0;
  int right = word.length() - 1;
  while (left < right) {
    if (word.charAt(left) != word.charAt(right)) return false;  // @5
    left++;
    right--;
  }
  return true;  // @9
}
