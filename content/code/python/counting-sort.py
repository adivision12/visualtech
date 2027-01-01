# names: min=smallest max=largest
def counting_sort(values):
    smallest = min(values)
    largest = max(values)
    counts = [0] * (largest - smallest + 1)  # @4
    for value in values:
        counts[value - smallest] += 1  # @6
    result = []
    for c in range(len(counts)):
        for _ in range(counts[c]):  # @10
            result.append(c + smallest)  # @11
    values[:] = result  # @14
    return values  # @15
