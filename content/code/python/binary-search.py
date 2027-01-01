def binary_search(values, target):
    low = 0
    high = len(values) - 1  # @3
    while low <= high:
        mid = (low + high) // 2  # @5
        if values[mid] == target:  # @6
            return mid  # @6
        if values[mid] < target:  # @7
            low = mid + 1  # @7
        else:  # @8
            high = mid - 1  # @8
    return -1  # @10
