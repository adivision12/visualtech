# names: sum=total
def max_window_sum(values, size):
    total = 0
    for i in range(size):
        total += values[i]
    best = total  # @4
    for end in range(size, len(values)):
        total += values[end] - values[end - size]  # @6
        best = max(best, total)
    return best  # @9
