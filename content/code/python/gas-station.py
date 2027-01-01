def start_station(gains):
    start = 0
    tank = 0
    total = 0
    for i in range(len(gains)):
        tank += gains[i]  # @6
        total += gains[i]
        if tank < 0:
            start = i + 1  # @9
            tank = 0
    return start if total >= 0 else -1  # @13
