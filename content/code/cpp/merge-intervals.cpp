vector<vector<int>> mergeIntervals(vector<vector<int>> intervals) {
  sort(intervals.begin(), intervals.end());  // @2
  vector<vector<int>> merged = {intervals[0]};  // @3
  int size = intervals.size();
  for (int i = 1; i < size; i++) {
    int start = intervals[i][0];
    int end = intervals[i][1];
    vector<int>& last = merged.back();
    if (start <= last[1]) last[1] = max(last[1], end);  // @6
    else merged.push_back({start, end});  // @7
  }
  return merged;  // @9
}
