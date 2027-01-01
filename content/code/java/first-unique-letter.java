int firstUnique(String word) {
  Map<Character, Integer> counts = new HashMap<>();
  for (char letter : word.toCharArray()) {
    counts.put(letter, counts.getOrDefault(letter, 0) + 1);  // @4
  }
  for (int i = 0; i < word.length(); i++) {
    if (counts.get(word.charAt(i)) == 1) return i;  // @7
  }
  return -1;  // @9
}
