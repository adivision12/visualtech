def min_path_sum(grid):
    for r in range(len(grid)):
        for c in range(len(grid[r])):
            if r == 0 and c == 0:  # @4
                continue  # @4
            above = grid[r - 1][c] if r > 0 else float("inf")
            left = grid[r][c - 1] if c > 0 else float("inf")
            grid[r][c] += min(above, left)  # @7
    return grid[-1][-1]  # @10
