import { useEffect, useMemo, useState } from 'react'
import { minimize, useApi } from '../api/client.js'
import { toJson } from '../lib/automatonJson.js'
import { downloadJson } from '../lib/fileIO.js'
import AutomatonEditor from '../components/AutomatonEditor.jsx'
import StateDiagram from '../components/StateDiagram.jsx'
import DeltaTable from '../components/DeltaTable.jsx'
import StepNav from '../components/StepNav.jsx'
import ApiStatus from '../components/ApiStatus.jsx'

export default function MinimizePage({ automaton, setAutomaton, layouts, openInTab }) {
  const json = useMemo(() => toJson(automaton), [automaton])
  const jsonKey = JSON.stringify(json)
  const min = useApi(minimize)
  const [k, setK] = useState(0)

  // Sửa DFA thì kết quả tối giản cũ không còn đúng.
  const { reset } = min
  useEffect(() => { reset(); setK(0) }, [jsonKey, reset])

  const data = min.loading ? null : min.data
  // Các nhóm có hơn một trạng thái trong phân hoạch cuối (API trả về) là các nhóm được gộp.
  const mergedGroups = data?.partitions.at(-1)?.filter((g) => g.length > 1) ?? []
  const merged = mergedGroups.flat()

  function run() {
    setK(0)
    min.run(json)
  }

  return (
    <div className="min-page">
      <div className="grid2">
        <div className="stack">
          <section className="card">
            <div className="card-head">
              <h2>DFA trước · {json.states.length} trạng thái</h2>
              <button className="btn primary" onClick={run} disabled={min.loading}>Tối giản</button>
            </div>
            <ApiStatus {...min} />
            <StateDiagram automaton={json} positions={layouts.input} merged={merged} />
            <DeltaTable automaton={json} />
          </section>
          <details className="editor-toggle">
            <summary>Sửa DFA</summary>
            <AutomatonEditor value={automaton} onChange={setAutomaton} />
          </details>
        </div>

        <section className="card">
          <div className="card-head">
            <h2>DFA sau{data && ` · ${data.minimized.states.length} trạng thái`}</h2>
            {data && (
              <span className="merged-note">
                {mergedGroups.length
                  ? mergedGroups.map((g) => g.join(' và ')).join('; ') + ' được gộp'
                  : 'Không có trạng thái nào được gộp'}
              </span>
            )}
          </div>
          {data ? (
            <>
              <StateDiagram automaton={data.minimized} positions={layouts.minimized} />
              <DeltaTable automaton={data.minimized} />
            </>
          ) : (
            <p className="placeholder">Bấm “Tối giản” để xem DFA sau khi tối giản.</p>
          )}
        </section>
      </div>

      {data && (
        <div className="grid2 lopsided">
          <section className="card">
            <div className="card-head">
              <h2>Các bước tách phân hoạch</h2>
              <StepNav k={k} n={data.partitions.length} setK={setK} />
            </div>
            <p className="hint-line">
              Bỏ trạng thái không tới được:{' '}
              <strong>{data.removed_unreachable.length ? data.removed_unreachable.join(', ') : 'không có'}</strong>
            </p>
            <ol className="partitions">
              {data.partitions.slice(0, k + 1).map((p, i) => (
                <li key={i} className={i === k ? 'current' : undefined}>
                  <span className="pi">Π{i}</span>
                  <span className="chips">
                    {p.map((g, j) => (
                      <span key={j} className={'chip mono group' + (mergedGroups.some((m) => m.join() === g.join()) ? ' merged' : '')}>
                        {g.join(' ')}
                      </span>
                    ))}
                  </span>
                </li>
              ))}
            </ol>
          </section>

          <section className="card">
            <h2>Kết quả và kiểm tra</h2>
            <p className="big-count">
              {data.before} → {data.after} <span>trạng thái</span>
            </p>
            <div className={data.equivalent ? 'verdict ok' : 'verdict bad'} role="status">
              <strong>{data.equivalent ? 'Tương đương' : 'Không tương đương'}</strong>
              <span>{data.equivalent ? 'L(trước) = L(sau)' : 'L(trước) ≠ L(sau)'}</span>
            </div>
            <button className="btn primary wide" onClick={() => openInTab(data.minimized, 'minimized', 'simulate')}>
              Dùng DFA tối giản để mô phỏng
            </button>
            <button className="btn wide" onClick={() => downloadJson(data.minimized, 'dfa-toi-gian.json')}>
              Lưu file JSON
            </button>
          </section>
        </div>
      )}
    </div>
  )
}
