long long factorial(int n) {
  if (n <= 1) return 1;  // @2
  return n * factorial(n - 1);  // @3
}
