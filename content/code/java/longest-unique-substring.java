int longestUnique(String word) {
  Map<Character, Integer> lastSeen = new HashMap<>();
  int start = 0;
  int best = 0;
  for (int end = 0; end < word.length(); end++) {
    char letter = word.charAt(end);
    if (lastSeen.getOrDefault(letter, -1) >= start) start = lastSeen.get(letter) + 1;  // @7
    lastSeen.put(letter, end);
    best = Math.max(best, end - start + 1);  // @9
  }
  return best;  // @11
}
