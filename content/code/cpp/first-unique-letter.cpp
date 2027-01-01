int firstUnique(const string& word) {
  unordered_map<char, int> counts;
  for (char letter : word) {
    counts[letter]++;  // @4
  }
  int size = word.size();
  for (int i = 0; i < size; i++) {
    if (counts[word[i]] == 1) return i;  // @7
  }
  return -1;  // @9
}
