int fewestCoins(int[] coins, int amount) {
  int impossible = amount + 1;
  int[] fewest = new int[amount + 1];  // @2
  for (int sum = 1; sum <= amount; sum++) {
    fewest[sum] = impossible;  // @4
    for (int coin : coins) {
      if (coin > sum) continue;
      fewest[sum] = Math.min(fewest[sum], fewest[sum - coin] + 1);  // @7
    }
  }
  return fewest[amount] == impossible ? -1 : fewest[amount];  // @10
}
