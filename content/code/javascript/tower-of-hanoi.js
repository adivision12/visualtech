function hanoi(n, from, to, spare, moves = []) {
  if (n === 0) return moves;
  hanoi(n - 1, from, spare, to, moves);
  moves.push(from + to);
  hanoi(n - 1, spare, to, from, moves);
  return moves;
}
