def hanoi(n, start, goal, spare, moves=None):  # @1
    if moves is None:
        moves = []
    if n == 0:
        return moves
    hanoi(n - 1, start, spare, goal, moves)
    moves.append(start + goal)  # @4
    hanoi(n - 1, spare, goal, start, moves)
    return moves
