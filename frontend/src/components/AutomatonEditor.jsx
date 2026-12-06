import { useEffect, useMemo, useState } from 'react'
import { useApi, validate } from '../api/client.js'
import { EPS, fromJson, toJson } from '../lib/automatonJson.js'
import ApiStatus from './ApiStatus.jsx'

// Ô "+ Thêm": bấm để hiện ô nhập, Enter để thêm, Esc để hủy.
function AddChip({ label, onAdd, maxLength }) {
  const [editing, setEditing] = useState(false)
  const [text, setText] = useState('')
  if (!editing) {
    return <button type="button" className="chip add" onClick={() => setEditing(true)}>+ Thêm</button>
  }
  const commit = () => {
    if (text.trim()) onAdd(text.trim())
    setText('')
    setEditing(false)
  }
  return (
    <input
      autoFocus
      className="chip-input"
      aria-label={label}
      value={text}
      maxLength={maxLength}
      onChange={(e) => setText(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === 'Enter') commit()
        if (e.key === 'Escape') { setText(''); setEditing(false) }
      }}
    />
  )
}

function ChipList({ items, onRemove, onAdd, addLabel, maxLength }) {
  return (
    <div className="chips">
      {items.map((x) => (
        <span key={x} className="chip mono">
          {x}
          <button type="button" className="chip-x" aria-label={`Xóa ${x}`} onClick={() => onRemove(x)}>×</button>
        </span>
      ))}
      <AddChip label={addLabel} onAdd={onAdd} maxLength={maxLength} />
    </div>
  )
}

