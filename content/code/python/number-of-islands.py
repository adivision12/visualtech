def count_islands(grid):
    islands = 0  # @2

    def sink(row, column):
        if row < 0 or row >= len(grid) or column < 0 or column >= len(grid[row]):
            return
        if grid[row][column] != "1":
            return
        grid[row][column] = "0"  # @5
        sink(row + 1, column)
        sink(row - 1, column)
        sink(row, column + 1)
        sink(row, column - 1)

    for row in range(len(grid)):
        for column in range(len(grid[row])):
            if grid[row][column] != "1":
                continue
            islands += 1  # @14
            sink(row, column)
    return islands  # @18
