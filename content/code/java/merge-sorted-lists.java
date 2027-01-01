// A ListNode has a value and the next node.
ListNode mergeLists(ListNode a, ListNode b) {
  ListNode start = new ListNode(0);
  ListNode tail = start;  // @3
  while (a != null && b != null) {
    if (a.value <= b.value) {
      tail.next = a;  // @6
      a = a.next;
    } else {
      tail.next = b;  // @9
      b = b.next;
    }
    tail = tail.next;
  }
  tail.next = a != null ? a : b;  // @14
  return start.next;
}
