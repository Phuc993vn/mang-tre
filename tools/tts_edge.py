# Măng Tre — sinh giọng đọc neural Edge (Hoài My / Nam Minh) cho mọi trang của 2 quyển.
# Dùng: python tools/tts_edge.py [slug]
import asyncio
import json
import sys
from pathlib import Path

import edge_tts

ROOT = Path(__file__).resolve().parent.parent
BOOKS = {
    "chu-vit-xau-xi": "chu-vit-xau-xi.json",
    "cay-tre-tram-dot": "cay-tre-tram-dot.json",
    "banh-chung-banh-giay": "banh-chung-banh-giay.json",
    "nang-tien-oc": "nang-tien-oc.json",
    "rua-va-tho": "rua-va-tho.json",
    "sua-tich-dua-hau": "sua-tich-dua-hau.json",
    "coc-kien-troi": "coc-kien-troi.json",
    "con-rong-chau-tien": "con-rong-chau-tien.json",
    "gio-va-mat-troi": "gio-va-mat-troi.json",
    "kien-va-bo-cau": "kien-va-bo-cau.json",
    "tam-cam": "tam-cam.json",
    "cay-khare": "cay-khare.json",
    "so-dua": "so-dua.json",
    "thach-sanh": "thach-sanh.json",
    "chu-cuoi": "chu-cuoi.json",
    "ong-lao-danh-ca": "ong-lao-danh-ca.json",
    "co-be-ban-diem": "co-be-ban-diem.json",
    "thanh-giong": "thanh-giong.json",
    "son-tinh-thuy-tinh": "son-tinh-thuy-tinh.json",
    "ho-guom": "ho-guom.json",
    "trau-cau": "trau-cau.json",
    "co-be-quang-khan-do": "co-be-quang-khan-do.json",
    "nang-tien-ca": "nang-tien-ca.json",
}
VOICES = {
    "hoai-my": "vi-VN-HoaiMyNeural",
    "nam-minh": "vi-VN-NamMinhNeural",
}
RATE = "-8%"  # kể hơi chậm


def page_texts(slug):
    st = json.loads((ROOT / "data" / "stories" / BOOKS[slug]).read_text(encoding="utf-8"))
    pages = [("cover", f"{st['title']}. {st['subtitle']}.")]
    for i, s in enumerate(st["leozstudio"]["sections"]):
        text = s["title"] + ". " + " ".join(s["paragraphs"])
        pages.append((f"p{i + 1:02d}", text))
    pages.append(("end", f"Hết chuyện. {st['seedSentence']}"))
    return pages


async def gen(voice_name, text, out):
    c = edge_tts.Communicate(text, voice_name, rate=RATE)
    await c.save(out)


async def main():
    want = sys.argv[1] if len(sys.argv) > 1 else None
    slugs = [want] if want and want in BOOKS else list(BOOKS)
    for slug in slugs:
        pages = page_texts(slug)
        for key, voice_name in VOICES.items():
            d = ROOT / "assets" / "audio" / slug / key
            d.mkdir(parents=True, exist_ok=True)
            for pk, text in pages:
                out = d / f"{pk}.mp3"
                if out.exists() and out.stat().st_size > 5000:
                    continue
                if out.exists():
                    out.unlink()  # bỏ file rỗng/broken từ lần trước
                ok = False
                for attempt in range(6):
                    try:
                        await gen(voice_name, text, str(out))
                        if out.exists() and out.stat().st_size > 5000:
                            print(f"OK  {slug}/{key}/{pk}.mp3 ({out.stat().st_size // 1024} KB)", flush=True)
                            ok = True
                            break
                        out.unlink(missing_ok=True)
                        raise RuntimeError("file rỗng")
                    except Exception as e:
                        print(f"RETRY{attempt + 1} {slug}/{key}/{pk}: {str(e)[:80]}", flush=True)
                        await asyncio.sleep(2 + attempt * 3)  # lùi dần: 2,5,8,11,14s
                if not ok:
                    print(f"FAIL {slug}/{key}/{pk}", flush=True)
                await asyncio.sleep(1.2)
    print("DONE")


asyncio.run(main())
