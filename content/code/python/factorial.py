def factorial(n):
    if n <= 1:  # @2
        return 1  # @2
    return n * factorial(n - 1)  # @3
