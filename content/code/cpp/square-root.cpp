int squareRoot(int n) {
  int low = 0;
  int high = n;
  int answer = 0;
  while (low <= high) {
    int mid = low + (high - low) / 2;
    if ((long long)mid * mid <= n) {
      answer = mid;  // @8
      low = mid + 1;
    } else {
      high = mid - 1;  // @11
    }
  }
  return answer;  // @14
}
