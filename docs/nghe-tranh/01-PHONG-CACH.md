# 01 — Phong Cách Tranh (Art Direction)

## Tuyên ngôn

Tranh sơn gouache/watercolor phong cách **sách tranh thiếu nhi hiện đại, ấm áp, giản dị**. Nhân vật tròn trịa, hiền; đọc rõ cả ở kích thước thumbnail trên web; mỗi tranh kể đúng một khoảnh khắc của truyện.

## Palette 7 màu — KHỚP WEB DỰ ÁN (chuẩn tuyệt đối)

| Màu | HEX | Dùng cho | Tỉ lệ gợi ý |
|---|---|---|---|
| Giấy kem | `#FBF3E4` | nền mọi tranh, trời, tường, khoảng trống | ~60% diện tích |
| Mực nâu | `#3E3128` | đường nét, mắt chấm, chi tiết tối, viền mềm | nét chính |
| Đất nung | `#E07856` | vật nổi bật chính: mái nhà, áo nóng, da ấm | ~15% |
| Xanh rêu | `#7FA07C` | lá, cỏ, tre, đồng ruộng, sậy | ~10% |
| Vàng mật | `#F2B950` | nắng, quầng sáng phép màu, tre, lông vịt con | ~10% |
| Xanh trời | `#7FB5C9` | nước, trời, sương, băng, bóng lạnh | ~5% |
| Hồng mọng | `#C96B84` | má hồng, hoa táo, điểm nhấn nhẹ | điểm xuyết |

Quy tắc:

- 1 tranh chỉ nên có **1 màu điểm nhấn mạnh** (đất nung HOẶC hồng mọng), còn lại giữ trầm.
- Không đưa màu ngoài 7 màu vào prompt. Ngoại lệ duy nhất: **trắng kem cho thiên nga** (biến tông của `#FBF3E4`).
- Khi viết prompt luôn ghi **cả HEX + tên màu**: `moss green #7FA07C` — HEX giúp AI bám đúng màu giao diện web.
- Cần màu lạnh hơn (băng, tuyết): dùng biến tông của xanh trời, ghi rõ `pale icy blue derived from #7FB5C9`.

## Nét — hình khối — khuôn mặt

- Nét mềm, mảnh, chỗ dày chỗ mỏng như cọ; **không viền đóng khung cứng**.
- Hình khối: tròn, bầu; không góc nhọn gai góc; chân tay ngắn mập.
- Mặt người (công thức cố định): mắt = chấm đen tròn; má = đốm hồng mọng mềm; mũi = 1 chấm hoặc nét ngắn ngắn; miệng = nét cong đơn. KHÔNG vẽ mũi/chân mông chi tiết thực.
- Mặt động vật: mắt chấm đen + má hồng nhạt (vịt, ngỗng, thiên nga vẫn áp má hồng rất nhạt để giữ chất thiếu nhi).
- Tay người: 5 ngón — sai số ngón tay là lỗi AI phổ biến nhất, đã có sẵn trong NEGATIVE BLOCK.

## Ánh sáng & bóng

- Ánh phẳng + 1 lớp sáng nhẹ, **mặc định từ góc trên-trái** — mọi cảnh cùng hướng trừ khi prompt ghi khác.
- Không bóng đổ cứng, không dải sáng kịch tính.
- "Nắng gắt" thể hiện bằng vàng mật rực + giọt mồ hôi + bầu trời rực nhạt, KHÔNG bằng shadow đen.

## Texture & chất liệu

- Texture giấy kem nhẹ, đều toàn tấm (luôn có trong prompt: `paper texture`).
- Gouache dày nhẹ ở nhân vật chính; watercolor loang mềm ở nền xa.

## Cấm tuyệt đối

- Gradient neon, màu neon/fluorescence, màu chói ngoài palette.
- Bóng đổ cứng, viền đen dày kiểu comic, chất 3D render.
- Chân dung chi tiết thực (nếp da, cơ bắp, khung xương thật).
- Chữ, số, watermark trong tranh.
- Nhân vật người mẫu "hoàn hảo" — nhân vật phải tròn, hơi vụng về, đáng yêu.

## Về cảm hứng (đọc kỹ)

- Chỉ lấy **CẢM HỨNG chung** từ sách tranh cổ điển đã public domain — ví dụ danh mục chung: phong cách sách tranh châu Âu đầu thế kỷ 20 (gouache ấm, bố cục giản dị, nhân vật tròn, khoảng nền rộng).
- **KHÔNG chép tác phẩm cụ thể nào**: không lấy bố cục, không lấy tư thế, không lấy nhân vật của bất kỳ họa sĩ nào, kể cả đã public domain.
- **KHÔNG đưa tên họa sĩ vào prompt** (dù hợp pháp): mô tả bằng thuộc tính (gouache ấm, nét mềm, palette 7 màu…) luôn ổn định và đồng nhất hơn tên style.

## STYLE BLOCK — dán nguyên văn vào MỌI prompt

```
Warm modern children's picture book illustration, gouache and watercolor on textured cream paper, cream background #FBF3E4, soft brush linework in warm brown ink #3E3128, rounded soft shapes, flat gentle lighting from the upper left, simple stylized faces with black dot eyes and rosy pink cheeks #C96B84, limited palette of terracotta #E07856, moss green #7FA07C, honey yellow #F2B950, soft sky blue #7FB5C9, subtle paper grain texture, cozy gentle storybook mood, no harsh outlines, no hard cast shadows, no neon colors.
```

Ghi chú sử dụng:

- Không dịch, không rút gọn, không đổi thứ tự từ — khối này là "chữ ký" của cả bộ tranh.
- Muốn nhấn riêng 1 cảnh (bão tuyết, hoàng hôn): thêm câu vào SCENE BLOCK, không sửa STYLE BLOCK.
- Nếu tranh ra sai màu nhiều lần: dán lại danh sách HEX cuối SCENE BLOCK (`strictly only these palette colors: #FBF3E4 #3E3128 #E07856 #7FA07C #F2B950 #7FB5C9 #C96B84`).
