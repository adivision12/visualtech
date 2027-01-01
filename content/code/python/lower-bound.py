def lower_bound(values, target):
    low = 0
    high = len(values)  # @3
    while low < high:
        mid = (low + high) // 2  # @5
        if values[mid] < target:  # @6
            low = mid + 1  # @6
        else:  # @7
            high = mid  # @7
    return low  # @9
