from .automaton import build_delta
from .nfa_core import epsilon_closure, move


def nfa_to_dfa(automaton):
    delta = build_delta(automaton)
    S = automaton["alphabet"]
    F = set(automaton["accepts"])

    # bảng ε-closure của từng trạng thái (giao diện hiện bảng này)
    closures = {q: sorted(epsilon_closure(delta, {q})) for q in automaton["states"]}

    # frozenset: set thường không làm khóa dict được
    A = frozenset(epsilon_closure(delta, {automaton["start"]}))
    ten = {A: "A"}  # nhóm -> tên
    ds = [A]        # danh sách nhóm, theo thứ tự tìm ra
    transitions = []
    steps = []
    i = 0
    while i < len(ds):  # còn nhóm chưa xét
        T = ds[i]
        i += 1
        for a in S:
            m = move(delta, T, a)  # hỏi từng thành viên rồi gộp
            U = frozenset(epsilon_closure(delta, m))
            if U not in ten:  # nhóm mới → đặt tên, thêm vào ds
                ten[U] = chr(ord("A") + len(ten))
                ds.append(U)
            transitions.append({"from": ten[T], "symbol": a, "to": ten[U]})
            steps.append({"from": ten[T], "symbol": a, "move": sorted(m),
                          "closure": sorted(U), "to": ten[U]})

    dfa = {"states": [ten[T] for T in ds], "alphabet": S, "start": "A",
           "accepts": [ten[T] for T in ds if T & F],  # nhóm có chứa trạng thái kết thúc
           "transitions": transitions}
    return {"closures": closures, "dfa": dfa,
            "subsets": {ten[T]: sorted(T) for T in ds}, "steps": steps}
