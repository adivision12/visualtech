# names: next=neighbour
def shortest_paths(graph, start):
    distance = [float("inf")] * len(graph)
    finished = set()
    distance[start] = 0  # @4
    while True:
        node = -1
        for i in range(len(graph)):
            if i in finished or distance[i] == float("inf"):
                continue
            if node == -1 or distance[i] < distance[node]:
                node = i
        if node == -1:  # @11
            return distance  # @11
        finished.add(node)  # @12
        for neighbour, weight in graph[node]:
            through = distance[node] + weight  # @14
            if through < distance[neighbour]:  # @15
                distance[neighbour] = through  # @15
