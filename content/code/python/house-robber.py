def rob(money):
    best = []
    for i in range(len(money)):
        skip = best[i - 1] if i >= 1 else 0
        take = (best[i - 2] if i >= 2 else 0) + money[i]
        best.append(max(skip, take))  # @6
    return best[-1]  # @8
