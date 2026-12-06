import { fmtSet } from './StepPlayer.jsx'

// Bảng các bước. Bấm một dòng để nhảy tới bước đó.
export default function StepsTable({ steps, step, setStep }) {
  return (
    <table className="table steps">
      <thead>
        <tr><th>Bước</th><th>Đọc</th><th>Tập active</th></tr>
      </thead>
      <tbody>
        {steps.map((s, i) => (
          <tr
            key={s.step}
            className={i === step ? 'current' : undefined}
            aria-current={i === step ? 'step' : undefined}
            onClick={() => setStep(i)}
          >
            <td className="mono">{s.step}</td>
            <td className="mono">{s.symbol ?? '–'}</td>
            <td className="mono">{fmtSet(s.active)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
