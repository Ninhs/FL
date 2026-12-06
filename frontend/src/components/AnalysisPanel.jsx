import ApiStatus from './ApiStatus.jsx'

// Hiện kết quả /analyze. api: kết quả của useApi(analyze); onRerun: gọi lại.
export default function AnalysisPanel({ api, onRerun, start }) {
  const { data } = api
  return (
    <section className="card">
      <div className="card-head">
        <h2>Phân tích</h2>
        <button className="btn" onClick={onRerun} disabled={api.loading}>Phân tích lại</button>
      </div>
      <ApiStatus {...api} />
      {data && !api.loading && (
        <div className="analysis">
          <div className="box dead">
            <span>Dead state</span>
            <strong>{data.dead.length ? <span className="mono">{data.dead.join(', ')}</span> : 'không có'}</strong>
            <small>Không tới được trạng thái kết thúc nào</small>
          </div>
          <div className="box unreachable">
            <span>Unreachable state</span>
            <strong>{data.unreachable.length ? <span className="mono">{data.unreachable.join(', ')}</span> : 'không có'}</strong>
            <small>Không đi tới được từ {start || 'trạng thái bắt đầu'}</small>
          </div>
        </div>
      )}
    </section>
  )
}
