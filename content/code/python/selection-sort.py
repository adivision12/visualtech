# names: min=smallest
def selection_sort(values):
    for i in range(len(values) - 1):
        smallest = i  # @3
        for j in range(i + 1, len(values)):
            if values[j] < values[smallest]:  # @5
                smallest = j  # @5
        values[i], values[smallest] = values[smallest], values[i]  # @7
    return values  # @9
