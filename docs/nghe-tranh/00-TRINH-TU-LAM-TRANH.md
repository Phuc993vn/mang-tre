# 00 — Quy Trình Làm Tranh Minh Họa (6 Bước)

> Hệ thống tranh cho web truyện cổ tích & thiếu nhi. Dùng khi generate ảnh bằng extension Gemini (nanobanana).
> Tài liệu này là "cẩm nang vận hành" — prompt sẵn ở file `03-PROMPT-GEMINI-*.md`, tiêu chuẩn ở `01`, nhân vật ở `02`, kiểm tra ở `04`.

## Vì sao cần quy trình

Mỗi lần generate là một lần vẽ lại từ đầu: **AI không nhớ nhân vật của lần trước**. Ba công cụ duy nhất giữ sự đồng nhất cả bộ tranh:

1. **Anchor phrase** — chuỗi mô tả nhân vật cố định 25–40 từ tiếng Anh, dán NGUYÊN VĂN vào mọi prompt.
2. **Ảnh character sheet** — generate trước, đính kèm làm ảnh tham chiếu ở mọi cảnh.
3. **STYLE BLOCK cố định** — mở đầu mọi prompt bằng đúng một khối mô tả phong cách.

Chưa chốt nhân vật mà đã vẽ cảnh = vẽ lại cả bộ. Sửa 1 nhân vật rẻ hơn vẽ lại 10 cảnh.

## 6 bước

| Bước | Việc cần làm | File tham chiếu |
|---|---|---|
| 1 | Character sheet TRƯỚC (bản chữ) | `02-NHAN-VAT-*.md` |
| 2 | Chốt anchor phrase từng nhân vật | `02-NHAN-VAT-*.md` |
| 3 | Ghép prompt cảnh = 4 khối | `01` + `03` |
| 4 | Generate character sheet ẢNH trước, dùng làm reference | mục Bước 4 bên dưới |
| 5 | Kiểm checklist 12 điểm | `04-KIEM-TRA-TRANH.md` |
| 6 | Regenerate cảnh fail (đúng cách) | `04-KIEM-TRA-TRANH.md` |

### Bước 1 — Character sheet trước khi vẽ bất kỳ cảnh nào

- Mở/soạn file `02-NHAN-VAT-<tên-truyện>.md`. Mỗi nhân vật phải có: mô tả tiếng Việt, danh sách BẤT BIẾN, anchor phrase tiếng Anh, 3 góc vẽ.
- Bất biến là 3–4 chi tiết bắt buộc xuất hiện ở mọi cảnh (VD: Khoai = áo nâu + khăn rằn + mặt tròn hiền). Đây là thứ kiểm tra đầu tiên khi duyệt tranh.

### Bước 2 — Chốt anchor phrase

- Anchor phrase đã viết sẵn trong file 02, nằm trong khung code để copy.
- Quy tắc: **dán nguyên văn, không thêm bớt sửa từ**. Sửa anchor = mọi cảnh đã có nhân vật đó lệch theo.
- Cảm xúc/hành động của riêng cảnh (bất ngờ, ướt mồ hôi, quỳ xuống…) viết THÊM SAU anchor bằng câu `In this scene: ...` — không đụng vào phần ngoại hình.

### Bước 3 — Mỗi prompt cảnh = 4 khối cố định

```
[STYLE BLOCK]      → nguyên văn từ 01-PHONG-CACH.md, giống hệt mọi prompt
[CHARACTER BLOCK]  → anchor phrase từng nhân vật, liệt kê THEO THỨ TỰ xuất hiện/độ quan trọng
[SCENE BLOCK]      → 1 hành động chính rõ ràng + bối cảnh + thời điểm sáng + cảm xúc + bố cục (ai ở đâu, nhìn đâu)
[NEGATIVE BLOCK]   → nguyên văn chuẩn (xem dưới) + dòng Aspect ratio 4:3.
```

NEGATIVE BLOCK chuẩn (không đổi giữa các cảnh):

```
NEGATIVE: no text, no watermark, no extra limbs, consistent character design, same character sheet, children book illustration, soft edges, paper texture.
Aspect ratio 4:3.
```

