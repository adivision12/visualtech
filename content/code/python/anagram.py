def is_anagram(a, b):
    if len(a) != len(b):  # @2
        return False  # @2
    counts = {}
    for letter in a:
        counts[letter] = counts.get(letter, 0) + 1  # @5
    for letter in b:
        if counts.get(letter, 0) == 0:  # @8
            return False  # @8
        counts[letter] -= 1  # @9
    return True  # @11
