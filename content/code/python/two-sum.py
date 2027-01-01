def two_sum(values, target):
    seen = {}
    for i in range(len(values)):
        need = target - values[i]
        if need in seen:  # @5
            return [seen[need], i]  # @5
        seen[values[i]] = i  # @6
    return []  # @8
