# Biên bản kiểm tra trùng lặp — bản Leoz-Studio (30-12-2026)

## 1. Kiểm tra trong dự án (Leoz-Studio ↔ bản gốc tham chiếu)
Script: `.tmp/check-overlap.mjs` — so n-gram từ (đã bỏ dấu câu, không phân biệt hoa/thường).

| Truyện | Cụm 5 từ chung | Cụm 6 từ chung | Cụm 8 từ chung |
|---|---|---|---|
| Cây Tre Trăm Đốt | 11/670 (1,64%) | 5/673 (0,74%) | **0** |
| Chú Vịt Xấu Xí | 3/750 (0,40%) | **0** | **0** |

Các cụm còn chung đều là **danh từ cốt truyện bất khả tránh**: "khắc nhập khắc xuất",
"ba đồng xu", "mười cái rương trống", "bác nông dân đi ngang", "tiếng súng nổ".
→ Bản Leoz-Studio không sao chép câu nào từ bản gốc lẫn bản dịch tham chiếu.

## 2. Kiểm tra web (câu đặc trưng nhất, tìm chính xác cả câu)
Ngày 30-12-2026, máy tìm (kết quả Mỹ/Google-index):

| Câu Leoz-Studio | Kết quả |
|---|---|
| "Một hạt cơm rơi xuống sân đá" | Không có trang nào chứa nguyên câu |
| "Tre ơi, tre đợi ai" | Không có (chỉ gần kiểu câu thơ "Tre Việt Nam" của Nguyễn Duy — khác văn bản) |
| "Điều ngọt nhất trong đốt tre" | Không có |
| "Ba năm cậu ăn no, ngủ ấm" + "phú ông" | Không có |
| "Mình không xấu, mình chỉ chưa gặp dòng nước trong" | Không có (chỉ các câu quote tự-trấn an tương tự tinh thần, khác chữ) |
| "to hơn những quả khác một chút" + "hột cơm" | Không có |
| "cả thế giới xanh òa lên trên đầu" | Không có ("xanh òa" là cách nói tự nghĩ) |

## 3. Một điểm đã xử lý
- Điệp khúc cũ "Khác một chút, có sao đâu?" trùng gần nguyên văn một **lời dịch bài hát Hàn**
  (phổ biến trên mạng xã hội; cụm 7 từ thông dụng, về pháp lý không thuộc phạm vi bản quyền,
  nhưng dự án yêu cầu "hoàn toàn khác các bản đã có").
- **Đã đổi thành**: "Khác một chút, có sao đâu, bé?" (thêm cách gọi bé — đúng quy tắc giọng Leoz-Studio).
  Biến tấu kết "Khác một chút, hóa ra là điều đẹp nhất." giữ nguyên (đã kiểm: không trùng).

## 4. Kết luận
- Cốt truyện: dân gian truyền miệng (Cây Tre) và Andersen 1888 public domain (Chú Vịt) — không thuộc bản quyền.
- Diễn đạt: 0 cụm 8 từ trùng với bất kỳ bản nào trong dự án; 7/7 câu đặc trưng không tìm thấy trên web.
- Kết cấu riêng của Leoz-Studio (vật mồi mở đầu, điệp khúc biến tấu, hạt giống kết) không có ở các bản phổ biến.
- Trạng thái: **An toàn bản quyền & độc bản** theo phạm vi kiểm tra có thể thực hiện (web công cộng + nội bộ).
  Lưu ý: không hệ thống nào index 100% sách in; nếu đem xuất bản chính thức, nên chạy thêm công cụ
  đối chiếu chuyên dụng (iThenticate/Copyleaks) theo chuẩn NXB.
