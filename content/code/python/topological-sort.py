from collections import deque


def sort_tasks(graph):
    waiting = [0] * len(graph)
    for neighbours in graph:
        for neighbour in neighbours:
            waiting[neighbour] += 1
    ready = deque()
    for node in range(len(graph)):
        if waiting[node] == 0:  # @8
            ready.append(node)  # @8
    order = []
    while ready:
        task = ready.popleft()
        order.append(task)  # @13
        for neighbour in graph[task]:
            waiting[neighbour] -= 1  # @15
            if waiting[neighbour] == 0:
                ready.append(neighbour)
    return order if len(order) == len(graph) else None  # @19
