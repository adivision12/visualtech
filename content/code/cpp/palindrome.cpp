bool isPalindrome(const string& word) {
  int left = 0;
  int right = word.size() - 1;
  while (left < right) {
    if (word[left] != word[right]) return false;  // @5
    left++;
    right--;
  }
  return true;  // @9
}
