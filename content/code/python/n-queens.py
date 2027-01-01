def place_queens(size):
    columns = []

    def is_safe(row, column):
        for r, c in enumerate(columns):
            if c == column or abs(c - column) == row - r:
                return False
        return True

    def solve(row):
        if row == size:
            return True
        for column in range(size):
            if not is_safe(row, column):
                continue
            columns.append(column)  # @10
            if solve(row + 1):
                return True
            columns.pop()  # @12
        return False  # @14

    return columns if solve(0) else []  # @16
