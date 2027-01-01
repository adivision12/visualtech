function sortTasks(graph) {
  const waiting = graph.map(() => 0);
  for (const nexts of graph) {
    for (const next of nexts) waiting[next]++;
  }
  const ready = [];
  for (let node = 0; node < graph.length; node++) {
    if (waiting[node] === 0) ready.push(node);
  }
  const order = [];
  while (ready.length > 0) {
    const task = ready.shift();
    order.push(task);
    for (const next of graph[task]) {
      waiting[next]--;
      if (waiting[next] === 0) ready.push(next);
    }
  }
  return order.length === graph.length ? order : null;
}
