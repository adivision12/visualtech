def rotate(values, k):
    k = k % len(values)  # @2
    reverse(values, 0, len(values) - 1)  # @3
    reverse(values, 0, k - 1)  # @4
    reverse(values, k, len(values) - 1)  # @5
    return values  # @6


def reverse(values, left, right):
    while left < right:
        values[left], values[right] = values[right], values[left]
        left += 1
        right -= 1
