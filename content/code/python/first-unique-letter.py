def first_unique(word):
    counts = {}
    for letter in word:
        counts[letter] = counts.get(letter, 0) + 1  # @4
    for i in range(len(word)):
        if counts[word[i]] == 1:  # @7
            return i  # @7
    return -1  # @9
