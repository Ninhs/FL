import { useEffect, useMemo, useState } from 'react'
import { analyze, simulate, useApi } from '../api/client.js'
import { toJson } from '../lib/automatonJson.js'
import AutomatonEditor from '../components/AutomatonEditor.jsx'
import StateDiagram from '../components/StateDiagram.jsx'
import StepPlayer from '../components/StepPlayer.jsx'
import StepsTable from '../components/StepsTable.jsx'
import AnalysisPanel from '../components/AnalysisPanel.jsx'
import ApiStatus from '../components/ApiStatus.jsx'

export default function SimulatePage({ automaton, setAutomaton, layouts }) {
  const json = useMemo(() => toJson(automaton), [automaton])
  const jsonKey = JSON.stringify(json)

  const [input, setInput] = useState('112')
  const [ranInput, setRanInput] = useState('')
  const [step, setStep] = useState(0)
  const sim = useApi(simulate)
  const analysis = useApi(analyze)

  // Sửa automaton thì kết quả chạy cũ không còn đúng: xóa đi, và phân tích lại sau nửa giây.
  const { reset: resetSim } = sim
  const { run: runAnalysis } = analysis
  useEffect(() => {
    resetSim()
    setStep(0)
    const t = setTimeout(() => runAnalysis(JSON.parse(jsonKey)), 500)
    return () => clearTimeout(t)
  }, [jsonKey, resetSim, runAnalysis])

  function run(e) {
    e.preventDefault()
    setStep(0)
    setRanInput(input)
    sim.run(json, input)
  }

  const steps = sim.data?.steps
  return (
    <div className="grid3">
      <AutomatonEditor value={automaton} onChange={setAutomaton} />

      <section className="card">
        <div className="card-head">
          <h2>Sơ đồ trạng thái</h2>
          <span className="hint">Kéo một trạng thái để sắp lại vị trí</span>
        </div>
        <StateDiagram
          automaton={json}
          positions={layouts.input}
          active={steps?.[step]?.active}
          dead={analysis.data?.dead}
          unreachable={analysis.data?.unreachable}
        />
        <ul className="legend">
          <li><i className="dot active" /> Đang active</li>
          <li><i className="dot accept" /> Trạng thái kết thúc</li>
          <li><i className="dot dead" /> Dead state</li>
          <li><i className="dot unreachable" /> Unreachable state</li>
        </ul>
      </section>

      <div className="stack">
        <section className="card">
          <h2>Chạy chuỗi</h2>
          <form className="run-row" onSubmit={run}>
            <label className="field grow">
              <span className="label">Chuỗi đầu vào</span>
              <input className="mono" value={input} onChange={(e) => setInput(e.target.value)} />
            </label>
            <button className="btn primary" disabled={sim.loading}>Chạy</button>
          </form>
          <ApiStatus {...sim} />
          {steps && !sim.loading && (
            <StepPlayer input={ranInput} steps={steps} accepted={sim.data.accepted} step={step} setStep={setStep} />
          )}
        </section>

        {steps && !sim.loading && (
          <section className="card">
            <h2>Các bước</h2>
            <StepsTable steps={steps} step={step} setStep={setStep} />
          </section>
        )}

        <AnalysisPanel api={analysis} onRerun={() => analysis.run(json)} start={automaton.start} />
      </div>
    </div>
  )
}
