def is_palindrome(word):
    left = 0
    right = len(word) - 1
    while left < right:
        if word[left] != word[right]:  # @5
            return False  # @5
        left += 1
        right -= 1
    return True  # @9
