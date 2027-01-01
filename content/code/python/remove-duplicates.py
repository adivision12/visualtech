def remove_duplicates(values):
    write = 1  # @2
    for read in range(1, len(values)):
        if values[read] != values[read - 1]:  # @4
            values[write] = values[read]  # @5
            write += 1
    return values[:write]  # @9
