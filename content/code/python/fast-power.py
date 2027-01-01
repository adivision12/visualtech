def power(base, exponent):
    result = 1  # @2
    while exponent > 0:
        if exponent % 2 == 1:  # @4
            result *= base  # @4
        base *= base
        exponent //= 2  # @6
    return result  # @8
