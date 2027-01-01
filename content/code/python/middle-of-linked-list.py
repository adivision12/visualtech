def middle(head):
    slow = head
    fast = head  # @3
    while fast is not None and fast.next is not None:
        slow = slow.next
        fast = fast.next.next  # @6
    return slow.value  # @8
