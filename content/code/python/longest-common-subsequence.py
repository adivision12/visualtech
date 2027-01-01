def longest_common(a, b):
    best = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]  # @2
    for r in range(1, len(a) + 1):
        for c in range(1, len(b) + 1):
            if a[r - 1] == b[c - 1]:  # @6
                best[r][c] = best[r - 1][c - 1] + 1  # @6
            else:  # @7
                best[r][c] = max(best[r - 1][c], best[r][c - 1])  # @7
    common = ""
    r, c = len(a), len(b)
    while r > 0 and c > 0:
        if a[r - 1] == b[c - 1]:
            common = a[r - 1] + common  # @14
            r -= 1
            c -= 1
        elif best[r - 1][c] >= best[r][c - 1]:
            r -= 1
        else:
            c -= 1
    return common  # @20
