int countBits(unsigned int n) {
  int count = 0;  // @2
  while (n != 0) {
    n = n & (n - 1);  // @4
    count++;  // @5
  }
  return count;  // @7
}
