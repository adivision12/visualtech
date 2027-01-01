int gcd(int a, int b) {  // @1
  while (b != 0) {
    int rest = a % b;  // @3
    a = b;
    b = rest;  // @5
  }
  return a;  // @7
}
