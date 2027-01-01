int maxProfit(const vector<int>& prices) {
  int lowest = prices[0];
  int profit = 0;
  for (int price : prices) {
    lowest = min(lowest, price);  // @5
    profit = max(profit, price - lowest);  // @6
  }
  return profit;  // @8
}
