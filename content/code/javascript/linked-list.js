insert(index, value) {
  const node = { value, next: null };
  if (index === 0) {
    node.next = this.head;
    this.head = node;
    return;
  }
  let current = this.head;
  for (let i = 0; i < index - 1; i++) {
    current = current.next;
  }
  node.next = current.next;
  current.next = node;
}

delete(index) {
  if (index === 0) {
    this.head = this.head.next;
    return;
  }
  let current = this.head;
  for (let i = 0; i < index - 1; i++) {
    current = current.next;
  }
  current.next = current.next.next;
}
