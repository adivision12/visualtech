def merge_intervals(intervals):
    intervals.sort(key=lambda interval: interval[0])  # @2
    merged = [intervals[0]]  # @3
    for start, end in intervals[1:]:
        last = merged[-1]
        if start <= last[1]:  # @6
            last[1] = max(last[1], end)  # @6
        else:  # @7
            merged.append([start, end])  # @7
    return merged  # @9
