def max_profit(prices):
    lowest = prices[0]
    profit = 0
    for price in prices:
        lowest = min(lowest, price)  # @5
        profit = max(profit, price - lowest)  # @6
    return profit  # @8
