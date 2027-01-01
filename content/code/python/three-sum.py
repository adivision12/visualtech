# names: sum=total
def three_sum(values):
    values.sort()  # @2
    triples = []
    for i in range(len(values) - 2):
        if i > 0 and values[i] == values[i - 1]:  # @5
            continue  # @5
        left = i + 1
        right = len(values) - 1
        while left < right:
            total = values[i] + values[left] + values[right]
            if total < 0:  # @10
                left += 1  # @10
            elif total > 0:  # @11
                right -= 1  # @11
            else:
                triples.append([values[i], values[left], values[right]])  # @13
                left += 1
                while left < right and values[left] == values[left - 1]:
                    left += 1
    return triples  # @19
