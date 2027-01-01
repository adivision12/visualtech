# names: sum=total
def rabin_karp(text, pattern):
    size = len(pattern)
    if size > len(text):  # @3
        return -1  # @3
    wanted = 0
    total = 0
    for i in range(size):
        wanted += code(pattern[i])  # @8
        total += code(text[i])
    for start in range(len(text) - size + 1):  # @11
        if total == wanted and text[start:start + size] == pattern:  # @12
            return start  # @12
        if start + size < len(text):  # @13
            total += code(text[start + size]) - code(text[start])  # @13
    return -1


def code(letter):
    return ord(letter) - 96
