List<List<Integer>> combinationSum(int[] values, int target) {
  List<List<Integer>> result = new ArrayList<>();
  explore(values, 0, target, new ArrayList<>(), result);
  return result;  // @17
}

void explore(
    int[] values, int start, int left, List<Integer> chosen, List<List<Integer>> result) {
  if (left == 0) {
    result.add(new ArrayList<>(chosen));  // @6
    return;
  }
  for (int i = start; i < values.length; i++) {
    if (values[i] > left) break;  // @10
    chosen.add(values[i]);  // @11
    explore(values, i, left - values[i], chosen, result);
    chosen.remove(chosen.size() - 1);
  }
}
