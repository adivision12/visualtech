int[][] mostActivities(int[][] intervals) {
  Arrays.sort(intervals, (a, b) -> Integer.compare(a[1], b[1]));  // @2
  List<int[]> chosen = new ArrayList<>();
  int free = Integer.MIN_VALUE;
  for (int[] interval : intervals) {
    int start = interval[0];
    int end = interval[1];
    if (start >= free) {  // @6
      chosen.add(new int[] {start, end});  // @7
      free = end;
    }
  }
  return chosen.toArray(new int[0][]);  // @11
}
