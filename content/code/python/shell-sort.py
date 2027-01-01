def shell_sort(values):
    gap = len(values) // 2  # @2
    while gap > 0:  # @2
        for i in range(gap, len(values)):
            key = values[i]
            j = i
            while j >= gap and values[j - gap] > key:  # @6
                values[j] = values[j - gap]
                j -= gap
            values[j] = key  # @10
        gap //= 2
    return values  # @13
