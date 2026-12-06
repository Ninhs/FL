import { useEffect, useMemo, useRef } from 'react'
import CytoscapeComponent from 'react-cytoscapejs'

const START = '__start__' // nút vô hình làm gốc mũi tên "bắt đầu"
// Vị trí mặc định: xếp trên một elip, bắt đầu từ bên trái. Trên elip không có 3 điểm thẳng hàng,
// nên cung thẳng không bao giờ đi xuyên qua một trạng thái khác.
function defaultPosition(i, n) {
  const r = 40 + n * 22
  const angle = Math.PI + (2 * Math.PI * i) / Math.max(n, 1)
  return { x: Math.cos(angle) * r * 1.6, y: Math.sin(angle) * r }
}

const STYLE = [
  {
    selector: 'node',
    style: {
      width: 46, height: 46, label: 'data(id)',
      'text-valign': 'center', 'text-halign': 'center',
      'font-family': 'ui-monospace, Consolas, monospace', 'font-size': 14, color: '#111827',
      'background-color': '#fff', 'border-width': 1.5, 'border-color': '#6b7280',
    },
  },
  { selector: 'node.accept', style: { 'border-style': 'double', 'border-width': 6 } },
  { selector: 'node.unreachable', style: { 'border-style': 'dashed', 'border-width': 1.5, color: '#6b7280' } },
  { selector: 'node.merged', style: { 'border-color': '#ea580c', 'background-color': '#fff7ed', color: '#c2410c', 'border-width': 2 } },
  { selector: 'node.dead', style: { 'border-color': '#dc2626', 'background-color': '#fef2f2', color: '#b91c1c' } },
  { selector: 'node.active', style: { 'border-color': '#1d4ed8', 'background-color': '#dbeafe', color: '#1d4ed8' } },
  { selector: 'node.active', style: { 'border-width': 2.5 } },
  { selector: 'node.active.accept', style: { 'border-width': 6 } },
  { selector: `node#${START}`, style: { width: 1, height: 1, opacity: 0, label: '', events: 'no' } },
  {
    selector: 'edge',
    style: {
      width: 1.5, 'line-color': '#6b7280', 'target-arrow-color': '#6b7280',
      'target-arrow-shape': 'triangle', 'curve-style': 'bezier', 'control-point-step-size': 50,
      label: 'data(label)', 'font-family': 'ui-monospace, Consolas, monospace', 'font-size': 13,
      color: '#374151', 'text-background-color': '#fff', 'text-background-opacity': 1,
      'text-background-padding': 2, 'loop-direction': '0deg', 'loop-sweep': '-50deg',
    },
  },
  {
    selector: `edge[source = "${START}"]`,
    style: {
      'font-family': 'Inter, system-ui, sans-serif', 'font-size': 12, color: '#6b7280',
      'text-background-opacity': 0, 'text-margin-y': -10,
    },
  },
]

// automaton: JSON theo mục 5 (cạnh ε là symbol ""). active / dead / unreachable / merged: tên trạng thái để tô màu.
// positions: đối tượng { tênTrạngThái: {x, y} } do App giữ, để chuyển tab không mất vị trí đã kéo. Không gửi API.
export default function StateDiagram({
  automaton, positions, active = [], dead = [], unreachable = [], merged = [], height = 340,
}) {
  const cyRef = useRef(null)
  const ownPositions = useRef({})
  const posRef = useRef(null)
  posRef.current = positions ?? ownPositions.current
  const startRef = useRef(automaton.start)
  startRef.current = automaton.start

  const elements = useMemo(() => {
    const pos = posRef.current
    automaton.states.forEach((s, i) => {
      pos[s] ??= defaultPosition(i, automaton.states.length)
    })

    const nodes = automaton.states.map((s) => ({
      data: { id: s },
      position: { ...pos[s] },
      classes: [
        automaton.accepts.includes(s) && 'accept',
        dead.includes(s) && 'dead',
        unreachable.includes(s) && 'unreachable',
        merged.includes(s) && 'merged',
        active.includes(s) && 'active',
      ].filter(Boolean).join(' '),
    }))

    // Gộp các ký hiệu cùng đi một cặp (từ, đến) thành một cung "a, b". Bỏ qua cung tới trạng thái không có trong Q.
    const labels = new Map()
    for (const t of automaton.transitions) {
      if (!pos[t.from] || !pos[t.to]) continue
      const key = JSON.stringify([t.from, t.to])
      const sym = t.symbol === '' ? 'ε' : t.symbol
      const list = labels.get(key) ?? []
      if (!list.includes(sym)) list.push(sym)
      labels.set(key, list)
    }
    const edges = [...labels].map(([key, syms]) => {
      const [from, to] = JSON.parse(key)
      return { data: { id: key, source: from, target: to, label: syms.join(', ') } }
    })

    const start = pos[automaton.start]
    if (start) {
      nodes.push({ data: { id: START }, position: { x: start.x - 90, y: start.y }, grabbable: false })
      edges.push({ data: { id: START + '->', source: START, target: automaton.start, label: 'bắt đầu' } })
    }
    return [...nodes, ...edges]
  }, [automaton, positions, active, dead, unreachable, merged])

  // Thêm hoặc bớt trạng thái thì căn lại khung nhìn.
  const stateKey = automaton.states.join('\n')
  useEffect(() => {
    cyRef.current?.fit(undefined, 40)
  }, [stateKey])

  function init(cy) {
    if (cyRef.current === cy) return // react-cytoscapejs gọi lại hàm này mỗi lần render
    cyRef.current = cy
    cy.on('drag', 'node', (e) => {
      const n = e.target
      posRef.current[n.id()] = { ...n.position() }
      if (n.id() === startRef.current) {
        cy.$id(START).position({ x: n.position('x') - 90, y: n.position('y') })
      }
    })
    cy.fit(undefined, 40)
  }

  return (
    <CytoscapeComponent
      elements={elements}
      stylesheet={STYLE}
      layout={{ name: 'preset' }}
      cy={init}
      style={{ width: '100%', height }}
      className="diagram"
      minZoom={0.3}
      maxZoom={1.4}
      userZoomingEnabled={false}
      boxSelectionEnabled={false}
      autounselectify
    />
  )
}
