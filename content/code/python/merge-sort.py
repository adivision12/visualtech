def merge_sort(values, start=0, end=None):
    if end is None:
        end = len(values) - 1
    if start >= end:
        return values
    mid = (start + end) // 2  # @3
    merge_sort(values, start, mid)
    merge_sort(values, mid + 1, end)
    merge(values, start, mid, end)
    return values  # @7


def merge(values, start, mid, end):
    merged = []
    i = start
    j = mid + 1
    while i <= mid and j <= end:
        if values[i] <= values[j]:  # @15
            merged.append(values[i])  # @15
            i += 1  # @15
        else:  # @16
            merged.append(values[j])  # @16
            j += 1  # @16
    merged.extend(values[i:mid + 1])  # @18
    merged.extend(values[j:end + 1])  # @19
    values[start:end + 1] = merged  # @20
