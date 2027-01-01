def search_rotated(values, target):
    low = 0
    high = len(values) - 1
    while low <= high:
        mid = (low + high) // 2
        if values[mid] == target:  # @6
            return mid  # @6
        if values[low] <= values[mid]:  # @7
            if values[low] <= target < values[mid]:
                high = mid - 1
            else:
                low = mid + 1
        else:
            if values[mid] < target <= values[high]:  # @11
                low = mid + 1  # @11
            else:
                high = mid - 1
    return -1  # @15
