function mostActivities(intervals) {
  intervals.sort((a, b) => a[1] - b[1]);
  const chosen = [];
  let free = -Infinity;
  for (const [start, end] of intervals) {
    if (start >= free) {
      chosen.push([start, end]);
      free = end;
    }
  }
  return chosen;
}
