# 02 — Character Sheet: Chú Vịt Xấu Xí (Andersen — bản Việt)

> Truyện: quả trứng to nở ra chú vịt xấu xí bị sân farms chọc ghẹo; chú bỏ đi qua đầm hoang, căn nhà xiêu vẹo, mùa đông băng giá — được bác nông dân cứu; sang xuân, chú cúi mình xuống nước và thấy hình phản chiếu một thiên nga.

## Nguyên tắc dùng file này

- **Anchor phrase** (khung code): dán NGUYÊN VĂN vào mọi prompt có nhân vật, kể cả bìa.
- **BẤT BIẾN**: chi tiết bắt buộc có ở mọi cảnh — kiểm tra đầu tiên khi duyệt tranh.
- Trạng thái riêng của từng cảnh viết thêm bằng câu `In this scene: ...` đặt SAU anchor.

## Bối cảnh chuẩn (phải ĐỒNG NHẤT xuyên suốt bộ tranh)

- **Nông trại Bắc Âu** (cảnh 1, 2, 5b): nhà kho gỗ sơn đỏ gạch (đất nung), hàng rào gỗ kem, rơm vàng, cỏ xanh rêu. Cùng một nông trại ở mọi lần xuất hiện.
- **Đầm sậy hoang** (cảnh 3, 6): lau sậy xanh rêu, nước xanh trời tĩnh, sương xanh nhạt, bờ xa mềm.
- **Vườn táo xuân** (cảnh 6): thân táo nâu sẫm, hoa hồng mọng nhạt, cánh hoa rơi trên mặt nước.

---

## CHÚ VỊT XẤU XÍ — nhân vật chính ("the ugly duckling")

**Mô tả VN:** nòng nọc lớn hơn các bạn; lông xám nâu không đều (loang lổ); mỏ xám đậm; chân xám to; cổ dài hơn vịt thường; mắt buồn hiền.

**BẤT BIẾN:** lông xám nâu loang lổ + mỏ xám đậm + kích thước TO HƠN vịt con/bạn cùng lứa.

**Anchor phrase (32 từ):**

```
An awkward young duckling noticeably larger than its siblings, with uneven grayish-brown fluffy feathers, a dark gray bill, oversized gray webbed feet, a slightly longer neck, and gentle sad dark round eyes.
```

**3 góc vẽ:**

- Front: nổi trên nước nhìn thẳng, cổ hơi rụt, lông ngực loang xám-nâu không đều.
- Side: bơi nhẹ, thấy rõ cổ dài hơn và chân xám to khuấy nước.
- Action: nấp trong đám sậy, chỉ lộ đầu + cổ, mắt to buồn.

**Lỗi hay gặp:** AI "tử tế" vẽ chú vàng óng dễ thương đẫy đà — phải luôn giữ `grayish-brown, uneven feathers, larger than the others`; số vịt con trong khung phải đúng 6; mỏ hóa cam (chỉ thiên nga/mẹ vịt mới mỏ cam-vàng).

---

## MẸ VỊT ("the mother duck")

**Mô tả VN:** lông nâu ấm đều tăm tắp; mỏ vàng cam; mắt hiền; dáng ấm áp, hay dang cánh che con.

**BẤT BIẾN:** lông nâu ấm đều + mỏ vàng cam.

**Anchor phrase (31 từ):**

```
A warm motherly duck with smooth even warm-brown feathers, a soft orange-yellow bill, kind caring dark round eyes, and a rounded cozy body, one wing often spread protectively over her ducklings.
```

**3 góc vẽ:**

- Front: ngồi cạnh ổ trứng, đầu ngẩng hiền.
- Side: dẫn đàn đi, cổ giương cao.
- Action: dang một cánh ôm che chú vịt xấu xí.

**Lỗi hay gặp:** lông loang lổ như con của mình; mỏ xám; kích thước tụt nhỏ bằng vịt con.

---

## BẦY VỊT CON ("the six ducklings")

**Mô tả VN:** 6 con vàng bông tua tủa, giống hệt nhau, mỏ cam tí hon, đi sát thành hàng sau mẹ.

**BẤT BIẾN:** luôn đúng 6 con + vàng bông + giống hệt nhau.

**Anchor phrase (26 từ):**

```
Six identical fluffy sunny-yellow ducklings with tiny orange bills, round soft bodies and small dark round eyes, always waddling close together in a neat little row.
```

**Góc vẽ:** hàng dọc theo bờ nước; cụm ăn cạnh mẹ. Ai đếm tranh thấy 5 hoặc 7 con → regenerate (thêm câu `exactly six ducklings, count six`).

---

## THIÊN NGA ("the swans")

**Mô tả VN:** trắng tinh, mỏ cam, cổ cong duyên dáng, dáng lướt nước thanh thản.

**BẤT BIẾN:** trắng tinh + mỏ cam + cổ cong.

**Anchor phrase (31 từ):**

```
An elegant swan with pure white soft feathers, a gracefully curved long neck, an orange bill, a gentle friendly expression and calm serene dark round eyes, gliding on still blue water.
```

**3 góc vẽ:**

