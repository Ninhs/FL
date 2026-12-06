import { useEffect, useState } from 'react'

export const fmtSet = (s) => (s.length ? `{${s.join(', ')}}` : '∅')

const DELAY_MS = 800

// Băng chuỗi + nút điều khiển. Chỉ đổi chỉ số bước trong steps đã nhận, không gọi API.
export default function StepPlayer({ input, steps, accepted, step, setStep }) {
  const [playing, setPlaying] = useState(false)
  const last = steps.length - 1

  useEffect(() => {
    if (!playing) return
    if (step >= last) { setPlaying(false); return }
    const t = setTimeout(() => setStep(step + 1), DELAY_MS)
    return () => clearTimeout(t)
  }, [playing, step, last, setStep])

  const cur = steps[step]
  const go = (i) => { setPlaying(false); setStep(Math.max(0, Math.min(last, i))) }
  const togglePlay = () => {
    if (playing) return setPlaying(false)
    if (step >= last) setStep(0)
    setPlaying(true)
  }

  return (
    <div className="player">
      <div className="tape" aria-label={`Chuỗi vào: ${input || 'rỗng'}`}>
        {[...input].map((ch, i) => (
          <span
            key={i}
            className={'cell mono' + (i < step - 1 ? ' read' : '') + (i === step - 1 ? ' current' : '')}
          >
            {ch}
          </span>
        ))}
        {!input && <span className="hint">Chuỗi rỗng (ε)</span>}
      </div>

      <p className="step-line" aria-live="polite">
        <strong>Bước {step}/{last}</strong>
        {' · '}
        <span className="mono">
          {step === 0
            ? `bắt đầu ${fmtSet(cur.active)}`
            : `${fmtSet(steps[step - 1].active)} —${cur.symbol}→ ${fmtSet(cur.active)}`}
        </span>
      </p>

      <div className="controls">
        <button className="btn" onClick={() => go(0)} disabled={step === 0}>Về đầu</button>
        <button className="btn" onClick={() => go(step - 1)} disabled={step === 0}>Lùi</button>
        <button className="btn primary" onClick={() => go(step + 1)} disabled={step === last}>Tiếp</button>
        <button className="btn" onClick={togglePlay}>{playing ? 'Dừng' : 'Chạy hết'}</button>
      </div>

      {step === last && (
        <div className={accepted ? 'verdict ok' : 'verdict bad'} role="status">
          <strong>{accepted ? 'CHẤP NHẬN' : 'TỪ CHỐI'}</strong>
          <span>
            Tập cuối <span className="mono">{fmtSet(cur.active)}</span>
            {accepted ? ' có chứa trạng thái kết thúc.' : ' không chứa trạng thái kết thúc nào.'}
          </span>
        </div>
      )}
    </div>
  )
}
