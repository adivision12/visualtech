def square_root(n):
    low = 0
    high = n
    answer = 0
    while low <= high:
        mid = (low + high) // 2
        if mid * mid <= n:
            answer = mid  # @8
            low = mid + 1
        else:
            high = mid - 1  # @11
    return answer  # @14
