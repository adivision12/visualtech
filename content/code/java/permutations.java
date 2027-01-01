List<List<Integer>> permutations(int[] values) {
  List<List<Integer>> result = new ArrayList<>();
  explore(values, new ArrayList<>(), result);
  return result;
}

void explore(int[] values, List<Integer> chosen, List<List<Integer>> result) {
  if (chosen.size() == values.length) {
    result.add(new ArrayList<>(chosen));  // @6
    return;
  }
  for (int value : values) {
    if (chosen.contains(value)) continue;
    chosen.add(value);  // @11
    explore(values, chosen, result);
    chosen.remove(chosen.size() - 1);
  }
}
