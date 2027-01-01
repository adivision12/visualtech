def product_except_self(values):
    result = [1] * len(values)  # @2
    before = 1
    for i in range(len(values)):
        result[i] = before  # @5
        before *= values[i]
    after = 1
    for i in range(len(values) - 1, -1, -1):
        result[i] *= after  # @10
        after *= values[i]
    return result  # @13
