// Măng Tre — sinh giọng đọc neural Edge (Hoài My / Nam Minh) qua CHÍNH trình duyệt Chrome:
// trang mở WebSocket thật (TLS giống Edge vì cùng Chromium), CDP Fetch đổi header Origin/UA.
// Chạy: node tools/tts-edge-browser.mjs [slug]
import { writeFile, mkdir, stat } from 'node:fs/promises';
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const CDP = 'http://127.0.0.1:9222';
const TOKEN = '6A5AA1D4EAFF4E9FB37E23D68491D6F4';
const EDGE_ORIGIN = 'chrome-extension://jdiccldimpdaibmpdkjnbmckianbfold';
const EDGE_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36 Edg/130.0.0.0';
const VOICES = { 'hoai-my': 'vi-VN-HoaiMyNeural', 'nam-minh': 'vi-VN-NamMinhNeural' };
const RATE = '-8%';

const ROOT = join(fileURLToPath(new URL('..', import.meta.url)));
const AUDIO = join(ROOT, 'public', 'assets', 'audio');
const DATA = join(ROOT, 'data', 'stories');
const BOOKS = {
  'chu-vit-xau-xi': { file: 'chu-vit-xau-xi.json' },
  'cay-tre-tram-dot': { file: 'cay-tre-tram-dot.json' },
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (...a) => console.log(new Date().toLocaleTimeString('vi-VN'), ...a);

function gec() {
  let t = BigInt(Math.floor(Date.now() / 1000) + 11644473600) * 10000000n;
  t -= t % 30000000000n;
  return createHash('sha256').update(t.toString() + TOKEN).digest('hex').toUpperCase();
}

async function cdpJson(path, method = 'GET') {
  const r = await fetch(CDP + path, { method });
  if (!r.ok) throw new Error(`CDP ${path} -> ${r.status}`);
  return r.json();
}

// hàm chạy TRONG trang: mở WSS, nói giao thức, gom âm thanh base64
const PAGE_SYNTH = `window.__synth = (voice, text, url) => new Promise((resolve) => {
  const ws = new WebSocket(url);
  const chunks = [];
  const done = (v) => { try { ws.close(); } catch {} resolve(v); };
  const timer = setTimeout(() => done('ERR:timeout'), 45000);
  ws.onopen = () => {
    const ts = new Date().toISOString();
    ws.send('X-Timestamp:' + ts + '\\r\\nContent-Type:application/json; charset=utf-8\\r\\nPath:speech.config\\r\\n\\r\\n' + JSON.stringify({ context: { synthesis: { audio: { metadataoptions: { sentenceBoundaryEnabled: 'false', wordBoundaryEnabled: 'false' }, outputFormat: 'audio-24khz-48kbitrate-mono-mp3' } } } }));
    const clean = text.replace(/[\\u00AB\\u00BB\\u201C\\u201D<>"]/g, '').replace(/&/g, 'và');
    const rid = Math.random().toString(16).slice(2).padEnd(32, '0');
    ws.send('X-RequestId:' + rid + '\\r\\nContent-Type:application/ssml+xml\\r\\nX-Timestamp:' + ts + 'Z\\r\\nPath:ssml\\r\\n\\r\\n' +
      "<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='vi-VN'><voice name='" + voice + "'><prosody rate='${RATE}' pitch='+0Hz'>" + clean + '</prosody></voice></speak>');
  };
  ws.onmessage = async (ev) => {
    if (typeof ev.data === 'string') {
      if (ev.data.includes('Path:turn.end')) { clearTimeout(timer); done('B64:' + btoa(String.fromCharCode(...concat(chunks)))); }
      return;
    }
    const b = new Uint8Array(await ev.data.arrayBuffer());
    if (b.length < 3) return;
    const hlen = (b[0] << 8) | b[1];
    if (b.length > 2 + hlen) chunks.push(b.subarray(2 + hlen));
  };
  ws.onerror = () => { /* đợi onclose lấy mã */ };
  ws.onclose = (e) => { if (!chunks.length) { clearTimeout(timer); done('ERR:close code=' + e.code + ' reason=' + (e.reason || '').slice(0, 80)); } };
  function concat(arr) { let n = 0; for (const a of arr) n += a.length; const out = new Uint8Array(n); let o = 0; for (const a of arr) { out.set(a, o); o += a.length; } return out; }
}); 'ATTACHED'`;

function pageTexts(slug) {
  const st = JSON.parse(readFileSync(join(DATA, BOOKS[slug].file), 'utf8'));
  const pages = [{ key: 'cover', text: `${st.title}. ${st.subtitle}.` }];
  st.leozstudio.sections.forEach((s, i) => {
    pages.push({ key: 'p' + String(i + 1).padStart(2, '0'), text: [s.title + '.', ...s.paragraphs].join(' ') });
  });
  pages.push({ key: 'end', text: `Hết chuyện. ${st.seedSentence}` });
  return pages;
}

async function main() {
  // tab riêng ở origin server local
  await cdpJson('/json/new?http://localhost:8147/', 'PUT').catch(() => {});
  await sleep(3500);
  const tabs = await cdpJson('/json/list');
  const tab = [...tabs].reverse().find((t) => t.type === 'page' && /localhost:8147\/?$/.test(t.url));
  if (!tab) throw new Error('Không mở được tab local (server 8147 chạy chưa?).');
  const ws = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.addEventListener('open', res, { once: true }); ws.addEventListener('error', rej, { once: true }); });
  let id = 0; const pending = new Map(); const paused = [];
  ws.addEventListener('message', (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); return; }
    if (m.method === 'Fetch.requestPaused') paused.push(m.params);
  });
  const send = (method, params = {}) => new Promise((res) => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });

  // chặn mọi request wss://speech.platform.bing.com để đổi Origin/UA
  await send('Fetch.enable', { patterns: [{ urlPattern: 'wss://speech.platform.bing.com*', requestStage: 'Request' }] });
  const pumpPaused = setInterval(async () => {
    while (paused.length) {
      const p = paused.shift();
      try {
        const headers = Object.entries(p.request.headers || {}).map(([name, value]) =>
          name.toLowerCase() === 'origin' ? { name, value: EDGE_ORIGIN }
          : name.toLowerCase() === 'user-agent' ? { name, value: EDGE_UA }
          : { name, value });
        log('🔁 chặn & sửa header cho:', (p.request.url || '').slice(0, 70));
        await send('Fetch.continueRequest', { requestId: p.requestId, headers });
      } catch (e) { log('⚠ continueRequest lỗi:', e.message); }
    }
  }, 120);

  await send('Runtime.enable');
  const r0 = await send('Runtime.evaluate', { expression: PAGE_SYNTH, returnByValue: true });
  if (r0.exceptionDetails) throw new Error('Không cài được hàm synth: ' + (r0.exceptionDetails.exception?.description || '').slice(0, 160));

  async function synthOnce(voiceName, text) {
    const connId = Array.from({ length: 32 }, () => '0123456789abcdef'[Math.floor(Math.random() * 16)]).join('');
    const url = `wss://speech.platform.bing.com/consumer/speech/synthesize/readaloud/edge/v1?TrustedClientToken=${TOKEN}&Sec-MS-GEC=${gec()}&Sec-MS-GEC-Version=1-130.0.2849.68&ConnectionId=${connId}`;
    const r = await send('Runtime.evaluate', {
      expression: `window.__synth(${JSON.stringify(voiceName)}, ${JSON.stringify(text)}, ${JSON.stringify(url)})`,
      awaitPromise: true, returnByValue: true, timeout: 50000,
    });
    if (r.exceptionDetails) return { err: (r.exceptionDetails.exception?.description || 'exception').slice(0, 120) };
    const v = r.result?.value || '';
    if (!v.startsWith('B64:')) return { err: v.slice(0, 120) || 'rỗng' };
    return { b64: v.slice(4) };
  }

  // TEST nhanh
  const t = await synthOnce(VOICES['hoai-my'], 'Tre ơi, tre đợi ai? Tre đợi cậu Khoai về.');
  if (t.err) { log('❌ Test thất bại:', t.err); process.exit(2); }
  const testBuf = Buffer.from(t.b64, 'base64');
  log(`✔ Test OK (${(testBuf.length / 1024).toFixed(0)} KB)`);
  await writeFile(join(ROOT, '.tmp', 'edge-test.mp3'), testBuf);

  const want = process.argv[2];
  for (const s of (want && BOOKS[want] ? [want] : Object.keys(BOOKS))) {
    const pages = pageTexts(s);
    for (const [key, voiceName] of Object.entries(VOICES)) {
      const dir = join(AUDIO, s, key);
      await mkdir(dir, { recursive: true });
      for (const p of pages) {
        const file = join(dir, `${p.key}.mp3`);
        if (existsSync(file) && (await stat(file).catch(() => ({ size: 0 }))).size > 5000) continue;
        let ok = false;
        for (let attempt = 1; attempt <= 3 && !ok; attempt++) {
          const r = await synthOnce(voiceName, p.text);
          if (r.b64) {
            const b = Buffer.from(r.b64, 'base64');
            if (b.length > 3000) { await writeFile(file, b); log(`✔ ${s}/${key}/${p.key}.mp3 (${(b.length / 1024).toFixed(0)} KB)`); ok = true; continue; }
          }
          log(`  lần ${attempt} lỗi ${p.key}: ${r.err}`);
          await sleep(1800);
        }
        if (!ok) log(`✗ bỏ qua ${s}/${key}/${p.key}`);
        await sleep(400);
      }
    }
  }

  clearInterval(pumpPaused);
  try { ws.close(); } catch {}
  await cdpJson(`/json/close/${tab.id}`).catch(() => {});
  log('✅ Xong giọng đọc neural.');
  process.exit(0);
}

main().catch((e) => { console.error('❌', e.message); process.exit(1); });
