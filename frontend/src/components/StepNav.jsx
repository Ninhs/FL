// Lùi / Tiếp / Xem hết qua một danh sách bước đã nhận từ API. k: chỉ số bước hiện tại (0..n-1).
export default function StepNav({ k, n, setK }) {
  return (
    <div className="step-nav">
      <strong aria-live="polite">Bước {k + 1}/{n}</strong>
      <button className="btn" onClick={() => setK(k - 1)} disabled={k === 0}>Lùi</button>
      <button className="btn" onClick={() => setK(k + 1)} disabled={k >= n - 1}>Tiếp</button>
      <button className="btn" onClick={() => setK(n - 1)} disabled={k >= n - 1}>Xem hết</button>
    </div>
  )
}
