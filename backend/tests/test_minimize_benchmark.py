import random
import time

import pytest

from algorithms.minimize import minimize


def random_dfa(n, alphabet=("a", "b"), seed=0):
    """DFA ngẫu nhiên đầy đủ có n trạng thái, trạng thái bắt đầu là q0."""
    rng = random.Random(seed)
    states = [f"q{i}" for i in range(n)]
    transitions = [
        {"from": q, "symbol": s, "to": rng.choice(states)}
        for q in states for s in alphabet
    ]
    accepts = [q for q in states if rng.random() < 0.5]
    return {"states": states, "alphabet": list(alphabet), "start": "q0",
            "accepts": accepts, "transitions": transitions}


@pytest.mark.parametrize("n", [100, 500, 1000])
def test_benchmark_dfa_ngau_nhien(n):
    dfa = random_dfa(n)
    start = time.perf_counter()
    r = minimize(dfa)
    elapsed = time.perf_counter() - start
    print(f"\nn={n}: {r['before']} -> {r['after']} trạng thái, {elapsed:.3f}s")
    assert r["equivalent"] is True
    assert r["after"] <= r["before"]
    assert elapsed < 60  # ngưỡng rộng, chỉ để bắt lỗi hiệu năng nghiêm trọng


def chain_dfa(n):
    """DFA chuỗi: q_i -a-> q_{i+1}, q_{n-1} tự lặp, b tự lặp. Moore cần gần n vòng tách."""
    states = [f"q{i}" for i in range(n)]
    transitions = []
    for i, q in enumerate(states):
        transitions.append({"from": q, "symbol": "a", "to": states[min(i + 1, n - 1)]})
        transitions.append({"from": q, "symbol": "b", "to": q})
    return {"states": states, "alphabet": ["a", "b"], "start": states[0],
            "accepts": [states[-1]], "transitions": transitions}


@pytest.mark.parametrize("n", [100, 500, 1000, 2000])
def test_benchmark_chuoi_truong_hop_xau_nhat(n):
    dfa = chain_dfa(n)
    start = time.perf_counter()
    r = minimize(dfa)
    elapsed = time.perf_counter() - start
    print(f"\nchuỗi n={n}: vòng={len(r['partitions'])}, "
          f"{r['before']} -> {r['after']} trạng thái, {elapsed:.3f}s")
    assert r["equivalent"] is True
    assert r["after"] == n  # chuỗi đã tối giản sẵn
    assert elapsed < 60