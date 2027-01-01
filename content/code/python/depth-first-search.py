def dfs(graph, start):
    seen = set()
    order = []

    def visit(node):
        seen.add(node)
        order.append(node)  # @6
        for neighbour in graph[node]:
            if neighbour not in seen:  # @8
                visit(neighbour)  # @8

    visit(start)
    return order  # @12
