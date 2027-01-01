int rob(int[] money) {
  int[] best = new int[money.length];
  for (int i = 0; i < money.length; i++) {
    int skip = i >= 1 ? best[i - 1] : 0;
    int take = (i >= 2 ? best[i - 2] : 0) + money[i];
    best[i] = Math.max(skip, take);  // @6
  }
  return best[money.length - 1];  // @8
}
