// Trình bày bảng δ: mỗi trạng thái một dòng, mỗi ký hiệu một cột, ô = các trạng thái đích có trong transitions.
// Chỉ sắp xếp lại dữ liệu đã có để hiển thị, không tính gì thêm.
// extra (không bắt buộc): { title, cell(state) } thêm một cột sau cột trạng thái.
export default function DeltaTable({ automaton, extra, rowClass }) {
  const { states, alphabet, start, accepts, transitions } = automaton
  const cell = (s, a) =>
    transitions.filter((t) => t.from === s && t.symbol === a).map((t) => t.to).join(', ') || '–'
  return (
    <table className="table delta-view">
      <thead>
        <tr>
          <th>Trạng thái</th>
          {extra && <th>{extra.title}</th>}
          {alphabet.map((a) => <th key={a} className="mono">{a}</th>)}
        </tr>
      </thead>
      <tbody>
        {states.map((s) => (
          <tr key={s} className={rowClass?.(s)}>
            <td className="mono">
              {s === start && <span title="Trạng thái bắt đầu">→ </span>}
              {s}
              {accepts.includes(s) && <span title="Trạng thái kết thúc"> *</span>}
            </td>
            {extra && <td className="mono">{extra.cell(s)}</td>}
            {alphabet.map((a) => <td key={a} className="mono">{cell(s, a)}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
