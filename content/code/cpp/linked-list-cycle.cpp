// A ListNode has a value and the next node.
bool hasCycle(ListNode* head) {
  ListNode* slow = head;
  ListNode* fast = head;  // @3
  while (fast != nullptr && fast->next != nullptr) {
    slow = slow->next;
    fast = fast->next->next;  // @6
    if (slow == fast) return true;  // @7
  }
  return false;  // @9
}
