bool isAnagram(const string& a, const string& b) {
  if (a.size() != b.size()) return false;  // @2
  unordered_map<char, int> counts;
  for (char letter : a) {
    counts[letter]++;  // @5
  }
  for (char letter : b) {
    if (counts[letter] == 0) return false;  // @8
    counts[letter]--;  // @9
  }
  return true;  // @11
}
