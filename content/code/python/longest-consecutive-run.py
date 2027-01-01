def longest_run(values):
    numbers = set(values)  # @2
    best = 0
    for value in numbers:
        if value - 1 in numbers:  # @5
            continue  # @5
        length = 1
        while value + length in numbers:  # @7
            length += 1  # @7
        best = max(best, length)
    return best  # @10
