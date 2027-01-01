int rabinKarp(String text, String pattern) {
  int size = pattern.length();
  if (size > text.length()) return -1;  // @3
  int wanted = 0;
  int sum = 0;
  for (int i = 0; i < size; i++) {
    wanted += code(pattern.charAt(i));  // @8
    sum += code(text.charAt(i));
  }
  for (int start = 0; start + size <= text.length(); start++) {  // @11
    if (sum == wanted && text.startsWith(pattern, start)) return start;  // @12
    if (start + size == text.length()) break;
    sum += code(text.charAt(start + size)) - code(text.charAt(start));  // @13
  }
  return -1;
}

int code(char letter) {
  return letter - 96;
}
