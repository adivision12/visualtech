int longestUnique(const string& word) {
  unordered_map<char, int> lastSeen;
  int start = 0;
  int best = 0;
  int size = word.size();
  for (int end = 0; end < size; end++) {
    char letter = word[end];
    if (lastSeen.count(letter)) start = max(start, lastSeen[letter] + 1);  // @7
    lastSeen[letter] = end;
    best = max(best, end - start + 1);  // @9
  }
  return best;  // @11
}
