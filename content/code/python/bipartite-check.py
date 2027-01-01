# names: next=neighbour
from collections import deque


def can_split(graph):
    team = [None] * len(graph)
    for start in range(len(graph)):
        if team[start] is not None:
            continue
        team[start] = 0  # @5
        queue = deque([start])
        while queue:
            node = queue.popleft()
            for neighbour in graph[node]:
                if team[neighbour] == team[node]:  # @10
                    return False  # @10
                if team[neighbour] is not None:  # @11
                    continue  # @11
                team[neighbour] = 1 - team[node]  # @12
                queue.append(neighbour)
    return True  # @17
