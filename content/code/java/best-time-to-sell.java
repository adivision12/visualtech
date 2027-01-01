int maxProfit(int[] prices) {
  int lowest = prices[0];
  int profit = 0;
  for (int price : prices) {
    lowest = Math.min(lowest, price);  // @5
    profit = Math.max(profit, price - lowest);  // @6
  }
  return profit;  // @8
}
