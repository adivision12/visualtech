def majority(values):
    candidate = values[0]
    votes = 0
    for value in values:
        if votes == 0:  # @5
            candidate = value  # @5
        if value == candidate:  # @6
            votes += 1  # @6
        else:  # @7
            votes -= 1  # @7
    return candidate  # @9
