from .automaton import build_delta
from .nfa_core import epsilon_closure, move


def simulate(automaton, w):
    delta = build_delta(automaton)
    S = epsilon_closure(delta, {automaton["start"]})
    steps = [{"step": 0, "symbol": None, "active": sorted(S)}]
    for i, a in enumerate(w, 1):
        if a not in automaton["alphabet"]:
            raise ValueError(f"Ký tự '{a}' (vị trí {i}) không thuộc bảng chữ cái")
        S = epsilon_closure(delta, move(delta, S, a))
        steps.append({"step": i, "symbol": a, "active": sorted(S)})
    accepted = bool(S & set(automaton["accepts"]))
    return {"steps": steps, "accepted": accepted}
