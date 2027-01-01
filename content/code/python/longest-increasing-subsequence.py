def longest_increasing(numbers):
    length = []
    for i in range(len(numbers)):
        length.append(1)  # @4
        for j in range(i):
            if numbers[j] >= numbers[i]:
                continue
            length[i] = max(length[i], length[j] + 1)  # @7
    return max(length)  # @10
