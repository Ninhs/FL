// MOCK: dữ liệu GIẢ, cố định. Không tính toán gì, luôn trả cùng một kết quả bất kể đầu vào.
// Dùng cho endpoint có cờ VITE_MOCK_<TÊN>=true trong .env. Hình dạng các endpoint (trừ /simulate) là TẠM THỜI.

// MOCK: ε-NFA Hình 3.4 với chuỗi "112"
const simulate = {
  steps: [
    { step: 0, symbol: null, active: ['q0', 'q1', 'q2'] },
    { step: 1, symbol: '1', active: ['q1', 'q2'] },
    { step: 2, symbol: '1', active: ['q1', 'q2'] },
    { step: 3, symbol: '2', active: ['q2'] },
  ],
  accepted: true,
}

// MOCK
const validate = { valid: true, type: 'ε-NFA', errors: [] }

// MOCK
const analyze = { unreachable: [], dead: [] }

// MOCK: ε-NFA Hình 3.4 -> DFA (ảnh 2)
const s = (from, symbol, move, closure, to) => ({ from, symbol, move, closure, to })
const nfaToDfa = {
  closures: { q0: ['q0', 'q1', 'q2'], q1: ['q1', 'q2'], q2: ['q2'] },
  dfa: {
    states: ['A', 'B', 'C', '∅'],
    alphabet: ['0', '1', '2'],
    start: 'A',
    accepts: ['A', 'B', 'C'],
    transitions: [
      { from: 'A', symbol: '0', to: 'A' },
      { from: 'A', symbol: '1', to: 'B' },
      { from: 'A', symbol: '2', to: 'C' },
      { from: 'B', symbol: '0', to: '∅' },
      { from: 'B', symbol: '1', to: 'B' },
      { from: 'B', symbol: '2', to: 'C' },
      { from: 'C', symbol: '0', to: '∅' },
      { from: 'C', symbol: '1', to: '∅' },
      { from: 'C', symbol: '2', to: 'C' },
      { from: '∅', symbol: '0', to: '∅' },
      { from: '∅', symbol: '1', to: '∅' },
      { from: '∅', symbol: '2', to: '∅' },
    ],
  },
  subsets: { A: ['q0', 'q1', 'q2'], B: ['q1', 'q2'], C: ['q2'], '∅': [] },
  steps: [
    s('A', '0', ['q0'], ['q0', 'q1', 'q2'], 'A'),
    s('A', '1', ['q1'], ['q1', 'q2'], 'B'),
    s('A', '2', ['q2'], ['q2'], 'C'),
    s('B', '0', [], [], '∅'),
    s('B', '1', ['q1'], ['q1', 'q2'], 'B'),
    s('B', '2', ['q2'], ['q2'], 'C'),
    s('C', '0', [], [], '∅'),
    s('C', '1', [], [], '∅'),
    s('C', '2', ['q2'], ['q2'], 'C'),
    s('∅', '0', [], [], '∅'),
    s('∅', '1', [], [], '∅'),
    s('∅', '2', [], [], '∅'),
  ],
}

// MOCK: DFA Thí dụ 3.10 (ảnh 3), A và C được gộp
const minimize = {
  minimized: {
    states: ['A,C', 'B', 'D', 'E'],
    alphabet: ['a', 'b'],
    start: 'A,C',
    accepts: ['E'],
    transitions: [
      { from: 'A,C', symbol: 'a', to: 'B' },
      { from: 'A,C', symbol: 'b', to: 'A,C' },
      { from: 'B', symbol: 'a', to: 'B' },
      { from: 'B', symbol: 'b', to: 'D' },
      { from: 'D', symbol: 'a', to: 'B' },
      { from: 'D', symbol: 'b', to: 'E' },
      { from: 'E', symbol: 'a', to: 'B' },
      { from: 'E', symbol: 'b', to: 'A,C' },
    ],
  },
  partitions: [
    [['A', 'B', 'C', 'D'], ['E']],
    [['A', 'B', 'C'], ['D'], ['E']],
    [['A', 'C'], ['B'], ['D'], ['E']],
    [['A', 'C'], ['B'], ['D'], ['E']],
  ],
  before: 5,
  after: 4,
  removed_unreachable: [],
  equivalent: true,
}

const RESPONSES = {
  '/validate': validate,
  '/simulate': simulate,
  '/analyze': analyze,
  '/nfa-to-dfa': nfaToDfa,
  '/minimize': minimize,
}

// MOCK: chờ một chút để thấy được trạng thái "Đang xử lý…"
export async function mockApi(path) {
  await new Promise((r) => setTimeout(r, 400))
  return structuredClone(RESPONSES[path])
}
