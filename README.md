# HH Desk – Quản lý công việc CTV Tuyển dụng

Web app chạy hoàn toàn trên trình duyệt cho CTV tuyển dụng (headhunter freelance): quản lý job, phễu ứng viên, sàng lọc PDF CV bằng Google Gemini, kho prompt/tin nhắn mẫu và sổ đối soát hoa hồng.

- Không có server, không có tài khoản: **dữ liệu chỉ nằm trên trình duyệt của từng máy** (localStorage).
- Gemini API Key do người dùng tự nhập, chỉ lưu trên máy, không nằm trong file Backup.
- Cài được như ứng dụng (PWA) trên iPhone, Android và Windows; mở được khi không có mạng (trừ các tính năng AI).

## Cài đặt

**iPhone:** mở link bằng **Safari** → nút **Chia sẻ** → **Thêm vào MH chính**. Luôn mở app từ icon (dữ liệu trong tab Safari và trong app là riêng biệt).

**Windows:** mở link bằng **Edge** → biểu tượng **Cài đặt ứng dụng** trên thanh địa chỉ (hoặc menu `…` → Ứng dụng → Cài đặt trang web này dưới dạng ứng dụng).

## Chuyển dữ liệu giữa các máy

Mỗi máy giữ dữ liệu riêng. Bấm **Backup** trên máy cũ (iPhone sẽ mở bảng Chia sẻ → Lưu vào Tệp / gửi Zalo), rồi **Restore** file đó trên máy mới.

## Cập nhật app

Sửa `index.html`, tăng `VERSION` trong `sw.js` (vd `hh-desk-v2`), rồi đẩy lên nhánh `main`. Các máy đã cài sẽ nhận bản mới ở lần mở kế tiếp khi có mạng.

## Cấu trúc

| File | Vai trò |
|---|---|
| `index.html` | Toàn bộ ứng dụng (HTML + Tailwind CDN + JavaScript) |
| `manifest.json` | Thông tin cài đặt PWA (tên, icon, màu) |
| `sw.js` | Service worker: chạy offline, lưu thư viện CDN |
| `icons/` | Icon app |
