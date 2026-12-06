import { useEffect, useMemo, useState } from 'react'
import { nfaToDfa, useApi } from '../api/client.js'
import { toJson } from '../lib/automatonJson.js'
import AutomatonEditor from '../components/AutomatonEditor.jsx'
import StateDiagram from '../components/StateDiagram.jsx'
import DeltaTable from '../components/DeltaTable.jsx'
import StepNav from '../components/StepNav.jsx'
import ApiStatus from '../components/ApiStatus.jsx'
import { fmtSet } from '../components/StepPlayer.jsx'

export default function NfaToDfaPage({ automaton, setAutomaton, layouts, openInTab }) {
  const json = useMemo(() => toJson(automaton), [automaton])
  const jsonKey = JSON.stringify(json)
  const conv = useApi(nfaToDfa)
  const [k, setK] = useState(0)
  const [showDead, setShowDead] = useState(true)

  // Sửa NFA thì kết quả chuyển đổi cũ không còn đúng.
  const { reset } = conv
  useEffect(() => { reset(); setK(0) }, [jsonKey, reset])

  const data = conv.loading ? null : conv.data
  // Trạng thái chết = trạng thái DFA ứng với tập con rỗng, đọc thẳng từ subsets của API.
  const deadStates = data ? data.dfa.states.filter((s) => data.subsets[s]?.length === 0) : []
  const shownDfa = data && (showDead ? data.dfa : {
    ...data.dfa,
    states: data.dfa.states.filter((s) => !deadStates.includes(s)),
    accepts: data.dfa.accepts.filter((s) => !deadStates.includes(s)),
    transitions: data.dfa.transitions.filter((t) => !deadStates.includes(t.from) && !deadStates.includes(t.to)),
  })
  const steps = data?.steps ?? []
  const cur = steps[k]

  function convert() {
    setK(0)
    conv.run(json)
  }

  return (
    <div className="grid3 nfa-grid">
      <div className="stack">
        <section className="card">
          <div className="card-head">
            <h2>NFA đầu vào</h2>
            <span className="hint mono">Σ = {`{${json.alphabet.join(', ')}}`}</span>
          </div>
          <StateDiagram automaton={json} positions={layouts.input} height={220} />
          <button className="btn primary wide" onClick={convert} disabled={conv.loading}>Chuyển đổi</button>
          <ApiStatus {...conv} />
        </section>

        {data && (
          <section className="card">
            <h2>ε-closure của từng trạng thái</h2>
            <table className="table">
              <thead><tr><th>Trạng thái</th><th>ε-closure</th></tr></thead>
              <tbody>
                {Object.entries(data.closures).map(([s, c]) => (
                  <tr key={s}><td className="mono">{s}</td><td className="mono">{fmtSet(c)}</td></tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        <details className="editor-toggle">
          <summary>Sửa NFA</summary>
          <AutomatonEditor value={automaton} onChange={setAutomaton} />
        </details>
      </div>

      <section className="card">
        <div className="card-head">
          <h2>DFA kết quả{shownDfa && ` · ${shownDfa.states.length} trạng thái`}</h2>
          {data && deadStates.length > 0 && (
            <label className="check-label">
              <input type="checkbox" checked={showDead} onChange={(e) => setShowDead(e.target.checked)} />
              Hiện trạng thái chết {deadStates.join(', ')}
            </label>
          )}
        </div>
        {shownDfa ? (
          <>
            <StateDiagram
              automaton={shownDfa}
              positions={layouts.dfa}
              dead={deadStates}
              active={cur ? [cur.to] : []}
            />
            <DeltaTable
              automaton={shownDfa}
              extra={{ title: 'Tập trạng thái NFA', cell: (s) => fmtSet(data.subsets[s] ?? []) }}
              rowClass={(s) => (deadStates.includes(s) ? 'dead-row' : undefined)}
            />
            <p className="hint">→ trạng thái bắt đầu · * trạng thái kết thúc · tô xanh: trạng thái đích của bước đang xem</p>
          </>
        ) : (
          <p className="placeholder">Bấm “Chuyển đổi” để xem DFA kết quả.</p>
        )}
      </section>

      <section className="card">
        <h2>Các bước xây dựng tập con</h2>
        {data ? (
          <>
            <StepNav k={k} n={steps.length} setK={setK} />
            <p className="build-start mono">
              {data.dfa.start} = ε-closure({`{${json.start}}`}) = {fmtSet(data.subsets[data.dfa.start] ?? [])}
            </p>
            <div className="table-scroll">
              <table className="table build-table mono">
                <thead>
                  <tr><th>Từ</th><th>Đọc</th><th>move</th><th>ε-closure</th><th>Đến</th></tr>
                </thead>
                <tbody>
                  {steps.slice(0, k + 1).map((s, i) => (
                    <tr key={i} className={i === k ? 'current' : undefined} aria-current={i === k ? 'step' : undefined}>
                      <td>{s.from}</td>
                      <td>{s.symbol}</td>
                      <td>{fmtSet(s.move)}</td>
                      <td>{fmtSet(s.closure)}</td>
                      <td>{s.to}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <button className="btn primary wide" onClick={() => openInTab(data.dfa, 'dfa', 'simulate')}>
              Dùng DFA này để mô phỏng
            </button>
            <button className="btn wide" onClick={() => openInTab(data.dfa, 'dfa', 'minimize')}>
              Tối giản DFA này →
            </button>
          </>
        ) : (
          <p className="placeholder">Chưa có kết quả.</p>
        )}
      </section>
    </div>
  )
}
