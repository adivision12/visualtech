# names: max=largest
def radix_sort(values):
    largest = max(values)
    place = 1
    while place <= largest:
        buckets = [[] for _ in range(10)]  # @4
        for value in values:
            digit = value // place % 10
            buckets[digit].append(value)  # @7
        k = 0
        for bucket in buckets:
            for value in bucket:  # @11
                values[k] = value  # @11
                k += 1  # @11
        place *= 10
    return values  # @14
