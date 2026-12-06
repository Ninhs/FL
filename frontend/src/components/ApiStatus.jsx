// Dòng trạng thái dùng chung cho mọi lời gọi API: đang xử lý / lỗi.
export default function ApiStatus({ loading, slow, error }) {
  if (loading) {
    return (
      <p className="status" role="status">
        Đang xử lý…
        {slow && <span> Lần gọi đầu có thể mất 30–60 giây do máy chủ miễn phí đang ngủ.</span>}
      </p>
    )
  }
  if (error) return <p className="error" role="alert">{error}</p>
  return null
}
