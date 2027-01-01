vector<int> buildJumps(const string& pattern) {
  vector<int> jump = {0};
  int length = 0;
  int size = pattern.size();
  for (int i = 1; i < size; i++) {
    while (length > 0 && pattern[i] != pattern[length]) length = jump[length - 1];
    if (pattern[i] == pattern[length]) length++;
    jump.push_back(length);
  }
  return jump;
}

int kmpSearch(const string& text, const string& pattern) {
  vector<int> jump = buildJumps(pattern);  // @2
  int matched = 0;
  int size = text.size();
  int wanted = pattern.size();
  for (int i = 0; i < size; i++) {
    while (matched > 0 && text[i] != pattern[matched]) matched = jump[matched - 1];  // @5
    if (text[i] == pattern[matched]) matched++;  // @6
    if (matched == wanted) return i - matched + 1;  // @7
  }
  return -1;  // @9
}
