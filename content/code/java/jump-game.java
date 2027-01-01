boolean canReachEnd(int[] jumps) {
  int reach = 0;
  for (int i = 0; i < jumps.length; i++) {
    if (i > reach) return false;  // @4
    reach = Math.max(reach, i + jumps[i]);  // @5
  }
  return true;  // @7
}
