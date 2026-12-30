# Măng Tre — Tủ truyện cổ tích & thiếu nhi

Web + app (PWA cài được) đọc truyện cổ tích và truyện thiếu nhi, kể lại bằng **văn phong Leoz-Studio**.
Mỗi truyện có **bản gốc đặt cạnh bản Leoz-Studio** để so sánh từng câu, minh họa **vẽ tay dạng vec-tơ (SVG)** với nhân vật đồng nhất từ đầu đến cuối.

## Chạy

- Double-click `start.bat` (mở sẵn browser), hoặc:
- `node server.mjs` → mở `http://localhost:8147`
- Cài làm app: menu browser → "Cài ứng dụng" (PWA, có service worker chạy offline sau lần đầu).

## Cấu trúc

```
server.mjs              máy chủ tĩnh nhỏ (không cần npm install)
start.bat               khởi động 1-cú-click
public/                 web (index, story, styles.css, app.js, sw.js, manifest)
public/assets/art/      tranh SVG vẽ tay — 1 bìa + 6 cảnh mỗi truyện
data/index.json         danh sách truyện
data/stories/*.json     nội dung truyện: original + Leoz-Studio (cảnh, tranh, chú thích)
docs/
  VAN-PHONG-LEOZ-STUDIO.md   quy tắc văn phong Leoz-Studio (10 luật + quy trình viết lại)
  nghe-tranh/              hệ thống tranh: character sheet + prompt Gemini + checklist
```

## Truyện tranh (sách tranh từng trang)

- Mở `truyen-tranh.html?slug=<slug>` — bìa → từng cảnh một tranh + chữ → trang kết; ← → / nút / vuốt để lật trang.
- Trang tự **ưu tiên PNG Gemini** (`public/assets/art-gemini/<tên>.png`) nếu có, không thì dùng tranh SVG vẽ tay.

## Sinh tranh thật bằng Gemini (nano banana)

1. Lấy API key tại https://aistudio.google.com/apikey
2. Dán key vào file `E:\truyen-thieunhi\.gemini-key` (hoặc set biến môi trường `GEMINI_API_KEY`)
3. Chạy: `node tools/generate-art.mjs` (cả 2 truyện) hoặc `node tools/generate-art.mjs cay-tre` (1 truyện)

Script tự làm đúng quy trình chống lệch nhân vật: **generate character sheet trước → đính sheet làm ảnh tham chiếu vào mọi prompt cảnh**; palette 7 màu khoá cứng trong STYLE BLOCK, cấm chữ/nước trong tranh, 4:3, chờ 60s nếu bị giới hạn tốc độ free-tier. Bộ prompt chi tiết hơn (tiếng Việt) để dùng thủ công nằm ở `docs/nghe-tranh/`.

## Thêm truyện mới

1. Tạo `data/stories/<slug>.json` theo mẫu 2 file sẵn có (gồm `original` và `Leoz-Studio`).
2. Thêm slug vào `data/index.json`.
3. Vẽ tranh `public/assets/art/<slug>-cover.svg` và `<slug>-s1..s6.svg`
   (nhân vật dựng lại từ cùng bộ hình trong các file sẵn có để giữ đồng nhất).
4. Muốn tranh "thật" bằng Gemini: xem `docs/nghe-tranh/00-TRINH-TU-LAM-TRANH.md` — prompt từng cảnh đã soạn sẵn ở `03-PROMPT-GEMINI-*.md`.

## Bản quyền

- Chỉ dùng cốt truyện **public domain** (dân gian truyền miệng; Andersen bản in 1888).
- Bản Leoz-Studio là văn bản **viết mới hoàn toàn**, không sao chép bất kỳ bản in/NXB nào.
- Tranh SVG tự vẽ, phong cách sách tranh gouache phẳng, palette 7 màu riêng của dự án.
