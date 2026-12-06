// Chuyển giữa dữ liệu biểu mẫu (cạnh ε hiện là "ε") và JSON gửi API / lưu file (cạnh ε là "").
// Chỉ đổi định dạng, không tính toán gì về automaton.
export const EPS = 'ε'

export function toJson(form) {
  return {
    states: form.states,
    alphabet: form.alphabet,
    start: form.start,
    accepts: form.accepts,
    transitions: form.transitions.map((t) => ({
      from: t.from,
      symbol: t.symbol === EPS ? '' : t.symbol,
      to: t.to,
    })),
  }
}

const isStrList = (x) => Array.isArray(x) && x.every((s) => typeof s === 'string')

// Kiểm tra hình dạng JSON từ file hoặc ô JSON (dữ liệu người dùng đưa vào) rồi đổi sang biểu mẫu.
export function fromJson(obj) {
  const bad = (msg) => { throw new Error(`JSON không đúng định dạng: ${msg}.`) }
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) bad('phải là một đối tượng { … }')
  for (const k of ['states', 'alphabet', 'accepts']) {
    if (!isStrList(obj[k])) bad(`"${k}" phải là danh sách chuỗi`)
  }
  if (typeof obj.start !== 'string') bad('"start" phải là một chuỗi')
  if (!Array.isArray(obj.transitions)) bad('"transitions" phải là danh sách')
  obj.transitions.forEach((t, i) => {
    if (!t || ['from', 'symbol', 'to'].some((k) => typeof t[k] !== 'string')) {
      bad(`dòng chuyển thứ ${i + 1} phải có "from", "symbol", "to" là chuỗi`)
    }
  })
  return {
    states: obj.states,
    alphabet: obj.alphabet,
    start: obj.start,
    accepts: obj.accepts,
    transitions: obj.transitions.map((t) => ({
      from: t.from,
      symbol: t.symbol === '' ? EPS : t.symbol,
      to: t.to,
    })),
  }
}
