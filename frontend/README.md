# NFA/DFA Visual Simulator: frontend

React + Vite (JavaScript). Mọi thuật toán nằm ở backend; frontend chỉ gọi API và hiển thị.

## Chạy

```
npm install
cp .env.example .env    # lần đầu
npm run dev             # http://localhost:5173
npm run build           # kiểm tra bản build
```

Backend (thư mục `backend/`) chạy riêng: `uvicorn callclass:app --reload` ở cổng 8000.

## Biến môi trường (`.env`)

| Biến | Mặc định | Ý nghĩa |
|---|---|---|
| `VITE_API_URL` | `http://localhost:8000` | Địa chỉ backend |
| `VITE_MOCK_SIMULATE` | (tắt) | `true` thì `POST /simulate` dùng dữ liệu giả |
| `VITE_MOCK_VALIDATE` | (tắt) | `true` thì `POST /validate` dùng dữ liệu giả |
| `VITE_MOCK_ANALYZE` | (tắt) | `true` thì `POST /analyze` dùng dữ liệu giả |
| `VITE_MOCK_NFA_TO_DFA` | (tắt) | `true` thì `POST /nfa-to-dfa` dùng dữ liệu giả |
| `VITE_MOCK_MINIMIZE` | (tắt) | `true` thì `POST /minimize` dùng dữ liệu giả |

Cờ nào không ghi hoặc khác `true` thì endpoint đó gọi backend thật.
Dữ liệu giả nằm ở `src/api/mock.js`: luôn trả cùng một kết quả, bất kể nhập gì.

Backend làm xong endpoint nào thì đổi cờ của endpoint đó thành `false` trong `.env`.
Hiện tại (`.env.example`): chỉ `/simulate` gọi backend thật, 4 endpoint còn lại dùng dữ liệu giả.

Sửa `.env` xong phải tắt và chạy lại `npm run dev`.

## Thư mục

- `src/api/client.js`: mọi lời gọi API.
- `src/api/mock.js`: dữ liệu giả cố định.
- `samples/`: automaton mẫu (JSON).
- `docs/ui/`: ảnh giao diện tham chiếu.
