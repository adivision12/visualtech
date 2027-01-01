List<List<String>> groupAnagrams(String[] words) {
  Map<String, List<String>> groups = new LinkedHashMap<>();
  for (String word : words) {
    char[] letters = word.toCharArray();
    Arrays.sort(letters);
    String key = new String(letters);
    if (!groups.containsKey(key)) groups.put(key, new ArrayList<>());
    groups.get(key).add(word);  // @6
  }
  return new ArrayList<>(groups.values());  // @8
}
