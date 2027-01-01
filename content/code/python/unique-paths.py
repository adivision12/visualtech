def unique_paths(rows, columns):
    ways = [[1] * columns for _ in range(rows)]  # @2
    for r in range(1, rows):
        for c in range(1, columns):
            ways[r][c] = ways[r - 1][c] + ways[r][c - 1]  # @5
    return ways[rows - 1][columns - 1]  # @8
