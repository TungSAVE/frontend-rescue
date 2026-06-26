# Rescue Frontend

Hệ thống cứu hộ, kết nối cứu trợ trong vùng lũ lụt và thiên tai.

## Stack

- Vite + React 18 + TypeScript
- Tailwind CSS + shadcn/ui
- React Router v6
- TanStack Query (React Query)
- Zustand (state global)
- React Hook Form + Zod
- Axios + JWT interceptor
- MSW (Mock Service Worker) — mock API khi BE chưa sẵn sàng
- React Leaflet + OpenStreetMap (phase 3)
- @stomp/stompjs (phase 5)
- Recharts (phase 4)
- Sonner (toast)
- Lucide React (icons)

## Cài đặt

```bash
npm install
```

## Chạy dev (mock mode — không cần BE)

```bash
npm run dev
```

Mặc định MSW sẽ mock toàn bộ API auth. Mở http://localhost:5173.

### Tài khoản demo

| SĐT | Mật khẩu | Vai trò |
|---|---|---|
| 0900000001 | 123456 | Người dân |
| 0900000002 | 123456 | Thành viên nhóm |
| 0900000003 | 123456 | Trưởng nhóm |
| 0900000099 | 123456 | Quản trị viên |

## Chạy với BE thật

Tạo file `.env`:

```
VITE_USE_MOCK=false
```

Mặc định Vite proxy `/api` → `http://localhost:8080`. Đảm bảo BE chạy ở port 8080.

## Build production

```bash
npm run build
```

Output ở `dist/`. Deploy ra Nginx hoặc bất kỳ static host.

## Cấu trúc thư mục

```
src/
├── api/              # Axios client + các API module
├── components/
│   ├── ui/           # shadcn primitives (button, input, card...)
│   ├── layout/       # MainLayout (sidebar + header)
│   └── ProtectedRoute.tsx
├── hooks/            # Custom hooks
├── lib/              # Utilities (cn, format...)
├── mocks/            # MSW handlers
├── pages/
│   ├── auth/         # Login, Register
│   ├── sos/          # Phase 2
│   ├── manager/      # Phase 4
│   └── admin/        # Phase 4
├── stores/           # Zustand stores
├── types/            # TypeScript types theo schema 17 bảng
├── App.tsx
├── main.tsx
└── index.css
```

## Roadmap (8 tuần)

- [x] **Phase 1** (tuần 5): Setup + Auth + Layout + Mock API ← **đang ở đây**
- [ ] **Phase 2** (tuần 5-6): Module SOS (gửi, danh sách, chi tiết)
- [ ] **Phase 3** (tuần 6): Bản đồ Leaflet realtime
- [ ] **Phase 4** (tuần 7): Manager dashboard + Admin
- [ ] **Phase 5** (tuần 7-8): Chat + WebSocket + PWA + Notification

## Setup MSW lần đầu

Sau khi `npm install`, chạy 1 lần:

```bash
npx msw init public/ --save
```

Lệnh này tạo file `public/mockServiceWorker.js`. Không có file này thì MSW không hoạt động.
