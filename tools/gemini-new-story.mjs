// Măng Tre — tạo tranh cho TRUYỆN MỚI: một hội thoại riêng (cả truyện tiếng Việt + bảng nhân vật
// + xin một lượt bìa & mọi trang gắn trích đoạn). Tự bỏ qua file đã có (chạy lại để lấp thiếu).
// Chạy: node tools/gemini-new-story.mjs <slug>
import { writeFile, mkdir, readdir, copyFile, rm, stat } from 'node:fs/promises';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, basename } from 'node:path';

const CDP = 'http://127.0.0.1:9222';
const ROOT = join(fileURLToPath(new URL('..', import.meta.url)));
const OUT = join(ROOT, 'assets', 'art-gemini');
const TMP = join(ROOT, '.tmp');
const DLDIR = join(ROOT, '.tmp', 'dl');
const DATA = join(ROOT, 'data', 'stories');

const STORIES = {
  'banh-chung-banh-giay': 'banh-chung-banh-giay.json',
  'nang-tien-oc': 'nang-tien-oc.json',
  'rua-va-tho': 'rua-va-tho.json',
  'sua-tich-dua-hau': 'sua-tich-dua-hau.json',
  'coc-kien-troi': 'coc-kien-troi.json',
  'con-rong-chau-tien': 'con-rong-chau-tien.json',
  'gio-va-mat-troi': 'gio-va-mat-troi.json',
  'kien-va-bo-cau': 'kien-va-bo-cau.json',
  'tam-cam': 'tam-cam.json',
  'cay-khare': 'cay-khare.json',
  'so-dua': 'so-dua.json',
  'thach-sanh': 'thach-sanh.json',
  'chu-cuoi': 'chu-cuoi.json',
  'ong-lao-danh-ca': 'ong-lao-danh-ca.json',
  'co-be-ban-diem': 'co-be-ban-diem.json',
  'thanh-giong': 'thanh-giong.json',
  'son-tinh-thuy-tinh': 'son-tinh-thuy-tinh.json',
  'ho-guom': 'ho-guom.json',
  'trau-cau': 'trau-cau.json',
  'co-be-quang-khan-do': 'co-be-quang-khan-do.json',
  'nang-tien-ca': 'nang-tien-ca.json',

};

