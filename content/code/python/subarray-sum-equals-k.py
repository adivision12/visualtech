# names: sum=total
def count_subarrays(values, k):
    seen = {0: 1}  # @2
    total = 0
    count = 0
    for value in values:
        total += value
        count += seen.get(total - k, 0)  # @7
        seen[total] = seen.get(total, 0) + 1
    return count  # @10
