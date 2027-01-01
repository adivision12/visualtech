# A ListNode has a value and the next node.
def merge_lists(a, b):
    start = ListNode(0)
    tail = start  # @3
    while a is not None and b is not None:
        if a.value <= b.value:
            tail.next = a  # @6
            a = a.next
        else:
            tail.next = b  # @9
            b = b.next
        tail = tail.next
    tail.next = a if a is not None else b  # @14
    return start.next