const SHEETS_VN = {
  'banh-chung-banh-giay': `Bảng nhân vật (character sheet) trên nền kem #FBF3E4, nhân vật đứng cạnh nhau toàn thân, nhìn thẳng, cùng tỉ lệ:
(1) LANG LIÊU — chàng trai nông dân trẻ chừng 18 tuổi, gầy mà khỏe, tóc đen vấn gọn, áo nâu sòng vá nhẹ, thắt lưng xanh, chân trần, mặt hiền chân chất, tay chai vì cầm cuốc.
(2) VUA HÙNG — vua già râu bạc dài tới ngực, tóc bạc búi, áo long vàng đậm viền nâu, đội mũ bình thiên, ngồi dáng uy nghi mà hiền.
(3) HOÀNG TỬ ANH — anh trai mặc áo lụa đỏ, khăn vàng, mặt tự phụ, tay cầm quạt.
(4) HAI CHIẾC BÁNH — bánh chưng vuông gói lá dong xanh buộc lạt chữ thập, và bánh giầy tròn trắng mịn như đĩa trăng.`,
  'nang-tien-oc': `Bảng nhân vật (character sheet) trên nền kem #FBF3E4, nhân vật đứng cạnh nhau toàn thân, cùng tỉ lệ:
(1) ÚT — cô bé chừng 12 tuổi mồ côi mẹ, tóc đen tết đôi, áo nâu vá hai vá, quàng khăn rằn đỏ nhạt, chân trần, mắt hiền lam chap, má hơi gò má vì gầy.
(2) BÀ DÌ — người đàn bà trung niên béo vụng, áo đỏ tía, khăn sắt xanh, mặt gắt mà không dữ.
(3) CON ỐC VÀNG — ốc nước ngọt to gấp đôi bàn tay trẻ em, vỏ vàng óng ánh, miệng ốc hồng, ánh lên dịu.
(4) CÁI ÂU ĐỒNG — âu nước tròn bằng đồng cũ ánh nâu vàng, đặt cạnh bó lúa non xanh.`,
  'rua-va-tho': `Bảng nhân vật (character sheet) trên nền kem #FBF3E4, nhân vật đứng cạnh nhau toàn thân, cùng tỉ lệ:
(1) RÙA — rùa mai xanh đốm vàng, cổ da nhăn nhẹ, mắt tròn hiền, chân ngắn mập, bước vững.
(2) THỎ — thỏ trắng lông mịn, tai dài hồng nhạt trong, mắt tròn đen, đuôi bông, dáng kiêu hài hước.
(3) SÓC — sóc nâu đuôi xồm, đứng thẳng cầm ngọn cờ cỏ nhỏ.
(4) CÁC BẠN RỪNG — chú chim sẻ nâu và chuột chù xám nhỏ đứng cạnh gốc đa non.`,
  'sua-tich-dua-hau': `Bảng nhân vật (character sheet) trên nền kem #FBF3E4, nhân vật đứng cạnh nhau toàn thân, cùng tỉ lệ:
(1) MAI AN TIÊM — chàng trai chừng 20 tuổi rắn rỏi, tóc đen buộc thấp, áo nâu vải thô vá nhẹ, dây lưng bẹo, chân trần, mặt hiền mắt sáng.
(2) VUA HÙNG — vua trung niên râu đen, tóc búi, áo long vàng đất viền nâu, đội mũ bình thiên, dáng uy nghi mà hiền.
(3) CHIM XANH — chim nhỏ lông xanh coban ngực vàng, mắt tròn, đậu trên cành khô.
(4) THƯƠNG NHÂN — người mập vui vẻ, đội nón lá, áo chàm, đứng cạnh thuyền gỗ buồm nâu.
(5) QUẢ DƯA HẤU — quả tròn sọc xanh hai tông, kèm một múi bổ đỏ hạt đen bóng.`,
  'coc-kien-troi': `Bảng nhân vật (character sheet) trên nền kem #FBF3E4, nhân vật đứng cạnh nhau toàn thân, cùng tỉ lệ:
(1) CÓC ÔNG — cóc nâu vàng bụng kem, mắt tròn to, miệng rộng hiền, đội chiếc lá sen làm mũ.
(2) ONG VÀNG — ong mật mập vàng sọc đen, cánh mờ bay lơ lửng.
(3) CUA ĐỎ — cua đồng đỏ nâu, hai kìm nhỏ giơ lên.
(4) GÀ Ô — gà trống đen ánh xanh, mào đỏ, thắt khăn đỏ nhỏ.
(5) CHÓ VÀNG — chó vàng lông mượt, đeo bầu nước tre bên hông.
(6) ÔNG TRỜI — cụ già tóc trắng như mây, râu dài, áo choàng xám xanh viền mây, cầm quạt lông.`,
  'con-rong-chau-tien': `Bảng nhân vật (character sheet) trên nền kem #FBF3E4, nhân vật đứng cạnh nhau toàn thân, cùng tỉ lệ:
(1) LẠC LONG QUÂN — chàng rồng hiền dạng người, cao nhẹ, áo long xanh biển viền vảy bạc, tóc xanh đen buộc.
(2) ÂU CƠ — nàng tiên dịu dàng, áo lụa hồng đất, tóc đen dài cài hoa đào.
(3) BỌC TRĂM TRỨNG — cái bọc tròn trắng ngà phát sáng nhẹ, vỏ ngoài mỏng như tơ.
(4) HAI ĐỨA BÉ — bé trai áo xanh biển (theo cha) và bé gái áo hồng cài lá (theo mẹ) đứng cạnh nhau cười.`,
  'gio-va-mat-troi': `Bảng nhân vật (character sheet) trên nền kem #FBF3E4, nhân vật đứng cạnh nhau toàn thân, cùng tỉ lệ:
(1) GIÓ — hình người như dải lụa xanh xám cuộn bay, má phồng đang thổi, mắt tinh nghịch mà hiền.
(2) MẶT TRỜI — mặt trời vàng tròn ấm, tia nắng mềm như nét gouache, mắt cong cười.
(3) BÁC LỮ KHÁCH — bác râu ngắn, đội mũ tròn nâu, áo choàng nâu sòng vá nhẹ, chân giày cỏ, tay chống gậy gỗ, đeo túi vải.`,
  'kien-va-bo-cau': `Bảng nhân vật (character sheet) trên nền kem #FBF3E4, nhân vật đứng cạnh nhau toàn thân, cùng tỉ lệ (kiến vẽ to hơn thật để thấy rõ, đứng bên cạnh chim):
(1) KIẾN ÚT — kiến thợ nâu đỏ bóng, nhỏ, mắt tròn đen, râu cong, mặt hiền, gánh hạt bé.
(2) CHIM BỒ CÂU — bồ câu xám ánh xanh, cổ ánh tím, mỏ hồng, mắt tròn hiền, cánh xám bạc.
(3) LÁ BÀNG ĐỎ — chiếc lá bàng năm thuỳ đỏ cam, cuống dài, trôi trên mặt nước.
(4) NGƯỜI ĐẶT LƯỚI — người gầy đội nón tre, áo xám nâu, vác tấm lưới dây và cọc tre, mặt lo lắng chứ không dữ.`,

  'tam-cam': `Bang nhan vat (character sheet) tren nen kem #FBF3E4, nhan vat dung canh nhau toan than, cung ti le:
(1) TAM - co be chuong 12 tuoi toc tet doi bim, ao nau vai tho vai nhieu mieng, mat tron hien, cuoi nhe.
(2) DI GHE - phu nu trung nien ao tim, khan sat xanh, mat gat ma khong du.
(3) CAM - be hon Tam, yem do dieu moi, net luoi tinh nghich.
(4) CA BONG VANG - ca bong nho mai vang dom hong, trong lu nuoc trong.
(5) ONG LAO BUT - ong lao rau bac trang nhu may, ao the nau, gay tre, mat hien`,
  'cay-khare': `Bang nhan vat tren nen kem #FBF3E4, nhan vat dung canh nhau toan than, cung ti le:
(1) EM TRAI - chang trai tre ao nau vai tho, mat hien, tay chai vi lam.
(2) ANH TRAI - ao lua do, khan vang, mat tham lam nhin do vat.
(3) ME GIA - ba lao toc muoi tieu, ao nau, ngoi tren ghe tre.
(4) CHIM THAN - chim to lung vang anh nhu tia nang, duoi xom, mat tron sang`,
  'so-dua': `Bang nhan vat tren nen kem #FBF3E4, nhan vat dung canh nhau toan than, cung ti le:
(1) SO DUA - cau be than nho ao nau vai, doi vao vo so dua tron kin dau, chi thay mat tron den hien.
(2) BA ME GOA - phu nu trung nien ao nau vai, toc muoi tieu, mat hien lam luan.
(3) CO UT - co gai tre ao hong nhat, toc tet dai, mat hien, dung le phieng.
(4) HAI CO CHI - hai co gai ao gam do, khan chat, dung dung trang trieu.
(5) PHU ONG - ong gia giau co, ao the den, dung day uy nghi`,

  'thach-sanh': `Bang nhan vat tren nen kem #FBF3E4, nhan vat dung canh nhau toan than, cung ti le:
(1) THACH SANH - chang trai tre cao kheo ao nau vai tho, mat hien, tay chai, sau lung cay dan go.
(2) RAN TO - con ran lon than vang nau, mat vang, khong chang hai.
(3) LY THONG - nguoi gay do khan long, ao quan, mat tinnh toan.
(4) CONG CHUA - co gai dep ao hong, mat hien.
(5) CAY DA - cay da co thu tan rong, re to`,
  'chu-cuoi': `Bang nhan vat tren nen kem #FBF3E4, cung ti le:
(1) CHU CUOI - be trai toc cho mom, ao nau, mat tron hien, cam sao tre.
(2) VO CUOI - co gai ao yem hong, toc bun.
(3) COP ME - cop to long vang van, mat hien.
(4) COP CON - cop con vang van nho.
(5) CAY THUOC - cay hoa do nho trong chau dat`,
  'ong-lao-danh-ca': `Bang nhan vat tren nen kem #FBF3E4, cung ti le:
(1) ONG LAO - ong gia rau bac ao nau va, mat hien.
(2) BA VO - ba gia toc bun kin, mat gat ma khong du.
(3) CA VANG - ca vang to vay ong nhu vang rong, mat tron sang.
(4) THUNG GO - thung go cu lam nha, cua van nho`,
  'co-be-ban-diem': `Bang nhan vat tren nen kem #FBF3E4, cung ti le:
(1) CO BE BAN DIEM - be gai toc vang xon mat xanh, quan ao cu som, quang khan cu, chan tran do lanh, tay cam bo diem.
(2) BA NGOAI - ba gia toc bac trang, ao choang to, mat hien tu.
(3) BA HANG XOM - phu nu toc bac quang khan day, cam den long.
(4) QUE DIEM - bo diem go dai, dau que do`,
  'thanh-giong': `Bang nhan vat tren nen kem #FBF3E4, cung ti le:
(1) GIONG BE - cau be ba tuoi nam im tren giuong tre, mat tron sang.
(2) TRANG SI GIONG - chang trai vam vo ao giap sat loang, cam roi sat.
(3) NGUA SAT - ngua den bang sat, long bon, mui phun khoi hong.
(4) BA ME - phu nu nong dan ao nau, van hien.
(5) SU GIA - nguoi dua co vua, ao the`,
  'son-tinh-thuy-tinh': `Bang nhan vat tren nen kem #FBF3E4, cung ti le:
(1) SON TINH - chang trai vai rong ao xanh la dai nau, toc van khan hien, tay cam cuoc go.
(2) THUY TINH - chang trai mat sang nhu vay ca, toc uot moui, ao xanh bien dai song bac.
(3) MI NUONG - cong chua toc dai khan hoa, ao dai hong nhat, ma hong, hien.
(4) VUA HUNG - vua gia rau dai ao vang, ngoi tren ghe go cham.
(5) DAN LANG - nguoi nong dan ao nau, tre con dau tron, vui ve.`,
  'ho-guom': `Bang nhan vat tren nen kem #FBF3E4, cung ti le:
(1) LE LOI NONG DAN - chang trai ram nang, toc van khan, ao nau vai chai, tay cam cay.
(2) LE LOI VUA - ao vang non vuong, rau dai, di ung trang nhiet.
(3) LE THAN - nguu ong rau bac, ao toi, dung tren thung.
(4) RUA VANG - rua khong lo lung bac phoi, dau ngang cao, mat tram.
(5) NGHIA QUAN - linh ao nau cam giao tre, non la.`,
  'trau-cau': `Bang nhan vat tren nen kem #FBF3E4, cung ti le:
(1) ANH SONG SINH - chang trai ao nau, mat hien, dang khoe.
(2) EM SONG SINH - giong anh het chi khac vai treo don sot tre.
(3) CHI DAU - co gai khan ran ao nau nhat, hien lanh, tay kheo.
(4) VUA HUNG - vua gia ao vang, rau dai.
(5) CANH CAU TRAU - cay cau cao than xanh buong qua do; day trau la xanh hinh trai tim quan quanh.`,
  'co-be-quang-khan-do': `Bang nhan vat tren nen kem #FBF3E4, cung ti le:
(1) QUANG KHAN DO - co be toc nau mat tron, vay yem vai, khan choang do tuoi.
(2) BA NOI - ba gia toc bac kin, ao dai tu nhat, mat hien.
(3) SONG - song xam long day, mat vang, gia hien dang le su.
(4) THO SAN - ong rau quai non, ao nau, suc dai vai.
(5) ME - nguoi me trum khan dau, vay bui, mat me thuong.`,
  'nang-tien-ca': `Bang nhan vat tren nen kem #FBF3E4, cung ti le:
(1) TIEN CA UT - co toc vang muot dai, duoi ca xanh ngoc vay long sang.
(2) HOANG TU - chang trai toc den mat sang, le phuc vang nhat.
(3) PHU THUY BIEN - ba gia toc roi, mat tron do, ao den bong roi.
(4) CAC CHI TIEN CA - nam co toc vang, duoi ca mau khac nhau.
(5) CO GAI DEN - co gai ao trang tu chua, dau toc gon.`,
};

