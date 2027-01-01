bool endsFirst(const vector<int>& a, const vector<int>& b) {
  return a[1] < b[1];
}

vector<vector<int>> mostActivities(vector<vector<int>> intervals) {
  // stable_sort keeps the order of activities that end together
  stable_sort(intervals.begin(), intervals.end(), endsFirst);  // @2
  vector<vector<int>> chosen;
  int free = INT_MIN;
  for (const vector<int>& interval : intervals) {
    int start = interval[0];
    int end = interval[1];
    if (start >= free) {  // @6
      chosen.push_back({start, end});  // @7
      free = end;
    }
  }
  return chosen;  // @11
}
