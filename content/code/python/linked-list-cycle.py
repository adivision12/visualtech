def has_cycle(head):
    slow = head
    fast = head  # @3
    while fast is not None and fast.next is not None:
        slow = slow.next
        fast = fast.next.next  # @6
        if slow is fast:  # @7
            return True  # @7
    return False  # @9
