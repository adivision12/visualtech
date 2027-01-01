# names: max=largest
def find_maximum(values):
    largest = values[0]  # @2
    for i in range(1, len(values)):
        if values[i] > largest:  # @4
            largest = values[i]  # @4
    return largest  # @6
