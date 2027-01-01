class LruCache {
  // A LinkedHashMap remembers the order of adding.
  private final Map<String, Boolean> items = new LinkedHashMap<>();
  private final int capacity;

  LruCache(int capacity) {
    this.capacity = capacity;
  }

  boolean use(String key) {
    boolean hit = items.containsKey(key);
    if (hit) items.remove(key);  // @10
    else if (items.size() == capacity) {
      String oldest = items.keySet().iterator().next();
      items.remove(oldest);  // @13
    }
    items.put(key, true);  // @15
    return hit;
  }
}
