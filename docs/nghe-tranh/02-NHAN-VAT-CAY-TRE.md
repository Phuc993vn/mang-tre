# 02 — Character Sheet: Cây Tre Trăm Đốt (truyện dân gian Việt Nam)

> Truyện: chàng Khoai làm công cho phú ông 3 năm, được 3 xu và một nắm cơm. Ông Bụt (cải trang ăn mày) nhận lòng tốt của Khoai, chỉ cho cây tre trăm đốt chứa vàng. Phú ông đem vàng sang đổi, hô thần chú mà tre im lặng — vàng mất, tre về tay kẻ hiền lành.
>
> Trong bộ 7 tranh, Bụt xuất hiện ở cảnh 2 (cải trang) và cảnh 3 (hiện nguyên hình) — thiết kế phải đồng nhất cả hai lần.

## Nguyên tắc dùng file này

- **Anchor phrase** (khung code): dán NGUYÊN VĂN vào mọi prompt có nhân vật, kể cả bìa.
- **BẤT BIẾN**: 3 chi tiết bắt buộc có ở mọi cảnh — đây là thứ kiểm tra đầu tiên khi duyệt tranh (mục 3 và 1 của checklist).
- Trạng thái riêng của từng cảnh viết thêm bằng câu `In this scene: ...` đặt SAU anchor.

---

## KHOAI — nhân vật chính ("the farm boy Khoai")

**Mô tả VN:** chàng trai làm công ~15 tuổi, gầy mà khỏe; áo nâu vai vá; khăn rằn xanh đen quấn đầu; mặt tròn hiền; mắt đen to; tóc đen ngắn; đi đất; thường mang gậy/gánh tre.

**BẤT BIẾN:** áo nâu vai vá + khăn rằn xanh đen + mặt tròn hiền (mắt đen to).

**Anchor phrase (37 từ):**

```
A kind-faced 15-year-old Vietnamese farm boy, thin but strong, round face with big black dot eyes and short black hair, rosy cheeks, always wearing a patched earth-brown shirt and a blue-black checkered scarf on his head, barefoot.
```

**3 góc vẽ (dùng khi tạo character sheet ảnh):**

- Front: đứng thẳng nhìn khán giả, hai tay tựa gậy tre đặt xuống đất, chân trần, cười nhẹ — ảnh chuẩn nhận diện.
- Side: dáng đi bên bờ ruộng, gánh tre trên vai với hai thùng nước, mắt nhìn phía trước.
- Action: quỳ một gối, hai tay đưa nắm cơm lá chuối về phía ông lão.

**Phụ kiện theo cảnh (KHÔNG thuộc bất biến):** gánh tre + 2 thùng nước (cảnh 1); nắm cơm lá chuối + 3 đồng xu đồng (cảnh 2); bát cơm nóng (cảnh 6).

**Lỗi hay gặp:** rơi khăn rằn; áo hóa xanh/đỏ; mặt già đi như chú bé 30 tuổi; thêm giày — cả 4 lỗi đều phải regenerate.

---

## BỤT — ông lão hiện ra giúp Khoai ("the old sage But")

**Mô tả VN:** ông lão râu tóc bạc trắng; áo cà sa vàng cam khoác ngoài áo nâu trong; dép mộc; cầm gậy trúc; cười hiền, mắt cong.

**BẤT BIẾN:** tóc râu bạc + áo vàng cam (gậy trúc gần như luôn có).

**Anchor phrase (37 từ):**

```
A gentle elderly Vietnamese sage with long white hair and a flowing white beard, warm smiling eyes, wearing a saffron yellow-orange cassock robe draped over a simple brown inner shirt, wooden clogs, carrying a slim bamboo staff.
```

**3 góc vẽ:**

- Front: đứng chống gậy trúc, cười, vạt áo cà sa buông thẳng.
- Side: bước đi nhẹ như lướt, tay áo và râu bay nhẹ về phía sau.
- Action: giơ gậy trúc chỉ về phía bụi tre, đầu gậy lóe ánh vàng mật.

**Cải trang cảnh 2 (quan trọng):** vẫn giữ râu tóc bạc trắng; mặc áo choàng nâu rách phủ ngoài, chỉ HÉ một góc áo vàng cam bên trong + đặt bát ăn mày cạnh — để người đọc nhỏ nhận ra "ông lão này là Bụt". Ghi trong prompt: `disguised as a poor beggar in a tattered dusty brown cloak, only his long white beard and a small glimpse of yellow-orange robe underneath showing`.

**Lỗi hay gặp:** râu hóa đen/nâu; cà sa hóa đỏ (lẫn với đồ phú ông); mất gậy trúc; già lùn đi.

---

## PHÚ ÔNG — nhân vật phản diện dí dỏm ("the rich landlord")

**Mô tả VN:** trùm tròn béo; áo lụa đỏ tía; khăn lục bình (khăn vấn nhọn màu tím); bụng to ạo; mắt híp tham; ngón tay bệu đeo nhẫn vàng.

**BẤT BIẾN:** đồ đỏ tía + bụng to + nhẫn vàng.

**Anchor phrase (34 từ):**

```
A fat round wealthy Vietnamese landlord with a big round belly, greedy narrow squinting eyes, wearing a bright red-purple silk robe and a pointed purple head scarf, a gold ring on his plump finger.
```

**3 góc vẽ:**

