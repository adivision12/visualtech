// A ListNode has a value and the next node.
ListNode reverseList(ListNode head) {
  ListNode previous = null;
  ListNode current = head;  // @3
  while (current != null) {
    ListNode next = current.next;
    current.next = previous;  // @6
    previous = current;
    current = next;
  }
  return previous;  // @10
}
