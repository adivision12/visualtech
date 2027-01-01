def max_subarray(values):
    current = values[0]
    best = values[0]  # @3
    for i in range(1, len(values)):
        current = max(values[i], current + values[i])  # @5
        best = max(best, current)
    return best  # @8
