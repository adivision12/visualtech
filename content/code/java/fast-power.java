long power(long base, int exponent) {
  long result = 1;  // @2
  while (exponent > 0) {
    if (exponent % 2 == 1) result *= base;  // @4
    base *= base;
    exponent = exponent / 2;  // @6
  }
  return result;  // @8
}
