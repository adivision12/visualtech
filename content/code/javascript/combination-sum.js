function combinationSum(values, target) {
  const result = [];
  const chosen = [];
  function explore(start, left) {
    if (left === 0) {
      result.push([...chosen]);
      return;
    }
    for (let i = start; i < values.length; i++) {
      if (values[i] > left) break;
      chosen.push(values[i]);
      explore(i, left - values[i]);
      chosen.pop();
    }
  }
  explore(0, target);
  return result;
}
