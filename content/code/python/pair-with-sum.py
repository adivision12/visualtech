# names: sum=total
def pair_with_sum(values, target):
    left = 0
    right = len(values) - 1
    while left < right:
        total = values[left] + values[right]
        if total == target:  # @6
            return [left, right]  # @6
        if total < target:  # @7
            left += 1  # @7
        else:  # @8
            right -= 1  # @8
    return []  # @10
