class LruCache {
  int capacity;
  list<string> items;  // the oldest is in front
  unordered_map<string, list<string>::iterator> places;  // where each key is in items

 public:
  LruCache(int capacity) : capacity(capacity) {}

  bool use(const string& key) {
    bool hit = places.count(key);
    int size = items.size();
    if (hit) items.erase(places[key]);  // @10
    else if (size == capacity) {
      places.erase(items.front());  // @13
      items.pop_front();  // @13
    }
    places[key] = items.insert(items.end(), key);  // @15
    return hit;
  }
};
