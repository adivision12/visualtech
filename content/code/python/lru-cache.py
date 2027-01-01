class LruCache:
    def __init__(self, capacity):
        self.capacity = capacity
        self.items = {}  # a dict remembers the order of adding

    def use(self, key):
        hit = key in self.items
        if hit:  # @10
            del self.items[key]  # @10
        elif len(self.items) == self.capacity:
            oldest = next(iter(self.items))
            del self.items[oldest]  # @13
        self.items[key] = True  # @15
        return hit
