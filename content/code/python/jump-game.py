def can_reach_end(jumps):
    reach = 0
    for i in range(len(jumps)):
        if i > reach:  # @4
            return False  # @4
        reach = max(reach, i + jumps[i])  # @5
    return True  # @7
