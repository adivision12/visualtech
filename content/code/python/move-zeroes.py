def move_zeroes(values):
    write = 0
    for read in range(len(values)):
        if values[read] != 0:  # @4
            values[write], values[read] = values[read], values[write]  # @5
            write += 1
    return values  # @9
