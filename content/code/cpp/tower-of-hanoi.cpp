void hanoi(int n, string from, string to, string spare, vector<string>& moves) {  // @1
  if (n == 0) return;
  hanoi(n - 1, from, spare, to, moves);
  moves.push_back(from + to);  // @4
  hanoi(n - 1, spare, to, from, moves);
}

vector<string> hanoi(int n, string from, string to, string spare) {
  vector<string> moves;
  hanoi(n, from, to, spare, moves);
  return moves;
}
