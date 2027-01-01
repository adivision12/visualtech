function permutations(values) {
  const result = [];
  const chosen = [];
  function explore() {
    if (chosen.length === values.length) {
      result.push([...chosen]);
      return;
    }
    for (const value of values) {
      if (chosen.includes(value)) continue;
      chosen.push(value);
      explore();
      chosen.pop();
    }
  }
  explore();
  return result;
}
