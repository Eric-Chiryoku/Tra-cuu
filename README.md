# Tra cứu thiết bị nhà ga Long Thành (bản app điện thoại / PWA)

Trang web tra cứu thiết bị (BHS, thang, ASE gồm PBB 3D và VDGS, điện, HVAC), đóng gói để chạy trên GitHub Pages và cài lên màn hình chính điện thoại như một app, dùng được cả khi không có mạng.

## Đưa lên GitHub Pages

1. Tạo repository mới trên GitHub, ví dụ `tra-cuu-long-thanh`. Nên để **Private** nếu dùng gói GitHub có hỗ trợ Pages cho repo private. Với tài khoản miễn phí, Pages chỉ chạy với repo **Public** và ai có link đều xem được.
2. Đưa toàn bộ nội dung thư mục này lên nhánh `main`. Thư mục nặng khoảng 150 MB, nên dùng Git hoặc GitHub Desktop thay vì kéo thả trên web (web chỉ nhận tối đa 100 file mỗi lần).
   ```
   git init && git add . && git commit -m "Tra cứu thiết bị"
   git branch -M main
   git remote add origin https://github.com/<tài-khoản>/tra-cuu-long-thanh.git
   git push -u origin main
   ```
3. Vào **Settings → Pages**, mục Source chọn **Deploy from a branch**, nhánh `main`, thư mục `/ (root)`, bấm Save.
4. Đợi 1–2 phút, trang có địa chỉ `https://<tài-khoản>.github.io/tra-cuu-long-thanh/`.

## Cài lên điện thoại

- **iPhone (Safari):** mở địa chỉ trên → nút Chia sẻ → **Thêm vào MH chính**.
- **Android (Chrome):** mở địa chỉ trên → menu ⋮ → **Cài đặt ứng dụng** (hoặc Thêm vào màn hình chính).

App mở toàn màn hình, có biểu tượng riêng.

## Dùng offline

- Lần mở đầu tiên, app tự lưu trang, dữ liệu tra cứu (data/), mô hình 3D PBB và VDGS.
- Bản vẽ mặt bằng và ảnh được lưu dần khi xem. Muốn lưu hết một lần, bấm nút **⬇ Tải bản vẽ để dùng offline** ở góc dưới trái (khoảng 130 MB, nên dùng Wi‑Fi).
- Khi có mạng, trang và dữ liệu luôn lấy bản mới nhất.

## Cập nhật nội dung

1. Sửa hoặc thay file (ví dụ `data/devices.json`, ảnh trong `maps/`).
2. Mở `sw.js`, đổi dòng `const VERSION = '...'` sang giá trị mới (ví dụ `v2-2027-01-05`).
3. Commit và push. Điện thoại sẽ nhận bản mới ở lần mở có mạng tiếp theo.
4. Nếu thêm hoặc bớt file trong `maps/`, `thang/`, `gate/`, `pbb3d/img/`, cập nhật danh sách `assets.json` (danh sách file cho nút tải offline).

## Cấu trúc

| Thư mục / file | Nội dung |
|---|---|
| `index.html` | Trang chính |
| `data/` | Dữ liệu tra cứu (JSON) |
| `maps/`, `thang/`, `gate/` | Bản vẽ mặt bằng |
| `ase/` | VDGS, ảnh sân đỗ |
| `pbb3d/` | Bản đồ PBB, mô hình 3D cầu dẫn |
| `vendor/three/` | Thư viện three.js 0.160 (MIT), để 3D chạy offline |
| `manifest.webmanifest`, `icons/` | Thông tin app, biểu tượng |
| `sw.js`, `assets.json` | Service worker cho chế độ offline |
| `.nojekyll` | Để GitHub Pages phục vụ nguyên trạng |
