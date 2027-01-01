from collections import deque


def window_maximums(values, size):
    queue = deque()
    result = []
    for i in range(len(values)):
        if queue and queue[0] <= i - size:
            queue.popleft()
        while queue and values[queue[-1]] <= values[i]:
            queue.pop()
        queue.append(i)  # @7
        if i >= size - 1:  # @8
            result.append(values[queue[0]])  # @8
    return result  # @10
