def linear_search(values, target):
    for i in range(len(values)):
        if values[i] == target:  # @3
            return i  # @3
    return -1  # @5