const STYLE_VN = `Tranh minh họa sách thiếu nhi, màu gouache phẳng mềm có vân giấy nhẹ. Bảng màu ấm cố định: nền kem #FBF3E4, nâu mực ấm #3E3128, đất nung #E07856, xanh râu #7FA07C, vàng mật #F2B950, xanh trời nhạt #7FB5C9, hồng trái mơ #C96B84. Nét tròn trịa thân thiện, mắt chấm tròn, má hồng, không bóng đổ gắt, ánh sáng dịu từ trái trên. TUYỆT ĐỐI không có chữ, số, logo hay watermark trong tranh. Khung ngang tỉ lệ 4:3.`;
const NEG_VN = `Không đổi nhân vật so với bảng nhân vật đã vẽ. Không chữ hay số trong tranh, không watermark, không chân tay thừa, không mặt méo mó, không màu neon, không ảnh chụp thực, không dựng 3D.`;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (...a) => console.log(new Date().toLocaleTimeString('vi-VN'), ...a);

async function cdpJson(path, method = 'GET') {
  const r = await fetch(CDP + path, { method });
  if (!r.ok) throw new Error(`CDP ${path} -> ${r.status}`);
  return r.json();
}

class Tab {
  constructor(ws) { this.ws = ws; this.id = 0; this.pending = new Map(); ws.addEventListener('message', (ev) => { const m = JSON.parse(ev.data); if (m.id && this.pending.has(m.id)) { const { res, rej } = this.pending.get(m.id); this.pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } }); }
  static async open() {
    const tabs = await cdpJson('/json/list');
    const tab = tabs.find((t) => t.type === 'page' && t.url.includes('gemini.google.com'));
    if (!tab?.webSocketDebuggerUrl) throw new Error('Không thấy tab Gemini đang mở.');
    await cdpJson(`/json/activate/${tab.id}`).catch(() => {});
    const ws = new WebSocket(tab.webSocketDebuggerUrl);
    await new Promise((res, rej) => { ws.addEventListener('open', res, { once: true }); ws.addEventListener('error', rej, { once: true }); });
    const t = new Tab(ws);
    await t.send('Runtime.enable');
    await t.send('Page.enable');
    t.targetInfo = tab;
    return t;
  }
  send(method, params = {}) {
    const id = ++this.id;
    this.ws.send(JSON.stringify({ id, method, params }));
    return new Promise((res, rej) => this.pending.set(id, { res, rej }));
  }
  async eval(expression) {
    const r = await this.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error('Lỗi trong trang: ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text));
    return r.result?.value;
  }
  async screenshot(file) {
    const r = await this.send('Page.captureScreenshot', { format: 'png' });
    await writeFile(file, Buffer.from(r.data, 'base64'));
    log('📸', file);
  }
}

const PAGE_HELPERS = `
window.__h = {
  editor() { return document.querySelector('div[contenteditable="true"][role="textbox"]') || document.querySelector('textarea[aria-label]'); },
  focusEditor() { const ed = this.editor(); if (!ed) return 'NO_EDITOR'; ed.focus(); return 'OK'; },
  editorLen() { const ed = this.editor(); return ed ? ed.textContent.trim().length : -1; },
  sendBtn() { const b = [...document.querySelectorAll('button[aria-label]')]; return b.find(x => /gửi|send/i.test(x.getAttribute('aria-label')) && !x.disabled) || b.find(x => /gửi|send/i.test(x.getAttribute('aria-label'))); },
  imgs() { return [...document.querySelectorAll('img')].map(i => i.src).filter(s => s.includes('lh3.google.com/gg') && !s.includes('=s32') && !s.includes('w64-h64') && !s.includes('/ogw/')); },
  busy() { const b = [...document.querySelectorAll('button[aria-label]')].some(b => /dừng|stop/i.test(b.getAttribute('aria-label')) && !b.disabled); return b || !!document.querySelector('mat-progress-bar, .response-loading, mat-spinner'); },
};
'OK'`;

async function h(tab, expr, tries = 4) {
  for (let i = 0; i < tries; i++) {
    try { return await tab.eval(expr); }
    catch (e) {
      const m = String(e.message);
      if (m.includes('undefined') || m.includes('__h') || m.includes('Lỗi trong trang')) { await sleep(1500); try { await tab.eval(PAGE_HELPERS); } catch {} continue; }
      throw e;
    }
  }
  throw new Error('Trang không phản hồi.');
}

async function typePrompt(tab, text) {
  for (let i = 1; i <= 10; i++) {
    const focus = await h(tab, 'window.__h.focusEditor()');
    if (focus !== 'OK') { log(`  gõ lần ${i}: ${focus} — chờ 8s`); await sleep(8000); continue; }
    await sleep(300);
    await tab.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'a', code: 'KeyA', windowsVirtualKeyCode: 65, modifiers: 2 });
    await tab.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'a', code: 'KeyA', windowsVirtualKeyCode: 65, modifiers: 2 });
    await tab.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Delete', code: 'Delete', windowsVirtualKeyCode: 46 });
    await tab.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Delete', code: 'Delete', windowsVirtualKeyCode: 46 });
    await sleep(200);
    await tab.send('Input.insertText', { text });
    await sleep(500);
    if (((await h(tab, 'window.__h.editorLen()')) || 0) > 10) return true;
    log(`  gõ lần ${i}: FAIL — chờ 8s`);
    await sleep(8000);
  }
  await tab.screenshot(join(TMP, 'gemini-fail.png'));
  return false;
}

