int[][] mergeIntervals(int[][] intervals) {
  Arrays.sort(intervals, (a, b) -> Integer.compare(a[0], b[0]));  // @2
  List<int[]> merged = new ArrayList<>();  // @3
  merged.add(intervals[0]);  // @3
  for (int i = 1; i < intervals.length; i++) {
    int start = intervals[i][0];
    int end = intervals[i][1];
    int[] last = merged.get(merged.size() - 1);
    if (start <= last[1]) last[1] = Math.max(last[1], end);  // @6
    else merged.add(new int[] {start, end});  // @7
  }
  return merged.toArray(new int[0][]);  // @9
}
