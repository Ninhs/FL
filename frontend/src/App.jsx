import { useRef, useState } from 'react'
import SimulatePage from './pages/SimulatePage.jsx'
import NfaToDfaPage from './pages/NfaToDfaPage.jsx'
import MinimizePage from './pages/MinimizePage.jsx'
import { fromJson, toJson } from './lib/automatonJson.js'
import { downloadJson, readJsonFile } from './lib/fileIO.js'

const TABS = [
  { id: 'simulate', label: 'Mô phỏng', Page: SimulatePage },
  { id: 'nfa-to-dfa', label: 'NFA → DFA', Page: NfaToDfaPage },
  { id: 'minimize', label: 'Tối giản DFA', Page: MinimizePage },
]

// Mọi file trong samples/ tự hiện trong danh sách "Mẫu có sẵn", tên mẫu = tên file.
const SAMPLES = Object.fromEntries(
  Object.entries(import.meta.glob('../samples/*.json', { eager: true, import: 'default' }))
    .map(([path, data]) => [path.split('/').pop().replace(/\.json$/, ''), data]),
)
const FIRST = SAMPLES['enfa-hinh-3-4'] ?? Object.values(SAMPLES)[0]

export default function App() {
  const [tab, setTab] = useState('simulate')
  const [automaton, setAutomaton] = useState(() => fromJson(FIRST))
  const [fileError, setFileError] = useState('')
  const fileInput = useRef(null)
  // Vị trí các trạng thái đã kéo, theo từng sơ đồ. Chỉ ở bộ nhớ, không gửi API.
  // input: automaton đang sửa (dùng chung 3 trang); dfa: kết quả NFA→DFA; minimized: DFA sau tối giản.
  const layouts = useRef({ input: {}, dfa: {}, minimized: {} }).current
  const { Page } = TABS.find((t) => t.id === tab)

  function load(json) {
    try {
      setAutomaton(fromJson(json))
      layouts.input = {} // automaton mới: xếp lại từ đầu
      setFileError('')
    } catch (e) {
      setFileError(e.message)
    }
  }

  // Đưa một kết quả (DFA) sang làm automaton đang sửa và mở tab khác; giữ luôn vị trí đã kéo của nó.
  function openInTab(json, layoutKey, tabId) {
    setAutomaton(fromJson(json))
    layouts.input = { ...layouts[layoutKey] }
    setTab(tabId)
  }

  async function openFile(e) {
    const file = e.target.files[0]
    e.target.value = '' // cho phép mở lại cùng một file
    if (!file) return
    try {
      load(await readJsonFile(file))
    } catch (err) {
      setFileError(err.message)
    }
  }

  return (
    <>
      <header className="topbar">
        <div className="brand">
          <strong>NFA/DFA Visual Simulator</strong>
          <span>Đồ án T9 · Ngôn ngữ hình thức</span>
        </div>
        <nav className="tabs" aria-label="Chọn màn hình">
          {TABS.map((t) => (
            <button
              key={t.id}
              className={t.id === tab ? 'tab active' : 'tab'}
              aria-current={t.id === tab ? 'page' : undefined}
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </nav>
        <div className="top-actions">
          <select
            className="btn"
            aria-label="Mẫu có sẵn"
            value=""
            onChange={(e) => load(SAMPLES[e.target.value])}
          >
            <option value="" disabled>Mẫu có sẵn</option>
            {Object.keys(SAMPLES).map((name) => <option key={name} value={name}>{name}</option>)}
          </select>
          <button className="btn" onClick={() => fileInput.current.click()}>Mở file JSON</button>
          <input ref={fileInput} type="file" accept=".json,application/json" hidden onChange={openFile} />
          <button className="btn" onClick={() => downloadJson(toJson(automaton), 'automaton.json')}>Lưu file JSON</button>
        </div>
      </header>
      {fileError && (
        <p className="error banner" role="alert">
          {fileError}
          <button className="icon-btn" aria-label="Đóng thông báo" onClick={() => setFileError('')}>×</button>
        </p>
      )}
      <main className="page">
        <Page automaton={automaton} setAutomaton={setAutomaton} layouts={layouts} openInTab={openInTab} />
      </main>
    </>
  )
}
