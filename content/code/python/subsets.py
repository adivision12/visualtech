def subsets(values):
    result = []
    chosen = []

    def explore(i):
        if i == len(values):
            result.append(chosen[:])  # @6
            return
        chosen.append(values[i])  # @9
        explore(i + 1)
        chosen.pop()  # @11
        explore(i + 1)

    explore(0)
    return result
