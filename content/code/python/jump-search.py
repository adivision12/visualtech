from math import isqrt


def jump_search(values, target):
    jump = isqrt(len(values))  # @2
    start = 0
    while start + jump < len(values) and values[start + jump] <= target:
        start += jump  # @5
    for i in range(start, min(start + jump + 1, len(values))):
        if values[i] == target:  # @8
            return i  # @8
    return -1  # @10
