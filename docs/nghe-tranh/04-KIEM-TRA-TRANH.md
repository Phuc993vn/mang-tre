# 04 — Checklist 12 Điểm Trước Khi Nhận Tranh

## Cách dùng

Mở tranh mới **cạnh character sheet + 2 tranh đã duyệt** (đặt thumbnail sát nhau). Soi 12 điểm theo thứ tự, đánh PASS/FAIL từng dòng. Chỉ tranh đạt **12/12** mới đưa vào web. Mỗi điểm FAIL → xử lý theo bảng ở dưới → regenerate → soi lại từ đầu.

## 12 điểm kiểm tra

| # | Tiêu chí | Cách kiểm nhanh |
|---|---|---|
| 1 | **Cùng nhân vật qua mọi cảnh** (mặt, quần áo, màu) | So trực tiếp với character sheet + cảnh kề trước: Khoai phải vẫn mặt tròn hiền, áo nâu vá, khăn rằn; chú vịt xấu xí vẫn xám nâu loang lổ, mỏ xám. Lướt nhanh cả dãy thumbnail — nếu "không nhận ra ngay là cùng người" → FAIL. |
| 2 | **Số ngón tay/chân đúng** | Người: đúng 5 ngón mỗi tay (đếm chậm vùng tay). Vịt/ngỗng/thiên nga: 3 ngón có màng, chân không chia 4 ngón như gà. |
| 3 | **Phụ kiện không biến mất** | Đối chiếu danh sách bất biến file 02: khăn rằn xanh đen (Khoai), nhẫn vàng (phú ông), gậy trúc (Bụt), dép mộc, mỏ vàng cam (mẹ vịt)… |
| 4 | **Hướng sáng nhất quán mỗi cảnh** | Mặc định: sáng từ trên-trái. Soi vệt sáng trên má/vai nhân vật và hướng sáng của nền — mọi vật trong 1 tranh phải chung 1 hướng. |
| 5 | **Palette đúng 7 màu chính** | Dùng color picker (PowerToys Color Picker) lấy 4–5 vùng: chỉ được rơi vào `#FBF3E4 #3E3128 #E07856 #7FA07C #F2B950 #7FB5C9 #C96B84` ± sai số nhẹ; màu fluorescence/xanh magenta chói → FAIL. |
| 6 | **Kích thước tương đối nhân vật ổn định** | Khoai ~15 tuổi: thấp hơn phú ông gần 1 đầu nhưng không bé như trẻ con. Mẹ vịt lớn hơn vịt con ~2 lần. Chú vịt xấu xí: to hơn vịt con ~1,5 lần, nhỏ hơn thiên nga trưởng thành. Thiên nga non (6b) nhỏ hơn 3 thiên nga trưởng thành. |
| 7 | **Không chữ trong tranh** | Zoom 4 góc + chính giữa; bắt cả chữ mờ, nét nguệch ngoạc giống chữ, "chữ trên rương/tờ giấy". |
| 8 | **Không watermark** | Kiểm 4 góc + chính giữa; cảnh giác với các mảng chữ ký nhỏ, logo mờ, hoa văn lặp bất thường. |
| 9 | **Emotion khớp cảnh** | Đối chiếu mood ghi trong prompt: cảnh 5 Cây Tre = hụt hẫng dí dỏm (không sợ hãi/khóc gào); cảnh 2 Chú Vịt = buồn nhưng mắt hiền (không tỏa rét kinh dị); cảnh 6 Chú Vịt = phép màu im lặng (không lấp lánh lòe loẹt). |
| 10 | **Bối cảnh đồng nhất** | Cùng nông trại (nhà kho đỏ + rào kem), cùng mép bờ tre, cùng đầm sậy, cùng vườn táo qua các cảnh — so kiểu nhà, hàng rào, gốc cây. |
| 11 | **Cạnh nét mềm** | Không viền đen dày cứng, không nét vector sắc như đồ họa phẳng kỹ thuật, không "đường viền kép". |
| 12 | **Có texture giấy** | Phóng to vùng nền: thấy grain kem nhẹ đều. Nền trơn trệt như photo → FAIL. |

## Khi FAIL — xử lý theo loại lỗi

Nguyên tắc chung (xem `00-TRINH-TU-LAM-TRANH.md` bước 6): **giữ nguyên prompt cũ + đính kèm character sheet + thêm đúng 1 câu sửa**, một lần chỉ sửa 1 lỗi.

| Lỗi | Câu thêm vào prompt (English) |
|---|---|
| Nhân vật lệch (mặt/đồ/sắc thái) | `Use the attached character sheet as the exact character reference for identity, proportions and colors.` + `keep the blue-black checkered scarf visible on his head` (đổi đúng chi tiết bị sai) |
| Mất phụ kiện | `the gold ring must be clearly visible on his finger` / `keep the slim bamboo staff in his hand` |
| Ngón tay/chân sai | `hands with exactly five fingers each` / `duck feet show three webbed toes` |
| Chữ lọt vào tranh | thêm vào NEGATIVE: `no letters, no numbers, no typography` |
| Màu lệch palette | dán cuối SCENE BLOCK: `strictly only these palette colors: #FBF3E4 #3E3128 #E07856 #7FA07C #F2B950 #7FB5C9 #C96B84` |
| Ánh sáng lệch hướng | nhắc lại: `flat gentle lighting from the upper left` |
| Số lượng sai (vịt con, đốt tre, thiên nga) | `exactly six identical yellow ducklings, count them` / `only one segment glows` |
| Bối cảnh không khớp cảnh trước | đính kèm 1 tranh đã duyệt + `same farmyard/bamboo grove as the reference image, do not change the buildings` |
| Emotion sai | `his face shows comic disappointment, not fear` (mô tả đúng emotion cần) |
| Nét cứng / mất texture | nhắc lại: `soft brush edges, visible paper grain texture` |

## Nguyên tắc regenerate

1. **1 lần 1 sửa** — không bao giờ sửa 2 thứ cùng lúc.
2. Giữ nguyên phần còn lại của prompt (đặc biệt STYLE BLOCK và anchor).
3. Cùng 1 lỗi sai ≥ 4 lần liên tiếp: dừng regenerate, quay lại **Bước 4** của workflow — làm lại ảnh character sheet hoặc đổi ảnh tham chiếu, rồi mới làm lại cảnh.
4. Sau mỗi lần regenerate: soi lại đầy đủ 12 điểm (ảnh mới có thể phạm lỗi mới ở điểm khác).
5. Lỗi **chỉ lệch màu nhẹ 5–10%**: cân nhắc chỉnh hậu kỳ (saturation/curves) nhanh hơn regenerate — nhưng hậu kỳ chỉ dùng cho màu, không dùng để xóa chữ/vẽ thêm chi tiết.
6. Luôn lưu prompt đã dùng vào `.txt` cùng tên file ảnh — để reproduce và để biết phiên bản nào đã chạy.

## Sổ duyệt tranh (log tối thiểu)

| File | Ngày | Prompt (# lần chạy) | Điểm FAIL | Lỗi chính | Hành động |
|---|---|---|---|---|---|
| cay-tre-c3.png | … | v2 | #3, #7 | mất gậy trúc, chữ mờ góc phải | thêm câu phụ kiện + no letters, regenerate |

Ghi 1 dòng mỗi lần duyệt — tới cuối bộ tranh sẽ biết lỗi lặp lại nhiều nhất để sửa ngay ở truyện sau.
