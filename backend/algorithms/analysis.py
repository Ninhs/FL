def find_unreachable(automaton):
    ke = {}  # q -> các trạng thái đi tới được, tính cả cạnh ε ("")
    for t in automaton["transitions"]:
        ke.setdefault(t["from"], set()).add(t["to"])

    start = automaton["start"]
    reach = {start}
    stack = [start]
    while stack:
        q = stack.pop()
        for p in ke.get(q, ()):
            if p not in reach:
                reach.add(p)
                stack.append(p)

    return sorted(set(automaton["states"]) - reach)


def find_dead(automaton):
    nguoc = {}  # q -> những trạng thái đi VÀO q (lật chiều cạnh)
    for t in automaton["transitions"]:
        nguoc.setdefault(t["to"], set()).add(t["from"])

    coreach = set(automaton["accepts"])
    stack = list(automaton["accepts"])
    while stack:
        q = stack.pop()
        for p in nguoc.get(q, ()):
            if p not in coreach:
                coreach.add(p)
                stack.append(p)

    return sorted(set(automaton["states"]) - coreach)
