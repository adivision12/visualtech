int kmpSearch(String text, String pattern) {
  int[] jump = buildJumps(pattern);  // @2
  int matched = 0;
  for (int i = 0; i < text.length(); i++) {
    char letter = text.charAt(i);
    while (matched > 0 && letter != pattern.charAt(matched)) matched = jump[matched - 1];  // @5
    if (letter == pattern.charAt(matched)) matched++;  // @6
    if (matched == pattern.length()) return i - matched + 1;  // @7
  }
  return -1;  // @9
}

int[] buildJumps(String pattern) {
  int[] jump = new int[pattern.length()];
  int length = 0;
  for (int i = 1; i < pattern.length(); i++) {
    char letter = pattern.charAt(i);
    while (length > 0 && letter != pattern.charAt(length)) length = jump[length - 1];
    if (letter == pattern.charAt(length)) length++;
    jump[i] = length;
  }
  return jump;
}
