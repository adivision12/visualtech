function subsets(values) {
  const result = [];
  const chosen = [];
  function explore(i) {
    if (i === values.length) {
      result.push([...chosen]);
      return;
    }
    chosen.push(values[i]);
    explore(i + 1);
    chosen.pop();
    explore(i + 1);
  }
  explore(0);
  return result;
}
