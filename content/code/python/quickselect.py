def kth_smallest(values, k):
    low = 0
    high = len(values) - 1
    while True:
        p = partition(values, low, high)
        if p == k - 1:  # @6
            return values[p]  # @6
        if p < k - 1:  # @7
            low = p + 1  # @7
        else:  # @8
            high = p - 1  # @8


def partition(values, low, high):
    pivot = values[high]  # @13
    i = low
    for j in range(low, high):
        if values[j] < pivot:
            values[i], values[j] = values[j], values[i]
            i += 1
    values[i], values[high] = values[high], values[i]
    return i  # @22
