def longest_unique(word):
    last_seen = {}
    start = 0
    best = 0
    for end in range(len(word)):
        letter = word[end]
        if last_seen.get(letter, -1) >= start:  # @7
            start = last_seen[letter] + 1  # @7
        last_seen[letter] = end
        best = max(best, end - start + 1)  # @9
    return best  # @11
