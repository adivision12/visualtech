# names: sum=total
class HashTable:
    def __init__(self):
        self.buckets = [[] for _ in range(5)]  # @2

    def hash(self, key):
        total = 0
        for letter in key:
            total += ord(letter)
        return total % 5  # @7

    def add(self, key):
        bucket = self.buckets[self.hash(key)]
        if key not in bucket:  # @12
            bucket.append(key)  # @12

    def has(self, key):
        return key in self.buckets[self.hash(key)]  # @16