// value: automaton dạng biểu mẫu (cạnh ε là "ε"). onChange(form mới).
export default function AutomatonEditor({ value, onChange }) {
  const [mode, setMode] = useState('form')
  const [jsonText, setJsonText] = useState('')
  const [localError, setLocalError] = useState('')
  const check = useApi(validate)

  const json = useMemo(() => toJson(value), [value])
  const jsonKey = JSON.stringify(json)

  // Tự kiểm tra lại (gọi /validate) sau khi ngừng sửa nửa giây.
  const { run: runCheck } = check
  useEffect(() => {
    const t = setTimeout(() => runCheck(JSON.parse(jsonKey)), 500)
    return () => clearTimeout(t)
  }, [jsonKey, runCheck])

  const set = (patch) => { setLocalError(''); onChange({ ...value, ...patch }) }

  function addState(s) {
    if (value.states.includes(s)) return setLocalError(`Trạng thái "${s}" đã có.`)
    set({ states: [...value.states, s], start: value.start || s })
  }
  function removeState(s) {
    set({
      states: value.states.filter((x) => x !== s),
      start: value.start === s ? '' : value.start,
      accepts: value.accepts.filter((x) => x !== s),
      transitions: value.transitions.filter((t) => t.from !== s && t.to !== s),
    })
  }
  function addSymbol(a) {
    if (a === EPS || a.toLowerCase() === 'eps') return setLocalError('Không thêm ε vào bảng chữ cái; ε chỉ dùng trên cung.')
    if ([...a].length !== 1) return setLocalError(`Ký hiệu "${a}" phải đúng 1 ký tự.`)
    if (value.alphabet.includes(a)) return setLocalError(`Ký hiệu "${a}" đã có.`)
    set({ alphabet: [...value.alphabet, a] })
  }
  const toggleAccept = (s) =>
    set({ accepts: value.accepts.includes(s) ? value.accepts.filter((x) => x !== s) : [...value.accepts, s] })

  const setRow = (i, patch) =>
    set({ transitions: value.transitions.map((t, j) => (j === i ? { ...t, ...patch } : t)) })
  const addRow = () => {
    const s = value.states[0] ?? ''
    set({ transitions: [...value.transitions, { from: s, symbol: value.alphabet[0] ?? '', to: s }] })
  }

  function applyJson() {
    try {
      onChange(fromJson(JSON.parse(jsonText)))
      setLocalError('')
      setMode('form')
    } catch (e) {
      setLocalError(e instanceof SyntaxError ? 'JSON sai cú pháp: ' + e.message : e.message)
    }
  }

  const result = check.data
  return (
    <section className="card editor">
      <div className="card-head">
        <h2>Định nghĩa automaton</h2>
        {result?.type && <span className="badge">Tự nhận: {result.type}</span>}
      </div>

      <div className="segmented" role="tablist">
        <button role="tab" aria-selected={mode === 'form'} onClick={() => setMode('form')}>Biểu mẫu</button>
        <button
          role="tab"
          aria-selected={mode === 'json'}
          onClick={() => { setJsonText(JSON.stringify(json, null, 2)); setLocalError(''); setMode('json') }}
        >
          JSON
        </button>
      </div>

      {mode === 'json' ? (
        <>
          <textarea
            className="json-box mono"
            aria-label="Automaton dạng JSON"
            spellCheck={false}
            value={jsonText}
            onChange={(e) => setJsonText(e.target.value)}
          />
          <button className="btn wide" onClick={applyJson}>Áp dụng JSON</button>
        </>
      ) : (
        <>
          <div className="field">
            <span className="label">Trạng thái (Q)</span>
            <ChipList items={value.states} onAdd={addState} onRemove={removeState} addLabel="Tên trạng thái mới" />
          </div>

          <div className="field">
            <span className="label">Bảng chữ cái (Σ)</span>
            <ChipList
              items={value.alphabet}
              onAdd={addSymbol}
              onRemove={(a) => set({ alphabet: value.alphabet.filter((x) => x !== a) })}
              addLabel="Ký hiệu mới (1 ký tự)"
              maxLength={3}
            />
          </div>

          <div className="row2">
            <label className="field">
              <span className="label">Trạng thái bắt đầu</span>
              <select className="mono" value={value.start} onChange={(e) => set({ start: e.target.value })}>
                <option value="" disabled>chọn…</option>
                {value.states.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </label>
            <div className="field">
              <span className="label">Trạng thái kết thúc (F)</span>
              <div className="chips">
                {value.states.map((s) => (
                  <button
                    key={s}
                    type="button"
                    className={'chip mono toggle' + (value.accepts.includes(s) ? ' on' : '')}
                    aria-pressed={value.accepts.includes(s)}
                    onClick={() => toggleAccept(s)}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="field">
            <div className="label-row">
              <span className="label">Bảng chuyển (δ)</span>
              <span className="hint">Để trống ký hiệu = ε</span>
            </div>
            <table className="table delta">
              <thead>
                <tr><th>Từ</th><th>Ký hiệu</th><th>Đến</th><th aria-label="Xóa" /></tr>
              </thead>
              <tbody>
                {value.transitions.map((t, i) => (
                  <tr key={i}>
                    <td>
                      <select className="mono" aria-label={`Dòng ${i + 1}: từ`} value={t.from} onChange={(e) => setRow(i, { from: e.target.value })}>
                        {value.states.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                    <td>
                      <span className="sym">
                        <input
                          className="mono"
                          aria-label={`Dòng ${i + 1}: ký hiệu`}
                          placeholder={EPS}
                          value={t.symbol}
                          maxLength={3}
                          onChange={(e) => {
                            const v = e.target.value
                            setRow(i, { symbol: v.toLowerCase() === 'eps' ? EPS : v })
                          }}
                        />
                        <button type="button" className="eps-btn" title="Chèn ε" aria-label={`Dòng ${i + 1}: chèn ε`} onClick={() => setRow(i, { symbol: EPS })}>ε</button>
                      </span>
                    </td>
                    <td>
                      <select className="mono" aria-label={`Dòng ${i + 1}: đến`} value={t.to} onChange={(e) => setRow(i, { to: e.target.value })}>
                        {value.states.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label={`Xóa dòng ${i + 1}`}
                        onClick={() => set({ transitions: value.transitions.filter((_, j) => j !== i) })}
                      >
                        ×
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <button type="button" className="btn wide" onClick={addRow} disabled={!value.states.length}>+ Thêm chuyển</button>
          </div>
        </>
      )}

      {localError && <p className="error" role="alert">{localError}</p>}

      <div className="check">
        <button type="button" className="btn" onClick={() => check.run(json)}>Kiểm tra hợp lệ</button>
        <ApiStatus {...check} />
        {!check.loading && result && (
          result.valid ? (
            <p className="ok-line">
              Hợp lệ · {value.states.length} trạng thái, {value.transitions.length} chuyển
            </p>
          ) : (
            <ul className="error">
              {result.errors.map((e, i) => <li key={i}>{e}</li>)}
            </ul>
          )
        )}
      </div>
    </section>
  )
}
