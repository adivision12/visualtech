def find_peak(values):
    low = 0
    high = len(values) - 1
    while low < high:
        mid = (low + high) // 2
        if values[mid] < values[mid + 1]:  # @6
            low = mid + 1  # @6
        else:  # @7
            high = mid  # @7
    return low  # @9
