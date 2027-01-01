def single_number(values):
    result = 0  # @2
    for value in values:
        result = result ^ value  # @4
    return result  # @6
