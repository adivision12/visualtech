function shortestPaths(graph, start) {
  const distance = graph.map(() => Infinity);
  const finished = new Set();
  distance[start] = 0;
  while (true) {
    let node = -1;
    for (let i = 0; i < graph.length; i++) {
      if (finished.has(i) || distance[i] === Infinity) continue;
      if (node === -1 || distance[i] < distance[node]) node = i;
    }
    if (node === -1) return distance;
    finished.add(node);
    for (const [next, weight] of graph[node]) {
      const through = distance[node] + weight;
      if (through < distance[next]) distance[next] = through;
    }
  }
}
