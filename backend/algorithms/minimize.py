from collections import deque

from .analysis import find_unreachable
from .automaton import build_delta


def _validate_dfa(automaton):
    """Kiểm tra cấu trúc DFA và các tham chiếu trạng thái/ký hiệu."""
    if not isinstance(automaton, dict):
        raise ValueError("Automaton phải là dict")

    required = {"states", "alphabet", "start", "accepts", "transitions"}
    missing = required - automaton.keys()
    if missing:
        raise ValueError(f"Automaton thiếu khóa: {', '.join(sorted(missing))}")

    for key in ("states", "alphabet", "accepts", "transitions"):
        if not isinstance(automaton[key], list):
            raise ValueError(f"Automaton[{key!r}] phải là list")

    states = automaton["states"]
    alphabet = automaton["alphabet"]
    accepts = automaton["accepts"]
    transitions = automaton["transitions"]

    if not states:
        raise ValueError("Automaton phải có ít nhất một trạng thái")
    if any(not isinstance(q, str) for q in states):
        raise ValueError("Tên trạng thái phải là chuỗi")
    if len(set(states)) != len(states):
        raise ValueError("Tên trạng thái không được trùng")
    if any(not isinstance(symbol, str) or symbol in ("", "ε") for symbol in alphabet):
        raise ValueError("Bảng chữ cái phải gồm các chuỗi không rỗng và không chứa ε")
    if len(set(alphabet)) != len(alphabet):
        raise ValueError("Ký hiệu trong bảng chữ cái không được trùng")

    state_set = set(states)
    alphabet_set = set(alphabet)
    start = automaton["start"]
    if not isinstance(start, str) or start not in state_set:
        raise ValueError("Trạng thái bắt đầu không thuộc tập trạng thái")
    if any(not isinstance(q, str) or q not in state_set for q in accepts):
        raise ValueError("Trạng thái kết thúc không thuộc tập trạng thái")

    for transition in transitions:
        if not isinstance(transition, dict) or not {"from", "symbol", "to"} <= transition.keys():
            raise ValueError("Mỗi chuyển tiếp phải có khóa from, symbol và to")
        source, symbol, target = (
            transition["from"],
            transition["symbol"],
            transition["to"],
        )
        if not all(isinstance(value, str) for value in (source, symbol, target)):
            raise ValueError("Nguồn, ký hiệu và đích của chuyển tiếp phải là chuỗi")
        if source not in state_set or target not in state_set:
            raise ValueError("Nguồn và đích của chuyển tiếp phải thuộc tập trạng thái")
        if symbol == "":
            raise ValueError("Automaton có cạnh ε, không phải DFA")
        if symbol not in alphabet_set:
            raise ValueError("Ký hiệu chuyển tiếp không thuộc bảng chữ cái")


def _det_delta(automaton):
    """Kiểm tra DFA đầy đủ rồi trả bảng chuyển {(q, a): đích}, mỗi ô là một trạng thái."""
    _validate_dfa(automaton)
    delta = build_delta(automaton)  # bảng gốc, dạng {(q, a): tập đích}
    det = {}
    for q in automaton["states"]:
        for a in automaton["alphabet"]:
            targets = delta.get((q, a), set())
            if len(targets) != 1:
                raise ValueError(
                    f"Không phải DFA đầy đủ: ô ({q}, {a}) có {len(targets)} đích (cần đúng 1)"
                )
            det[(q, a)] = next(iter(targets))
    return det


def _remove_unreachable(automaton):
    bo = set(find_unreachable(automaton))
    reduced = {
        "states": [q for q in automaton["states"] if q not in bo],
        "alphabet": automaton["alphabet"],
        "start": automaton["start"],
        "accepts": [q for q in automaton["accepts"] if q not in bo],
        "transitions": [t for t in automaton["transitions"] if t["from"] not in bo],
    }
    return reduced, sorted(bo)


def _partitions(states, alphabet, det, accepts):
    """Tách phân hoạch (Moore). Trả danh sách Π0, Π1, ...; phần tử cuối là phân hoạch ổn định."""
    F = set(accepts)
    P = [g for g in (sorted(q for q in states if q in F),
                     sorted(q for q in states if q not in F)) if g]
    history = [P]
    while True:
        cls = {q: i for i, g in enumerate(P) for q in g}  # dựng một lần cho cả vòng
        new = []
        for g in P:
            buckets = {}
            for q in g:
                sig = tuple(cls[det[(q, a)]] for a in alphabet)  # chữ ký: nhóm của đích
                buckets.setdefault(sig, []).append(q)
            new.extend(sorted(v) for v in buckets.values())
        if len(new) == len(P):  # không tách thêm được -> ổn định
            return history
        P = new
        history.append(P)


def _build(P, automaton, det):
    labels = [",".join(g) for g in P]
    if len(set(labels)) != len(labels):  # nhãn ghép bị trùng (tên gốc chứa dấu phẩy)
        labels = [f"Q{i}" for i in range(len(P))]  # chỉ số đảm bảo duy nhất
    name = {}
    for label, g in zip(labels, P):
        for q in g:
            name[q] = label
    transitions = set()
    for g in P:
        rep = g[0]  # các thành viên cùng nhóm có cùng đích, lấy đại diện
        for a in automaton["alphabet"]:
            transitions.add((name[rep], a, name[det[(rep, a)]]))
    return {
        "states": labels,
        "alphabet": automaton["alphabet"],
        "start": name[automaton["start"]],
        "accepts": sorted({name[q] for q in automaton["accepts"]}),
        "transitions": [{"from": f, "symbol": a, "to": t} for f, a, t in sorted(transitions)],
    }


def are_equivalent(a, b):
    """Hai DFA có nhận cùng ngôn ngữ không. Duyệt BFS trên cặp trạng thái (p, q)."""
    da, db = _det_delta(a), _det_delta(b)
    if sorted(a["alphabet"]) != sorted(b["alphabet"]):
        raise ValueError("Hai automaton khác bảng chữ cái")
    return _are_equivalent_with_delta(a, b, da, db)


def _are_equivalent_with_delta(a, b, da, db):
    Fa, Fb = set(a["accepts"]), set(b["accepts"])

    start = (a["start"], b["start"])
    if (start[0] in Fa) != (start[1] in Fb):  # kiểm tra ngay trạng thái bắt đầu
        return False
    seen = {start}
    queue = deque([start])
    while queue:
        p, q = queue.popleft()
        for s in a["alphabet"]:
            nxt = (da[(p, s)], db[(q, s)])
            if nxt in seen:
                continue
            if (nxt[0] in Fa) != (nxt[1] in Fb):  # phát hiện ngay khi tạo cặp, dừng sớm
                return False
            seen.add(nxt)
            queue.append(nxt)
    return True


def minimize(automaton):
    det = _det_delta(automaton)
    reduced, removed = _remove_unreachable(automaton)
    partitions = _partitions(reduced["states"], reduced["alphabet"], det, reduced["accepts"])
    minimized = _build(partitions[-1], reduced, det)
    minimized_det = _det_delta(minimized)
    return {
        "minimized": minimized,
        "partitions": partitions,
        "removed_unreachable": removed,
        "before": len(automaton["states"]),
        "after": len(minimized["states"]),
        "equivalent": _are_equivalent_with_delta(reduced, minimized, det, minimized_det),
    }