class HashTable {
  vector<vector<string>> buckets = vector<vector<string>>(5);  // @2

  int hash(const string& key) {
    int sum = 0;
    for (char letter : key) sum += letter;
    return sum % 5;  // @7
  }

 public:
  void add(const string& key) {
    if (!has(key)) buckets[hash(key)].push_back(key);  // @12
  }

  bool has(const string& key) {
    vector<string>& bucket = buckets[hash(key)];
    return find(bucket.begin(), bucket.end(), key) != bucket.end();  // @16
  }
};