async function sendNow(tab) {
  await h(tab, `(() => { const b = window.__h.sendBtn(); if (b) b.click(); return 'OK'; })()`);
  await tab.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
  await tab.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
}

async function waitImages(tab, beforeCount, timeoutMs) {
  const t0 = Date.now();
  let stable = 0, lastCount = beforeCount;
  while (Date.now() - t0 < timeoutMs) {
    await sleep(3000);
    const now = (await h(tab, 'window.__h.imgs().length')) || 0;
    const busy = await h(tab, 'window.__h.busy()');
    if (now > lastCount) { lastCount = now; stable = 0; } else stable++;
    if (now > beforeCount && !busy && stable >= 3) {
      await sleep(2500);
      const srcs = await h(tab, 'window.__h.imgs()');
      return srcs.slice(beforeCount);
    }
  }
  const srcs = await h(tab, 'window.__h.imgs()');
  return srcs.length > beforeCount ? srcs.slice(beforeCount) : null;
}

async function downloadDirect(tab, src, file) {
  const variants = [src.replace(/=[^=#]*$/, '=s0'), src];
  for (const u of variants) {
    try { const r = await fetch(u); if (r.ok) { const b = Buffer.from(await r.arrayBuffer()); if (b.length > 20000) { await writeFile(file, b); return b.length; } } } catch {}
  }
  try {
    const tree = await tab.send('Page.getFrameTree');
    for (const u of variants) {
      try { const rc = await tab.send('Page.getResourceContent', { frameId: tree.frameTree.frame.id, url: u }); if (rc?.content) { const b = Buffer.from(rc.content, rc.base64Encoded ? 'base64' : 'utf8'); if (b.length > 20000) { await writeFile(file, b); return b.length; } } } catch {}
    }
  } catch {}
  return 0;
}

// tải bằng nút chính thức: cuộn ảnh cuối vào giữa → click mở chế độ ảnh → menu ⋮ → Tải xuống
async function downloadViaMenu(tab, destFile, src) {
  await tab.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: DLDIR }).catch(() => {});
  for (const f of await readdir(DLDIR).catch(() => [])) await rm(join(DLDIR, f), { force: true }).catch(() => {});
  const pt = await tab.eval(`new Promise((res) => {
    const base = (u) => u.replace(/=[^=#]*$/, '');
    const imgs = [...document.querySelectorAll('img')].filter(i => i.src.includes('lh3.google.com/gg'));
    let img = null;
    if (src) img = imgs.find(i => base(i.src) === base(${JSON.stringify(src || '')}));
    if (!img) return res('NOMATCH');
    img.scrollIntoView({ block: 'center' });
    setTimeout(() => { const r = img.getBoundingClientRect(); res(Math.round(r.x + r.width / 2) + ',' + Math.round(r.y + r.height / 2)); }, 700);
  })`);
  if (!pt || pt === 'NOMATCH') return 0;
  const [x, y] = pt.split(',').map(Number);
  await tab.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, button: 'none', pointerType: 'mouse' });
  await sleep(500);
  await tab.send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
  await tab.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
  await sleep(3000);
  const more = await h(tab, `(() => { const c = [...document.querySelectorAll('button[aria-label]')].filter(b => /lựa chọn khác|more options/i.test(b.getAttribute('aria-label'))); if (!c.length) return 'NO'; c[c.length - 1].click(); return 'OK'; })()`);
  if (more !== 'OK') return 0;
  await sleep(1500);
  const item = await h(tab, `(() => { const els = [...document.querySelectorAll('[role=menuitem], button, [class*=menu-item]')]; const dl = els.filter(e => /tải xuống|download/i.test((e.getAttribute('aria-label') || '') + ' ' + (e.innerText || ''))); if (!dl.length) return 'NO'; dl[dl.length - 1].click(); return 'OK'; })()`);
  if (item !== 'OK') return 0;
  let got = null;
  for (let i = 0; i < 45; i++) {
    await sleep(1000);
    const files = (await readdir(DLDIR).catch(() => [])).filter((f) => !f.endsWith('.crdownload'));
    if (files.length) { got = join(DLDIR, files[0]); break; }
  }
  await tab.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }).catch(() => {});
  await tab.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }).catch(() => {});
  if (!got) return 0;
  await copyFile(got, destFile);
  return (await stat(destFile)).size;
}

