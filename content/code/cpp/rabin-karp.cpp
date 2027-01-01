int code(char letter) {
  return letter - 96;
}

int rabinKarp(const string& text, const string& pattern) {
  int length = text.size();
  int size = pattern.size();
  if (size > length) return -1;  // @3
  int wanted = 0;
  int sum = 0;
  for (int i = 0; i < size; i++) {
    wanted += code(pattern[i]);  // @8
    sum += code(text[i]);
  }
  for (int start = 0; start + size <= length; start++) {  // @11
    if (sum == wanted && text.substr(start, size) == pattern) return start;  // @12
    if (start + size < length) sum += code(text[start + size]) - code(text[start]);  // @13
  }
  return -1;
}
