import pytest

from algorithms.minimize import minimize, are_equivalent


def T(f, s, t):
    return {"from": f, "symbol": s, "to": t}


# Thí dụ 3.10 (Hopcroft–Ullman)
THI_DU_3_10 = {
    "states": ["A", "B", "C", "D", "E"],
    "alphabet": ["a", "b"],
    "start": "A",
    "accepts": ["E"],
    "transitions": [
        T("A", "a", "B"), T("A", "b", "C"),
        T("B", "a", "B"), T("B", "b", "D"),
        T("C", "a", "B"), T("C", "b", "C"),
        T("D", "a", "B"), T("D", "b", "E"),
        T("E", "a", "B"), T("E", "b", "C"),
    ],
}


def test_thi_du_3_10_gop_a_va_c():
    r = minimize(THI_DU_3_10)
    assert set(r) == {
        "minimized", "partitions", "removed_unreachable",
        "before", "after", "equivalent",
    }
    assert r["before"] == 5
    assert r["after"] == 4
    assert sorted(r["minimized"]["states"]) == ["A,C", "B", "D", "E"]
    assert r["minimized"]["start"] == "A,C"
    assert r["minimized"]["accepts"] == ["E"]
    assert r["equivalent"] is True
    assert r["removed_unreachable"] == []


def test_phan_hoach_thi_du_3_10():
    r = minimize(THI_DU_3_10)
    P = [sorted(map(sorted, p)) for p in r["partitions"]]
    assert P[0] == [["A", "B", "C", "D"], ["E"]]
    assert P[1] == [["A", "B", "C"], ["D"], ["E"]]
    assert P[-1] == [["A", "C"], ["B"], ["D"], ["E"]]
    assert len(r["partitions"]) == 3  # phân hoạch ổn định chỉ xuất hiện một lần


def test_da_toi_gian_san():
    dfa = {
        "states": ["q0", "q1"], "alphabet": ["a"], "start": "q0", "accepts": ["q1"],
        "transitions": [T("q0", "a", "q1"), T("q1", "a", "q0")],
    }
    r = minimize(dfa)
    assert r["before"] == r["after"] == 2
    assert r["equivalent"] is True


def test_unreachable_bi_bo():
    dfa = {
        "states": ["A", "B", "D", "E"], "alphabet": ["a"], "start": "A", "accepts": ["B"],
        "transitions": [T("A", "a", "B"), T("B", "a", "A"),
                        T("D", "a", "E"), T("E", "a", "D")],
    }
    r = minimize(dfa)
    assert r["removed_unreachable"] == ["D", "E"]
    assert r["after"] == 2


def test_nfa_bi_tu_choi():
    nfa = {
        "states": ["A", "B"], "alphabet": ["a"], "start": "A", "accepts": ["B"],
        "transitions": [T("A", "a", "A"), T("A", "a", "B")],
    }
    with pytest.raises(ValueError):
        minimize(nfa)


def test_thieu_o_bi_tu_choi():
    partial = {
        "states": ["A", "B"], "alphabet": ["a"], "start": "A", "accepts": ["B"],
        "transitions": [T("A", "a", "B")],  # B không có cạnh a
    }
    with pytest.raises(ValueError):
        minimize(partial)


def test_epsilon_bi_tu_choi():
    epsilon_nfa = {
        "states": ["A", "B"], "alphabet": ["a"], "start": "A", "accepts": [],
        "transitions": [T("A", "a", "A"), T("A", "", "B"), T("B", "a", "B")],
    }
    with pytest.raises(ValueError, match="ε"):
        minimize(epsilon_nfa)


def test_thieu_khoa_bi_tu_choi():
    malformed = {
        "states": ["A"], "alphabet": ["a"], "start": "A",
        "transitions": [T("A", "a", "A")],
    }
    with pytest.raises(ValueError, match="accepts"):
        minimize(malformed)


@pytest.mark.parametrize(
    "field, value",
    [("start", []), ("accepts", [[]])],
)
def test_tham_chieu_trang_thai_khong_phai_chuoi_bi_tu_choi(field, value):
    malformed = {
        "states": ["A"], "alphabet": ["a"], "start": "A", "accepts": [],
        "transitions": [T("A", "a", "A")],
    }
    malformed[field] = value
    with pytest.raises(ValueError):
        minimize(malformed)


