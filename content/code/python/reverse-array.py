def reverse(values):
    left = 0
    right = len(values) - 1  # @3
    while left < right:
        values[left], values[right] = values[right], values[left]  # @5
        left += 1
        right -= 1
    return values  # @9