### Bước 4 — Character sheet ảnh trước, rồi mới đến cảnh

1. Chạy prompt "CHARACTER SHEET" ở cuối file 02 tương ứng → được 1 tấm gồm mọi nhân vật chính + dải swatch màu.
2. Duyệt tấm này KỸ NHẤT — mọi lỗi nhân vật phải sửa ở đây, đừng để lộ sang cảnh.
3. Khi generate từng cảnh: **đính kèm ảnh character sheet** vào hội thoại, thêm dòng đầu prompt:
   `Use the attached character sheet as the exact character reference for identity, proportions and colors.`
4. Khi 1–2 cảnh đã duyệt, có thể đính thêm tranh đã duyệt làm mẫu phong cách, kèm câu:
   `Match the style of the attached approved illustration; do not copy its composition.`

### Bước 5 — Kiểm checklist

Mở `04-KIEM-TRA-TRANH.md`, đặt tranh mới cạnh character sheet + 2 tranh đã duyệt, soi 12 điểm. Chỉ tranh đạt 12/12 mới đưa vào web.

### Bước 6 — Regenerate đúng cách

- **Giữ nguyên prompt cũ**, chỉ THÊM 1 câu sửa sai cụ thể: `keep the blue-black checkered scarf on his head`, `hands with exactly five fingers each`.
- Một lần chỉ sửa 1 lỗi — sửa 2 lỗi cùng lúc thì không biết lỗi nào sinh lỗi mới.
- Sai cùng một thứ ≥ 4 lần: dừng, quay lại Bước 4 (làm lại character sheet hoặc đổi ảnh tham chiếu), rồi mới quay lại cảnh.
- Không viết lại prompt theo cách khác — phong cách sẽ trôi.

## Hướng dẫn dùng với Gemini / extension nanobanana

- **Prompt tiếng Anh** cho mọi cảnh, kể cả truyện Việt. Tên riêng viết không dấu: `Khoai`, `But`. Không đưa dấu tiếng Việt vào prompt ảnh.
- **Aspect ratio 4:3**: ghi `Aspect ratio 4:3.` ở cuối mọi prompt; nếu extension có ô cấu hình tỉ lệ, chọn 4:3 ở đó luôn.
- **Luôn mở đầu bằng đúng STYLE BLOCK** nguyên văn — không dịch, không rút gọn, không đổi thứ tự từ.
- **Liệt kê thứ tự nhân vật**: dùng nhãn `CHARACTERS (in order of appearance): 1. ... 2. ...` — nhân vật chính đứng đầu, AI sẽ phân bổ tỉ trọng và vị trí đúng.
- **Mỗi truyện 1 hội thoại (chat) riêng** trong Gemini — tránh ảnh tham chiếu của truyện này lẫn sang truyện khác.
- **Sinh 2–4 phương án mỗi cảnh**, chọn tấm khớp nhất. Ước lược: chọn tấm ĐÚNG NHÂN VẬT nhất trước (mặt/đồ/số chi tiết), phong cách lệch nhẹ còn cứu được bằng STYLE BLOCK, mặt sai thì phải vẽ lại.
- **Đặt tên file chuẩn** ngay khi lưu:
  - `cay-tre-00-cover.png`, `cay-tre-c1.png` … `cay-tre-c6.png`
  - `chu-vit-00-cover.png`, `chu-vit-c1.png` … `chu-vit-c6.png`
  - Kèm file `.txt` cùng tên chứa đúng prompt đã dùng — để reproduce khi cần.
- **Chữ tiêu đề do web chèn bằng CSS** — tranh luôn `no text`; bìa chừa sẵn khoảng nền kem 1/3 trên (đã ghi trong prompt bìa).

## Làm truyện mới (tóm tắt 3 việc)

1. Copy khung file `02-NHAN-VAT-*.md` → viết character sheet truyện mới, giữ đúng cấu trúc (bất biến + anchor 25–40 từ + 3 góc vẽ).
2. Copy khung file `03-PROMPT-GEMINI-*.md` → soạn bìa + 6 cảnh theo đúng 4 khối.
3. Chạy bước 1 → 6 của quy trình này.
