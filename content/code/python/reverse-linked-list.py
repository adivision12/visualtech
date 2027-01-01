def reverse_list(head):
    previous = None
    current = head  # @3
    while current is not None:
        following = current.next
        current.next = previous  # @6
        previous = current
        current = following
    return previous  # @10
