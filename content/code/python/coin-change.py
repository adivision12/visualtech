# names: sum=total
def fewest_coins(coins, amount):
    fewest = [0]  # @2
    for total in range(1, amount + 1):
        fewest.append(float("inf"))  # @4
        for coin in coins:
            if coin > total:
                continue
            fewest[total] = min(fewest[total], fewest[total - coin] + 1)  # @7
    return -1 if fewest[amount] == float("inf") else fewest[amount]  # @10
