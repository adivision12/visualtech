def insertion_sort(values):
    for i in range(1, len(values)):
        key = values[i]  # @3
        j = i - 1
        while j >= 0 and values[j] > key:  # @5
            values[j + 1] = values[j]  # @6
            j -= 1
        values[j + 1] = key  # @9
    return values  # @11
