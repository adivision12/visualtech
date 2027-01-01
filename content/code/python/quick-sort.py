def quick_sort(values, low=0, high=None):
    if high is None:
        high = len(values) - 1
    if low >= high:  # @2
        return values  # @2
    p = partition(values, low, high)
    quick_sort(values, low, p - 1)
    quick_sort(values, p + 1, high)
    return values  # @6


def partition(values, low, high):
    pivot = values[high]  # @10
    i = low
    for j in range(low, high):
        if values[j] < pivot:  # @13
            values[i], values[j] = values[j], values[i]  # @14
            i += 1
    values[i], values[high] = values[high], values[i]  # @18
    return i
