// A ListNode has a value and the next node.
int middle(ListNode head) {
  ListNode slow = head;
  ListNode fast = head;  // @3
  while (fast != null && fast.next != null) {
    slow = slow.next;
    fast = fast.next.next;  // @6
  }
  return slow.value;  // @8
}
