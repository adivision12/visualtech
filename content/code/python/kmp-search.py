def kmp_search(text, pattern):
    jump = build_jumps(pattern)  # @2
    matched = 0
    for i in range(len(text)):
        while matched > 0 and text[i] != pattern[matched]:  # @5
            matched = jump[matched - 1]  # @5
        if text[i] == pattern[matched]:  # @6
            matched += 1  # @6
        if matched == len(pattern):  # @7
            return i - matched + 1  # @7
    return -1  # @9


def build_jumps(pattern):
    jump = [0]
    length = 0
    for i in range(1, len(pattern)):
        while length > 0 and pattern[i] != pattern[length]:
            length = jump[length - 1]
        if pattern[i] == pattern[length]:
            length += 1
        jump.append(length)
    return jump
