def most_activities(intervals):
    intervals.sort(key=lambda interval: interval[1])  # @2
    chosen = []
    free = float("-inf")
    for start, end in intervals:
        if start >= free:  # @6
            chosen.append([start, end])  # @7
            free = end
    return chosen  # @11
