class HashTable {
  private final List<List<String>> buckets = new ArrayList<>();

  HashTable() {
    for (int i = 0; i < 5; i++) buckets.add(new ArrayList<>());  // @2
  }

  private int hash(String key) {
    int sum = 0;
    for (char letter : key.toCharArray()) sum += letter;
    return sum % 5;  // @7
  }

  void add(String key) {
    List<String> bucket = buckets.get(hash(key));
    if (!bucket.contains(key)) bucket.add(key);  // @12
  }

  boolean has(String key) {
    return buckets.get(hash(key)).contains(key);  // @16
  }
}
