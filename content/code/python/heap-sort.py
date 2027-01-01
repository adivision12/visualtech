def heap_sort(values):
    last_parent = len(values) // 2 - 1  # @2
    for i in range(last_parent, -1, -1):
        sift_down(values, i, len(values))
    for end in range(len(values) - 1, 0, -1):
        values[0], values[end] = values[end], values[0]  # @7
        sift_down(values, 0, end)
    return values  # @10


def sift_down(values, parent, size):
    while True:
        largest = parent
        left = 2 * parent + 1
        right = 2 * parent + 2
        if left < size and values[left] > values[largest]:  # @18
            largest = left  # @18
        if right < size and values[right] > values[largest]:  # @19
            largest = right  # @19
        if largest == parent:  # @20
            return  # @20
        values[parent], values[largest] = values[largest], values[parent]  # @21
        parent = largest
