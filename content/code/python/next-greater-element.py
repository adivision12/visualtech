def next_greater(values):
    result = [-1] * len(values)
    waiting = []
    for i in range(len(values)):
        while waiting and values[waiting[-1]] < values[i]:
            result[waiting.pop()] = values[i]  # @6
        waiting.append(i)  # @8
    return result  # @10
