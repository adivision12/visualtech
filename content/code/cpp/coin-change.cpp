int fewestCoins(const vector<int>& coins, int amount) {
  int impossible = amount + 1;
  vector<int> fewest = {0};  // @2
  for (int sum = 1; sum <= amount; sum++) {
    fewest.push_back(impossible);  // @4
    for (int coin : coins) {
      if (coin > sum) continue;
      fewest[sum] = min(fewest[sum], fewest[sum - coin] + 1);  // @7
    }
  }
  return fewest[amount] == impossible ? -1 : fewest[amount];  // @10
}
