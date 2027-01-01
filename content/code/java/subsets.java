List<List<Integer>> subsets(int[] values) {
  List<List<Integer>> result = new ArrayList<>();
  explore(values, 0, new ArrayList<>(), result);
  return result;
}

void explore(int[] values, int i, List<Integer> chosen, List<List<Integer>> result) {
  if (i == values.length) {
    result.add(new ArrayList<>(chosen));  // @6
    return;
  }
  chosen.add(values[i]);  // @9
  explore(values, i + 1, chosen, result);
  chosen.remove(chosen.size() - 1);  // @11
  explore(values, i + 1, chosen, result);
}
