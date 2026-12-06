from .automaton import build_delta


def validate(automaton):
    states = automaton["states"]
    Q = set(states)
    S = automaton["alphabet"]
    start = automaton["start"]
    errors = []

    # Việc 1: kiểm tra nhập đúng chưa
    if not states:
        errors.append("Chưa có trạng thái nào")
    if len(Q) != len(states):
        errors.append("Có trạng thái trùng tên")
    for a in S:
        if len(a) != 1 or a == "ε":
            errors.append(f"Ký hiệu '{a}' phải là 1 ký tự và không phải ε")
    if start not in Q:
        errors.append(f"Trạng thái bắt đầu {start} không thuộc Q")
    for f in automaton["accepts"]:
        if f not in Q:
            errors.append(f"Trạng thái kết thúc {f} không thuộc Q")
    for t in automaton["transitions"]:
        fr, to, sym = t["from"], t["to"], t["symbol"]
        if fr not in Q:
            errors.append(f"Cạnh {fr} → {to}: {fr} không thuộc Q")
        if to not in Q:
            errors.append(f"Cạnh {fr} → {to}: {to} không thuộc Q")
        if sym != "" and sym not in S:
            errors.append(f"Cạnh {fr} → {to}: ký hiệu {sym} không thuộc Σ")

    if errors:
        return {"valid": False, "type": None, "errors": errors}

    # Việc 2: đoán loại
    if any(t["symbol"] == "" for t in automaton["transitions"]):
        type_ = "ε-NFA"
    else:
        delta = build_delta(automaton)
        if all(len(delta.get((q, a), ())) == 1 for q in Q for a in S):
            type_ = "DFA"
        else:
            type_ = "NFA"  # có ô ≥ 2 trạng thái hoặc ô trống
    return {"valid": True, "type": type_, "errors": []}