- Front: đứng chống hông, tay kia xoa bụng, cười tham, mắt híp.
- Side: đi lạch bạch, bụng nhô hẳn ra trước, khăn tím nhọn phía sau.
- Action: ngồi ôm thân tre, mặt đỏ tía, miệng méo xệch — vẫn thấy nhẫn vàng.

**Lỗi hay gặp:** gầy đi giữa các cảnh; mất nhẫn vàng; khăn lục bình hóa mũ trùm; đồ hóa vàng (lẫn với vàng trong rương).

---

## CÂY TRE TRĂM ĐỐT — vật phép màu ("the hundred-segment bamboo")

**Mô tả VN:** cây tre cao, thân vàng xanh, đốt rõ đều đặn; khi "có phép", một đốt hé mở lộ ánh vàng bên trong.

**BẤT BIẾN:** thân vàng xanh + đốt rõ (số đốt nhiều, rõ ràng, ước lệ "trăm đốt").

**Anchor phrase (31 từ):**

```
A tall magical Vietnamese bamboo with one hundred clearly marked golden-green segments, a smooth warm yellow-green stalk, small fresh green leaves, some segments glowing softly with warm golden light from within.
```

**3 góc vẽ:**

- Toàn thân: cây thẳng đứng cao vút, đốt đều từ gốc đến ngọn.
- Nhóm: cây trăm đốt đứng tách riêng một góc ở mép bờ tre làng.
- "Action": một đốt giữa thân hé mở, ánh vàng mật toả ra, vài đốm vàng bay.

**Lỗi hay gặp:** đốt mờ dần thành tre thường (thêm câu `bamboo segments clearly visible`); ánh vàng lan cả cây (thêm `only ONE segment glows`); cây hóa tre trúc xanh thẫm.

---

## Nhân vật phụ (mô tả inline trong SCENE BLOCK, không cần anchor)

- **Mẹ Khoai:** bà già nhỏ gầy hiền, tóc búi bạc, áo nâu nhạt, ngồi bậc cửa ghế gỗ thấp.
- **Trẻ con làng (cảnh 6):** 3 đứa mặt tròn, áo kem/đỏ nhạt, đuổi nhau quanh tre non.
- **Trâu (cảnh 1):** xám, sừng tròn cong, hiền lành, đi cạnh Khoai.
- **Rương vàng + tờ giấy (cảnh 4):** rương gỗ nhỏ đựng xu vàng; tờ giấy cuộc lại (giấy sang nhượng).

## PROMPT: CHARACTER SHEET ẢNH (chạy TRƯỚC khi làm 7 cảnh)

```
[STYLE BLOCK]
Warm modern children's picture book illustration, gouache and watercolor on textured cream paper, cream background #FBF3E4, soft brush linework in warm brown ink #3E3128, rounded soft shapes, flat gentle lighting from the upper left, simple stylized faces with black dot eyes and rosy pink cheeks #C96B84, limited palette of terracotta #E07856, moss green #7FA07C, honey yellow #F2B950, soft sky blue #7FB5C9, subtle paper grain texture, cozy gentle storybook mood, no harsh outlines, no hard cast shadows, no neon colors.

[CHARACTER BLOCK]
CHARACTERS (in order of importance):
1. KHOAI — A kind-faced 15-year-old Vietnamese farm boy, thin but strong, round face with big black dot eyes and short black hair, rosy cheeks, always wearing a patched earth-brown shirt and a blue-black checkered scarf on his head, barefoot.
2. THE OLD SAGE (BUT) — A gentle elderly Vietnamese sage with long white hair and a flowing white beard, warm smiling eyes, wearing a saffron yellow-orange cassock robe draped over a simple brown inner shirt, wooden clogs, carrying a slim bamboo staff.
3. THE RICH LANDLORD — A fat round wealthy Vietnamese landlord with a big round belly, greedy narrow squinting eyes, wearing a bright red-purple silk robe and a pointed purple head scarf, a gold ring on his plump finger.
4. THE HUNDRED-SEGMENT BAMBOO — A tall magical Vietnamese bamboo with one hundred clearly marked golden-green segments, a smooth warm yellow-green stalk, small fresh green leaves, some segments glowing softly with warm golden light from within.

[SCENE BLOCK]
SCENE: Character reference sheet page on a plain cream background, no scenery. The three human characters stand side by side in a row, full body, front view, each with their signature prop (bamboo pole / bamboo staff / small gold chest). A shorter bamboo plant of clear segments stands to the right side. Along the bottom edge, a horizontal strip of seven round color swatches: #FBF3E4, #3E3128, #E07856, #7FA07C, #F2B950, #7FB5C9, #C96B84. Clean, evenly lit, like a picture book model sheet.

[NEGATIVE BLOCK]
NEGATIVE: no text, no watermark, no extra limbs, consistent character design, same character sheet, children book illustration, soft edges, paper texture.
Aspect ratio 4:3.
```

Nếu 1 tấm 4 nhân vật ra tệ: tách từng nhân vật, mỗi nhân vật 1 tấm turnaround — thay SCENE BLOCK bằng:

```
SCENE: Single character turnaround sheet on plain cream background: full body front view on the left, side view in the middle, one action pose on the right, three versions of the same identical character. No scenery, evenly lit.
```

(rồi thay [CHARACTER BLOCK] bằng anchor của đúng nhân vật đó).
