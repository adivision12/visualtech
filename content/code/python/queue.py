from collections import deque


class Queue:
    def __init__(self):
        self.items = deque()  # @2

    def enqueue(self, value):
        self.items.append(value)  # @5

    def dequeue(self):
        return self.items.popleft()  # @9

    def peek(self):
        return self.items[0]  # @13
