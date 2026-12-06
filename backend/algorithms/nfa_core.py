def epsilon_closure(delta, T):
    S = set(T)
    stack = list(T)
    while stack:
        q = stack.pop()
        for p in delta.get((q, ""), ()):
            if p not in S:  # chặn lặp vô hạn khi có ε-chu trình
                S.add(p)
                stack.append(p)
    return S


def move(delta, S, a):
    kq = set()
    for q in S:
        kq |= delta.get((q, a), set())
    return kq
