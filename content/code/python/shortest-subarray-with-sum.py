# names: sum=total
def shortest_with_sum(values, target):
    start = 0
    total = 0
    best = float("inf")
    for end in range(len(values)):
        total += values[end]  # @6
        while total >= target:
            best = min(best, end - start + 1)
            total -= values[start]  # @9
            start += 1
    return 0 if best == float("inf") else best  # @13
