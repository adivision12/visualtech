int majority(const vector<int>& values) {
  int candidate = values[0];
  int votes = 0;
  for (int value : values) {
    if (votes == 0) candidate = value;  // @5
    if (value == candidate) votes++;  // @6
    else votes--;  // @7
  }
  return candidate;  // @9
}
