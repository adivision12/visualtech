def edit_distance(old, new):
    changes = [[r + c for c in range(len(new) + 1)] for r in range(len(old) + 1)]  # @2
    for r in range(1, len(old) + 1):
        for c in range(1, len(new) + 1):
            swap = changes[r - 1][c - 1]
            remove = changes[r - 1][c]
            add = changes[r][c - 1]
            if old[r - 1] == new[c - 1]:  # @8
                changes[r][c] = swap  # @8
            else:  # @9
                changes[r][c] = 1 + min(swap, remove, add)  # @9
    return changes[len(old)][len(new)]  # @12
