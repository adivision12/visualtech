void insert(int index, int value) {
  ListNode* node = new ListNode(value);  // @2
  if (index == 0) {
    node->next = head;  // @4
    head = node;  // @5
    return;
  }
  ListNode* current = head;  // @8
  for (int i = 0; i < index - 1; i++) {
    current = current->next;  // @10
  }
  node->next = current->next;  // @12
  current->next = node;  // @13
}

void remove(int index) {
  ListNode* removed = head;
  if (index == 0) {  // @17
    head = head->next;  // @18
    delete removed;
    return;
  }
  ListNode* current = head;  // @21
  for (int i = 0; i < index - 1; i++) {
    current = current->next;  // @23
  }
  removed = current->next;
  current->next = removed->next;  // @25
  delete removed;
}
