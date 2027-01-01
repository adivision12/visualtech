def most_water(heights):
    left = 0
    right = len(heights) - 1
    best = 0
    while left < right:
        height = min(heights[left], heights[right])
        best = max(best, height * (right - left))  # @7
        if heights[left] < heights[right]:
            left += 1
        else:
            right -= 1
    return best  # @11
