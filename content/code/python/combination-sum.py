def combination_sum(values, target):
    result = []
    chosen = []

    def explore(start, left):
        if left == 0:
            result.append(chosen[:])  # @6
            return
        for i in range(start, len(values)):
            if values[i] > left:  # @10
                break  # @10
            chosen.append(values[i])  # @11
            explore(i, left - values[i])
            chosen.pop()

    explore(0, target)
    return result  # @17
