def bubble_sort(values):
    for end in range(len(values) - 1, 0, -1):  # @2
        swapped = False
        for j in range(end):
            if values[j] > values[j + 1]:  # @5
                values[j], values[j + 1] = values[j + 1], values[j]  # @6
                swapped = True
        if not swapped:  # @10
            break  # @10
    return values  # @12
