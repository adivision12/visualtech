class Stack:
    def __init__(self):
        self.items = []  # @2

    def push(self, value):
        self.items.append(value)  # @5

    def pop(self):
        return self.items.pop()  # @9

    def peek(self):
        return self.items[-1]  # @13