@pytest.mark.parametrize(
    "extra_transitions",
    [
        [],
        [T("U", "a", "A"), T("U", "a", "U")],
        [T("U", "", "U")],
    ],
    ids=["missing-cell", "nondeterministic", "epsilon"],
)
def test_dfa_loi_o_vung_khong_toi_duoc_van_bi_tu_choi(extra_transitions):
    dfa = {
        "states": ["A", "U"], "alphabet": ["a"], "start": "A", "accepts": [],
        "transitions": [T("A", "a", "A"), *extra_transitions],
    }
    with pytest.raises(ValueError):
        minimize(dfa)


def test_ten_trang_thai_chua_dau_phay_duoc_doi_nhan_khong_va_cham():
    dfa = {
        "states": ["S", "A", "B", "A,B"],
        "alphabet": ["x", "y", "z"],
        "start": "S",
        "accepts": ["A,B"],
        "transitions": [
            T("S", "x", "A"), T("S", "y", "B"), T("S", "z", "A,B"),
            T("A", "x", "A"), T("A", "y", "A,B"), T("A", "z", "A"),
            T("B", "x", "B"), T("B", "y", "A,B"), T("B", "z", "B"),
            T("A,B", "x", "A,B"), T("A,B", "y", "A,B"), T("A,B", "z", "A,B"),
        ],
    }

    result = minimize(dfa)
    states = result["minimized"]["states"]
    assert result["after"] == 3
    assert len(states) == len(set(states))
    assert all(state.startswith("Q") for state in states)
    assert result["equivalent"] is True


def test_are_equivalent_cung_ngon_ngu():
    r = minimize(THI_DU_3_10)
    assert are_equivalent(THI_DU_3_10, r["minimized"]) is True


def test_are_equivalent_khac_ngon_ngu():
    # chấp nhận chuỗi có số a lẻ
    odd = {
        "states": ["p", "q"], "alphabet": ["a"], "start": "p", "accepts": ["q"],
        "transitions": [T("p", "a", "q"), T("q", "a", "p")],
    }
    # chấp nhận chuỗi có số a chẵn (ngược lại)
    even = {
        "states": ["p", "q"], "alphabet": ["a"], "start": "p", "accepts": ["p"],
        "transitions": [T("p", "a", "q"), T("q", "a", "p")],
    }
    assert are_equivalent(odd, even) is False


def test_are_equivalent_phat_hien_khac_biet_sau_mot_ky_hieu():
    accepts_after_a = {
        "states": ["p", "r"], "alphabet": ["a"], "start": "p", "accepts": ["r"],
        "transitions": [T("p", "a", "r"), T("r", "a", "r")],
    }
    never_accepts = {
        "states": ["p", "s"], "alphabet": ["a"], "start": "p", "accepts": [],
        "transitions": [T("p", "a", "s"), T("s", "a", "s")],
    }
    assert are_equivalent(accepts_after_a, never_accepts) is False


def test_are_equivalent_khac_bang_chu_cai():
    x = {"states": ["p"], "alphabet": ["a"], "start": "p", "accepts": ["p"],
         "transitions": [T("p", "a", "p")]}
    y = {"states": ["p"], "alphabet": ["b"], "start": "p", "accepts": ["p"],
         "transitions": [T("p", "b", "p")]}
    with pytest.raises(ValueError):
        are_equivalent(x, y)


# ---- test biên ----

def test_mot_trang_thai():
    dfa = {"states": ["q"], "alphabet": ["a"], "start": "q", "accepts": [],
           "transitions": [T("q", "a", "q")]}
    r = minimize(dfa)
    assert r["after"] == 1
    assert r["equivalent"] is True


def test_tat_ca_deu_ket_thuc():
    dfa = {"states": ["p", "q"], "alphabet": ["a"], "start": "p", "accepts": ["p", "q"],
           "transitions": [T("p", "a", "q"), T("q", "a", "p")]}
    assert minimize(dfa)["after"] == 1


def test_khong_co_ket_thuc_nao():
    dfa = {"states": ["p", "q"], "alphabet": ["a"], "start": "p", "accepts": [],
           "transitions": [T("p", "a", "q"), T("q", "a", "p")]}
    assert minimize(dfa)["after"] == 1


def test_start_la_ket_thuc():
    # chấp nhận chuỗi rỗng, sau đó không chấp nhận gì nữa
    dfa = {"states": ["s", "t"], "alphabet": ["a"], "start": "s", "accepts": ["s"],
           "transitions": [T("s", "a", "t"), T("t", "a", "t")]}
    r = minimize(dfa)
    assert r["after"] == 2
    assert r["equivalent"] is True


