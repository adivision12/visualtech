boolean isAnagram(String a, String b) {
  if (a.length() != b.length()) return false;  // @2
  Map<Character, Integer> counts = new HashMap<>();
  for (char letter : a.toCharArray()) {
    counts.put(letter, counts.getOrDefault(letter, 0) + 1);  // @5
  }
  for (char letter : b.toCharArray()) {
    if (counts.getOrDefault(letter, 0) == 0) return false;  // @8
    counts.put(letter, counts.get(letter) - 1);  // @9
  }
  return true;  // @11
}
