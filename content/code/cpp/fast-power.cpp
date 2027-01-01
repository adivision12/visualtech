long long power(long long base, int exponent) {
  long long result = 1;  // @2
  while (exponent > 0) {
    if (exponent % 2 == 1) result *= base;  // @4
    exponent = exponent / 2;  // @6
    if (exponent > 0) base *= base;
  }
  return result;  // @8
}
