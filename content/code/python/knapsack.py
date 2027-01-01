def knapsack(items, capacity):
    best = [[0] * (capacity + 1)]  # @2
    for weight, value in items:
        before = best[-1]
        now = []
        for room in range(capacity + 1):
            skip = before[room]
            if room < weight:  # @6
                now.append(skip)  # @6
            else:  # @7
                now.append(max(skip, value + before[room - weight]))  # @7
        best.append(now)
    return best[-1][capacity]  # @11
