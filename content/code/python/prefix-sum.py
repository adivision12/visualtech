# names: from=start to=end
def range_sum(values, start, end):
    prefix = [0]  # @2
    for i in range(len(values)):
        prefix.append(prefix[i] + values[i])  # @4
    return prefix[end + 1] - prefix[start]  # @6
