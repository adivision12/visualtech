def next_permutation(values):
    i = len(values) - 2
    while i >= 0 and values[i] >= values[i + 1]:  # @3
        i -= 1  # @3
    if i >= 0:
        j = len(values) - 1
        while values[j] <= values[i]:  # @6
            j -= 1  # @6
        values[i], values[j] = values[j], values[i]  # @7
    values[i + 1:] = reversed(values[i + 1:])  # @9
    return values  # @11
