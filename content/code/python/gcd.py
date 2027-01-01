def gcd(a, b):  # @1
    while b != 0:
        rest = a % b  # @3
        a = b
        b = rest  # @5
    return a  # @7
