def build_delta(automaton):
    delta = {}
    for t in automaton["transitions"]:
        delta.setdefault((t["from"], t["symbol"]), set()).add(t["to"])
    return delta
