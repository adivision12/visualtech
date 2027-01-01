function startStation(gains) {
  let start = 0;
  let tank = 0;
  let total = 0;
  for (let i = 0; i < gains.length; i++) {
    tank += gains[i];
    total += gains[i];
    if (tank < 0) {
      start = i + 1;
      tank = 0;
    }
  }
  return total >= 0 ? start : -1;
}
