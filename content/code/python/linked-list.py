def insert(self, index, value):
    node = ListNode(value)  # @2
    if index == 0:
        node.next = self.head  # @4
        self.head = node  # @5
        return
    current = self.head  # @8
    for i in range(index - 1):
        current = current.next  # @10
    node.next = current.next  # @12
    current.next = node  # @13

def delete(self, index):
    if index == 0:  # @17
        self.head = self.head.next  # @18
        return
    current = self.head  # @21
    for i in range(index - 1):
        current = current.next  # @23
    current.next = current.next.next  # @25
