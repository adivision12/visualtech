function canSplit(graph) {
  const team = graph.map(() => null);
  for (let start = 0; start < graph.length; start++) {
    if (team[start] !== null) continue;
    team[start] = 0;
    const queue = [start];
    while (queue.length > 0) {
      const node = queue.shift();
      for (const next of graph[node]) {
        if (team[next] === team[node]) return false;
        if (team[next] !== null) continue;
        team[next] = 1 - team[node];
        queue.push(next);
      }
    }
  }
  return true;
}
