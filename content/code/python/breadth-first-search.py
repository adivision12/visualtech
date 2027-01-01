from collections import deque


def bfs(graph, start):
    seen = {start}
    queue = deque([start])  # @3
    order = []
    while queue:
        node = queue.popleft()  # @6
        order.append(node)
        for neighbour in graph[node]:
            if neighbour in seen:  # @9
                continue  # @9
            seen.add(neighbour)
            queue.append(neighbour)  # @11
    return order  # @14
