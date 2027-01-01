def permutations(values):
    result = []
    chosen = []

    def explore():
        if len(chosen) == len(values):
            result.append(chosen[:])  # @6
            return
        for value in values:
            if value in chosen:
                continue
            chosen.append(value)  # @11
            explore()
            chosen.pop()

    explore()
    return result
