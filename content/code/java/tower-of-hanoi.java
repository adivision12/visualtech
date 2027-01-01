List<String> hanoi(int n, String from, String to, String spare) {
  List<String> moves = new ArrayList<>();
  hanoi(n, from, to, spare, moves);
  return moves;
}

void hanoi(int n, String from, String to, String spare, List<String> moves) {  // @1
  if (n == 0) return;
  hanoi(n - 1, from, spare, to, moves);
  moves.add(from + to);  // @4
  hanoi(n - 1, spare, to, from, moves);
}