async function download(tab, src, destFile) {
  const direct = await downloadDirect(tab, src, destFile);
  if (direct) return direct;
  return downloadViaMenu(tab, destFile, src);
}

function firstSentences(paragraphs, maxChars = 220) {
  const text = paragraphs.join(' ');
  const parts = text.split(/(?<=[.!?…])\s+/);
  let out = '';
  for (const p of parts) { if ((out + ' ' + p).trim().length > maxChars && out) break; out = (out + ' ' + p).trim(); }
  return out;
}

async function main() {
  const slug = process.argv[2];
  if (!STORIES[slug]) { console.error('Dùng: node tools/gemini-new-story.mjs <' + Object.keys(STORIES).join('|') + '>'); process.exit(1); }
  await mkdir(OUT, { recursive: true });
  await mkdir(DLDIR, { recursive: true });
  const st = JSON.parse(readFileSync(join(DATA, STORIES[slug]), 'utf8'));
  const secs = st.leozstudio.sections;

  const wanted = [{ file: `${slug}-cover.png`, quote: st.coverAlt, alt: st.coverAlt, label: 'TRANG BÌA' }];
  secs.forEach((s, i) => {
    wanted.push({ file: basename(s.art), quote: firstSentences(s.paragraphs), alt: s.artAlt, label: `TRANG ${i + 1}` });
  });
  const todo = wanted.filter((w) => !existsSync(join(OUT, w.file)));
  log(`${slug}: cần ${todo.length}/${wanted.length} tranh.`);
  if (!todo.length) { log('Đủ rồi — không làm gì.'); process.exit(0); }

  const tab = await Tab.open();
  log('Mở hội thoại mới trên Gemini...');
  await tab.send('Page.navigate', { url: 'https://gemini.google.com/app' });
  await sleep(6000);
  await tab.eval(PAGE_HELPERS);

  // ổn định + baseline
  let stable0 = 0, c0 = -1;
  while (stable0 < 3) { const n = (await h(tab, 'window.__h.imgs().length')) || 0; if (n === c0) stable0++; else { stable0 = 0; c0 = n; } await sleep(3000); }
  let before = c0;

  const fullText = ['', `TRUYỆN: ${st.title} — ${st.subtitle}`, ''].concat(
    secs.flatMap((s, i) => [`Cảnh ${i + 1} — ${s.title}:`, ...s.paragraphs, '']),
  ).join('\n');

  const sheetMsg = `Mình đang làm quyển tranh thiếu nhi bằng giọng kể nhẹ nhàng ấm áp, hoàn toàn không rùng rợm, bối cảnh là làng quê Việt Nam. Đây là TOÀN BỘ câu chuyện "${st.title}" (${st.subtitle}):

"""${fullText}"""

NHIỆM VỤ 1 — Hãy đọc kỹ câu chuyện trên, nắm chắc từng nhân vật, tính cách và bối cảnh. Sau đó vẽ: ${SHEETS_VN[slug]}

${STYLE_VN}`;

  const sceneMsg = (list, first) => {
    const lines = [];
    if (first) {
      lines.push(`Tuyệt vời! Giờ NHIỆM VỤ 2 — dựa vào câu chuyện mình gửi và bảng nhân vật vừa vẽ (giữ nhân vật ĐÚNG như bảng, không đổi trang phục/khuôn mặt/màu lông), hãy vẽ ${list.length} TRANG TRUYỆN TRANH. Mỗi tranh là MỘT khung ngang 4:3 RIÊNG BIỆT (không ghép lưới), đúng thứ tự:`);
    } else {
      lines.push(`Tiếp tục vẽ những tranh còn thiếu nhé — vẫn đúng bảng nhân vật, mỗi tranh một khung ngang 4:3 riêng biệt, đúng thứ tự:`);
    }
    lines.push('');
    list.forEach((w, i) => {
      lines.push(`[${w.label}]`);
      lines.push(`Trích đoạn: "${w.quote}"`);
      lines.push(`Bức tranh phải thể hiện: ${w.alt}`);
      lines.push('');
    });
    lines.push(`Vẽ đủ ${list.length} tranh.`);
    lines.push(STYLE_VN, NEG_VN);
    return lines.join('\n');
  };

  // 1) bảng nhân vật (trừ khi mọi tranh của lượt đầu đã có)
  const sheetFile = join(OUT, `${slug}-sheet.png`);
  if (!existsSync(sheetFile)) {
    log('Tin 1: gửi cả truyện + bảng nhân vật...');
    await typePrompt(tab, sheetMsg);
    await sendNow(tab);
    const srcs = await waitImages(tab, before, 360000);
    if (!srcs?.length) { await tab.screenshot(join(TMP, `fail-${slug}-sheet.png`)); log('❌ không có bảng nhân vật'); process.exit(2); }
    before += srcs.length;
    const n = await download(tab, srcs[srcs.length - 1], sheetFile);
    if (!n) { log('❌ không tải được bảng nhân vật'); process.exit(2); }
    log(`✔ bảng nhân vật (${(n / 1024).toFixed(0)} KB)`);
    await sleep(4000);
  } else {
    log('Bảng nhân vật đã có, bỏ qua tin 1.');
  }

  // 2) xin tranh theo lượt, tới 4 vòng
  const got = [];
  let round = 0;
  while (got.length < todo.length && round < 4) {
    round++;
    const rest = todo.slice(got.length);
    log(`Tin ${round + 1}: xin ${rest.length} tranh...`);
    if (!(await typePrompt(tab, sceneMsg(rest, round === 1)))) { log('❌ không gõ được'); break; }
    await sleep(500);
    await sendNow(tab);
    const srcs = await waitImages(tab, before, 600000);
    if (!srcs?.length) { log('  (không có tranh mới)'); await sleep(3000); continue; }
    before += srcs.length;
    got.push(...srcs);
    log(`  +${srcs.length} (tổng ${got.length}/${todo.length})`);
  }

  // 3) lưu theo thứ tự: thử tải trực tiếp, hỏng thì tải bằng nút menu (mỗi ảnh một lần)
  let saved = 0;
  for (let i = 0; i < Math.min(got.length, todo.length); i++) {
    const dest = join(OUT, todo[i].file);
    if (existsSync(dest)) { saved++; continue; }
    const size = await download(tab, got[i], dest);
    if (size > 5000) { saved++; log(`✔ ${todo[i].file} (${(size / 1024).toFixed(0)} KB)`); }
    else log(`✗ ${todo[i].file}`);
  }
  log(saved === todo.length
    ? `✅ ${slug}: đủ ${saved} tranh. Chạy tiếp: node tools/webp2png.mjs && powershell -File tools/trim-watermark.ps1`
    : `⚠ ${saved}/${todo.length} — chạy lại lệnh này để lấp nốt.`);
  process.exit(saved === todo.length ? 0 : 2);
}

main().catch((e) => { console.error('❌', e.message); process.exit(1); });
