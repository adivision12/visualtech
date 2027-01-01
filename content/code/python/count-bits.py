def count_bits(n):
    count = 0  # @2
    while n != 0:
        n = n & (n - 1)  # @4
        count += 1  # @5
    return count  # @7