- Front: cổ cong chữ S, nhìn thẳng hiền.
- Side: lướt nước, sóng nhẹ.
- Action: cúi đầu xuống sát mặt nước (đúng khoảnh khắc cảnh 6).

---

## SAU KHI HÓA THIÊN NGA — quy tắc giữ "thân quen" (QUAN TRỌNG NHẤT của truyện)

Công thức: **thân mới, mắt cũ**.

- **Điểm nhận diện vàng:** đôi mắt — chấm đen tròn, buồn hiền, GIỐNG HỆT thời chú vịt xấu xí. Mọi tranh có thiên nga mới (phản chiếu ở cảnh 6, thiên nga thật ở cảnh 6b) đều bắt buộc thêm câu:
  `the young swan has the same gentle dark round eyes as the ugly duckling — this is how children recognize him`.
- Có thể giữ thêm 1 thói quen: cúi đầu, cổ hơi rụt — ghi `still bows his head a little shyly`.
- KHÔNG giữ lông xám (kết truyện là hóa trắng tinh — đúng anchor thiên nga).
- KHÔNG thêm vương miện, ngôi sao, sparkles lòe loẹt — phép màu phải im lặng, ấm, không chói.

## Nhân vật phụ (mô tả inline trong SCENE BLOCK, không cần anchor)

- **Hai chú ngỗng trời (cảnh 3):** giống hệt nhau, lông xám tro nhạt, mỏ cam, nghiêng đầu cười khúc khích, ngộ nghĩnh.
- **Chó săn (cảnh 3):** nâu, tai cụp, chân dài, phóng ngang qua, mõm sát chú vịt nhưng không cắn.
- **Bà lão (cảnh 4):** nhỏ, kính tròn, khăn quàng nâu, đan len bên đèn dầu.
- **Mèo nhà (cảnh 4):** đen trắng, ưỡn mình trên ghế đẩu.
- **Gà mái (cảnh 4):** nâu đỏ tròn trịa, đứng trên bàn.
- **Bác nông dân (cảnh 5, 5b):** râu bạc, áo nâu ấm, guốc gỗ, động tác dịu dàng.
- **Trẻ em (cảnh 6):** 2 đứa mặt tròn, áo kem/đỏ nhạt, ném bánh mì từ bờ.

## PROMPT: CHARACTER SHEET ẢNH (chạy TRƯỚC khi làm 7 cảnh)

```
[STYLE BLOCK]
Warm modern children's picture book illustration, gouache and watercolor on textured cream paper, cream background #FBF3E4, soft brush linework in warm brown ink #3E3128, rounded soft shapes, flat gentle lighting from the upper left, simple stylized faces with black dot eyes and rosy pink cheeks #C96B84, limited palette of terracotta #E07856, moss green #7FA07C, honey yellow #F2B950, soft sky blue #7FB5C9, subtle paper grain texture, cozy gentle storybook mood, no harsh outlines, no hard cast shadows, no neon colors.

[CHARACTER BLOCK]
CHARACTERS (in order of importance):
1. THE UGLY DUCKLING — An awkward young duckling noticeably larger than its siblings, with uneven grayish-brown fluffy feathers, a dark gray bill, oversized gray webbed feet, a slightly longer neck, and gentle sad dark round eyes.
2. THE MOTHER DUCK — A warm motherly duck with smooth even warm-brown feathers, a soft orange-yellow bill, kind caring dark round eyes, and a rounded cozy body, one wing often spread protectively over her ducklings.
3. THE SIX DUCKLINGS — Six identical fluffy sunny-yellow ducklings with tiny orange bills, round soft bodies and small dark round eyes, always waddling close together in a neat little row.
4. THE SWAN — An elegant swan with pure white soft feathers, a gracefully curved long neck, an orange bill, a gentle friendly expression and calm serene dark round eyes, gliding on still blue water.

[SCENE BLOCK]
SCENE: Character reference sheet page on a plain cream background, no scenery. Shown side by side at consistent relative sizes: the mother duck; the six ducklings in one row; the ugly duckling standing a little apart, clearly larger and grayish-brown; and the swan, the largest, with the same gentle dark round eyes as the ugly duckling. Along the bottom edge, a horizontal strip of seven round color swatches: #FBF3E4, #3E3128, #E07856, #7FA07C, #F2B950, #7FB5C9, #C96B84. Clean, evenly lit, like a picture book model sheet.

[NEGATIVE BLOCK]
NEGATIVE: no text, no watermark, no extra limbs, consistent character design, same character sheet, children book illustration, soft edges, paper texture.
Aspect ratio 4:3.
```

Nếu tấm chung ra tệ: tách từng nhân vật 1 tấm turnaround — thay SCENE BLOCK bằng:

```
SCENE: Single character turnaround sheet on plain cream background: full body front view on the left, side view in the middle, one action pose on the right, three versions of the same identical character. No scenery, evenly lit.
```

(rồi thay [CHARACTER BLOCK] bằng anchor của đúng nhân vật đó — riêng bầy vịt con luôn giữ đủ 6 con trong mỗi góc).