def test_minimize_hai_lan_khong_giam_them():
    r1 = minimize(THI_DU_3_10)
    r2 = minimize(r1["minimized"])
    assert r2["after"] == r1["after"]
    assert r2["equivalent"] is True


def test_moore_tach_dan_tung_lop_tren_chuoi_trang_thai():
    size = 12
    states = [f"q{i}" for i in range(size)]
    dfa = {
        "states": states,
        "alphabet": ["a"],
        "start": states[0],
        "accepts": [states[-1]],
        "transitions": [
            T(state, "a", states[i + 1] if i + 1 < size else state)
            for i, state in enumerate(states)
        ],
    }

    result = minimize(dfa)
    assert result["after"] == size
    assert len(result["partitions"]) == size - 1


def test_are_equivalent_cung_mot_dfa():
    assert are_equivalent(THI_DU_3_10, THI_DU_3_10) is True


def test_are_equivalent_khac_trang_thai_bat_dau():
    # một bên nhận chuỗi rỗng, bên kia thì không
    x = {"states": ["p"], "alphabet": ["a"], "start": "p", "accepts": ["p"],
         "transitions": [T("p", "a", "p")]}
    y = {"states": ["p"], "alphabet": ["a"], "start": "p", "accepts": [],
         "transitions": [T("p", "a", "p")]}
    assert are_equivalent(x, y) is False


from copy import deepcopy


def test_are_equivalent_khac_ngon_ngu_sau_nhieu_buoc():
    accepts_ab = {
        "states": ["S", "A", "F"],
        "alphabet": ["a", "b"],
        "start": "S",
        "accepts": ["F"],
        "transitions": [
            T("S", "a", "A"), T("S", "b", "S"),
            T("A", "a", "A"), T("A", "b", "F"),
            T("F", "a", "A"), T("F", "b", "S"),
        ],
    }

    empty_language = {
        "states": ["X"],
        "alphabet": ["a", "b"],
        "start": "X",
        "accepts": [],
        "transitions": [
            T("X", "a", "X"),
            T("X", "b", "X"),
        ],
    }

    assert are_equivalent(accepts_ab, empty_language) is False


@pytest.mark.parametrize(
    "change, error_message",
    [
        (
            lambda d: d.update(start="Z"),
            "Trạng thái bắt đầu không thuộc tập trạng thái",
        ),
        (
            lambda d: d.update(accepts=["Z"]),
            "Trạng thái kết thúc không thuộc tập trạng thái",
        ),
        (
            lambda d: d["transitions"].append(T("Z", "a", "A")),
            "Nguồn và đích của chuyển tiếp phải thuộc tập trạng thái",
        ),
        (
            lambda d: d["transitions"].append(T("A", "a", "Z")),
            "Nguồn và đích của chuyển tiếp phải thuộc tập trạng thái",
        ),
        (
            lambda d: d["transitions"].append(T("A", "x", "A")),
            "không thuộc bảng chữ cái",
        ),
        (
            lambda d: d["states"].append("A"),
            "Tên trạng thái không được trùng",
        ),
        (
            lambda d: d["alphabet"].append("a"),
            "Ký hiệu trong bảng chữ cái không được trùng",
        ),
    ],
)
def test_dfa_dau_vao_khong_hop_le(change, error_message):
    dfa = {
        "states": ["A", "B"],
        "alphabet": ["a"],
        "start": "A",
        "accepts": ["B"],
        "transitions": [
            T("A", "a", "B"),
            T("B", "a", "A"),
        ],
    }

    invalid_dfa = deepcopy(dfa)
    change(invalid_dfa)

    with pytest.raises(ValueError) as exc_info:
        minimize(invalid_dfa)

    assert error_message in str(exc_info.value)

def test_dfa_khong_co_ky_hieu():
    dfa = {
        "states": ["A", "B"],
        "alphabet": [],
        "start": "A",
        "accepts": ["B"],
        "transitions": [],
    }

    result = minimize(dfa)

    assert result["after"] == 1
    assert result["minimized"]["states"] == ["A"]
    assert result["removed_unreachable"] == ["B"]
    assert result["equivalent"] is True

def test_toi_gian_lan_hai_giu_nguyen_cau_truc():
    once = minimize(THI_DU_3_10)["minimized"]
    twice = minimize(once)["minimized"]

    assert twice["states"] == once["states"]
    assert twice["alphabet"] == once["alphabet"]
    assert twice["start"] == once["start"]
    assert twice["accepts"] == once["accepts"]
    assert twice["transitions"] == once["transitions"]
    assert are_equivalent(once, twice) is True