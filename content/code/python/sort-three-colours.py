def sort_colours(values):
    low = 0
    mid = 0
    high = len(values) - 1
    while mid <= high:
        if values[mid] == 0:
            values[low], values[mid] = values[mid], values[low]  # @7
            low += 1
            mid += 1
        elif values[mid] == 1:  # @10
            mid += 1
        else:
            values[mid], values[high] = values[high], values[mid]  # @13
            high -= 1
    return values  # @17
