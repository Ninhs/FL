import { useCallback, useRef, useState } from 'react'

// Mọi lời gọi API nằm ở đây. Khi nhóm chốt hình dạng endpoint (6/12), chỉ sửa file này và mock.js.
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

// Mỗi endpoint một cờ: "true" = dùng dữ liệu giả trong mock.js, còn lại = gọi backend thật.
// Viết từng biến ra đầy đủ vì Vite chỉ thay được import.meta.env.TÊN_CỐ_ĐỊNH lúc build.
const MOCK = {
  '/validate': import.meta.env.VITE_MOCK_VALIDATE === 'true',
  '/simulate': import.meta.env.VITE_MOCK_SIMULATE === 'true',
  '/analyze': import.meta.env.VITE_MOCK_ANALYZE === 'true',
  '/nfa-to-dfa': import.meta.env.VITE_MOCK_NFA_TO_DFA === 'true',
  '/minimize': import.meta.env.VITE_MOCK_MINIMIZE === 'true',
}

async function post(path, body) {
  if (MOCK[path]) {
    const { mockApi } = await import('./mock.js')
    return mockApi(path, body)
  }

  let res
  try {
    res = await fetch(BASE_URL + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
  } catch {
    throw new Error(`Không kết nối được máy chủ (${BASE_URL}).`)
  }

  const data = await res.json().catch(() => null)
  if (!res.ok) {
    // 400: detail là chuỗi tiếng Việt từ backend. 422: detail là danh sách lỗi của FastAPI.
    const detail = data?.detail
    throw new Error(typeof detail === 'string' ? detail : `Máy chủ báo lỗi (mã ${res.status}).`)
  }
  return data
}

export const validate = (automaton) => post('/validate', { automaton })
export const simulate = (automaton, input) => post('/simulate', { automaton, input })
export const analyze = (automaton) => post('/analyze', { automaton })
export const nfaToDfa = (automaton) => post('/nfa-to-dfa', { automaton })
export const minimize = (automaton) => post('/minimize', { automaton })

// Hook dùng chung: giữ data / error / loading cho một loại lời gọi, bỏ qua kết quả của lời gọi cũ
// nếu đã có lời gọi mới hơn. slow = true khi chờ quá 3 giây (máy chủ miễn phí đang ngủ).
export function useApi(fn) {
  const [state, setState] = useState({ data: null, error: '', loading: false, slow: false })
  const lastId = useRef(0)

  const run = useCallback(async (...args) => {
    const id = ++lastId.current
    const isLatest = () => id === lastId.current
    setState((s) => ({ ...s, error: '', loading: true, slow: false }))
    const timer = setTimeout(() => isLatest() && setState((s) => ({ ...s, slow: true })), 3000)
    try {
      const data = await fn(...args)
      if (isLatest()) setState({ data, error: '', loading: false, slow: false })
    } catch (e) {
      if (isLatest()) setState((s) => ({ ...s, error: e.message, loading: false, slow: false }))
    } finally {
      clearTimeout(timer)
    }
  }, [fn])

  const reset = useCallback(() => {
    lastId.current++
    setState({ data: null, error: '', loading: false, slow: false })
  }, [])

  return { ...state, run, reset }
}
