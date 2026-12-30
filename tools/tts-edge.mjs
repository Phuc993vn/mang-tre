// Măng Tre — sinh giọng đọc neural (dịch vụ Read-Aloud của Edge, miễn phí, không cần key)
// WebSocket tự viết trên TLS để gắn đủ header trình duyệt Edge.
// Chạy: node tools/tts-edge.mjs [slug]   (TTS_TEST=1 để test 1 đoạn)
import { writeFile, mkdir, stat } from 'node:fs/promises';
import { readFileSync, existsSync } from 'node:fs';
import { createHash, randomBytes } from 'node:crypto';
import { connect as tlsConnect } from 'node:tls';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const TOKEN = '6A5AA1D4EAFF4E9FB37E23D68491D6F4';
const HOST = 'speech.platform.bing.com';
const PATH = '/consumer/speech/synthesize/readaloud/edge/v1';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36 Edg/130.0.0.0';
const ORIGIN = 'chrome-extension://jdiccldimpdaibmpdkjnbmckianbfold';
const VOICES = {
  'hoai-my': 'vi-VN-HoaiMyNeural',
  'nam-minh': 'vi-VN-NamMinhNeural',
};
const OUT_RATE = '-10%';

const ROOT = join(fileURLToPath(new URL('..', import.meta.url)));
const AUDIO = join(ROOT, 'public', 'assets', 'audio');
const DATA = join(ROOT, 'data', 'stories');
const BOOKS = {
  'chu-vit-xau-xi': { file: 'chu-vit-xau-xi.json' },
  'cay-tre-tram-dot': { file: 'cay-tre-tram-dot.json' },
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (...a) => console.log(new Date().toLocaleTimeString('vi-VN'), ...a);

function secMsGec() {
  let ticks = BigInt(Math.floor(Date.now() / 1000) + 11644473600) * 10000000n;
  ticks -= ticks % 30000000000n;
  return createHash('sha256').update(ticks.toString() + TOKEN).digest('hex').toUpperCase();
}

// ---- WebSocket tối giản qua TLS ----
function wsOpen(urlPath) {
  return new Promise((resolve, reject) => {
    const key = randomBytes(16).toString('base64');
    const socket = tlsConnect({ host: HOST, port: 443, servername: HOST }, () => {
      socket.write(
        `GET ${urlPath} HTTP/1.1\r\n` +
        `Host: ${HOST}\r\n` +
        `Upgrade: websocket\r\n` +
        `Connection: Upgrade\r\n` +
        `Sec-WebSocket-Key: ${key}\r\n` +
        `Sec-WebSocket-Version: 13\r\n` +
        `Origin: ${ORIGIN}\r\n` +
        `User-Agent: ${UA}\r\n\r\n`,
      );
    });
    socket.once('error', reject);
    let buf = Buffer.alloc(0);
    let handshaken = false;
    const api = { sendText, close, onText: () => {}, onBinary: () => {}, onClose: () => {} };
    function frame(opcode, payload) {
      const mask = randomBytes(4);
      let header;
      const len = payload.length;
      if (len < 126) { header = Buffer.from([0x80 | opcode, 0x80 | len]); }
      else if (len < 65536) { header = Buffer.alloc(4); header[0] = 0x80 | opcode; header[1] = 0x80 | 126; header.writeUInt16BE(len, 2); }
      else { header = Buffer.alloc(10); header[0] = 0x80 | opcode; header[1] = 0x80 | 127; header.writeBigUInt64BE(BigInt(len), 2); }
      const masked = Buffer.from(payload);
      for (let i = 0; i < masked.length; i++) masked[i] ^= mask[i % 4];
      socket.write(Buffer.concat([header, mask, masked]));
    }
    function sendText(s) { frame(1, Buffer.from(s, 'utf8')); }
    function close() { try { frame(8, Buffer.alloc(0)); socket.end(); } catch {} }
    function parseFrames() {
      while (true) {
        if (buf.length < 2) return;
        const b0 = buf[0], b1 = buf[1];
        const opcode = b0 & 0x0f;
        const masked = (b1 & 0x80) !== 0;
        let len = b1 & 0x7f, off = 2;
        if (len === 126) { if (buf.length < 4) return; len = buf.readUInt16BE(2); off = 4; }
        else if (len === 127) { if (buf.length < 10) return; len = Number(buf.readBigUInt64BE(2)); off = 10; }
        if (masked) off += 4;
        if (buf.length < off + len) return;
        const payload = buf.subarray(off, off + len);
        buf = buf.subarray(off + len);
        if (opcode === 1) api.onText(payload.toString('utf8'));
        else if (opcode === 2) api.onBinary(payload);
        else if (opcode === 8) { api.onClose(); socket.end(); return; }
        else if (opcode === 9) frame(10, payload); // ping → pong
      }
    }
    socket.on('data', (d) => {
      buf = Buffer.concat([buf, d]);
      if (!handshaken) {
        const idx = buf.indexOf('\r\n\r\n');
        if (idx === -1) return;
        const head = buf.subarray(0, idx).toString();
        if (!/HTTP\/1\.1 101/.test(head)) { reject(new Error('Bắt tay bị từ chối: ' + head.split('\r\n')[0])); socket.destroy(); return; }
        buf = buf.subarray(idx + 4);
        handshaken = true;
        resolve(api);
      }
      parseFrames();
    });
    socket.on('close', () => api.onClose());
  });
}

async function synthesize(voice, text, rate) {
  const connId = randomBytes(16).toString('hex');
  const ver = process.env.TTS_VER || '1-130.0.2849.68';
  const gec = process.env.TTS_NOGEC ? '' : `&Sec-MS-GEC=${secMsGec()}&Sec-MS-GEC-Version=${ver}`;
  const urlPath = `${PATH}?TrustedClientToken=${TOKEN}${gec}&ConnectionId=${connId}`;
  const ws = await wsOpen(urlPath);
  return new Promise((resolve, reject) => {
    const chunks = [];
    const timer = setTimeout(() => { try { ws.close(); } catch {} reject(new Error('timeout')); }, 90000);
    ws.onText = (t) => {
      if (t.includes('Path:turn.end')) { clearTimeout(timer); ws.close(); resolve(Buffer.concat(chunks)); }
    };
    ws.onBinary = (b) => {
      if (b.length < 3) return;
      const hlen = b.readUInt16BE(0);
      if (b.length > 2 + hlen) chunks.push(b.subarray(2 + hlen));
    };
    ws.onClose = () => { clearTimeout(timer); if (chunks.length) resolve(Buffer.concat(chunks)); else reject(new Error('đóng sớm')); };
    const ts = new Date().toISOString();
    ws.sendText(`X-Timestamp:${ts}\r\nContent-Type:application/json; charset=utf-8\r\nPath:speech.config\r\n\r\n` + JSON.stringify({
      context: { synthesis: { audio: { metadataoptions: { sentenceBoundaryEnabled: 'false', wordBoundaryEnabled: 'false' }, outputFormat: 'audio-24khz-48kbitrate-mono-mp3' } } },
    }));
    const clean = text.replace(/[«»“”<>"]/g, '').replace(/&/g, 'và');
    const ssml = `<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='vi-VN'><voice name='${voice}'><prosody rate='${rate}' pitch='+0Hz'>${clean}</prosody></voice></speak>`;
    ws.sendText(`X-RequestId:${randomBytes(16).toString('hex')}\r\nContent-Type:application/ssml+xml\r\nX-Timestamp:${ts}Z\r\nPath:ssml\r\n\r\n${ssml}`);
  });
}

function pageTexts(slug) {
  const st = JSON.parse(readFileSync(join(DATA, BOOKS[slug].file), 'utf8'));
  const pages = [{ key: 'cover', text: `${st.title}. ${st.subtitle}.` }];
  st.leozstudio.sections.forEach((s, i) => {
    pages.push({ key: 'p' + String(i + 1).padStart(2, '0'), text: [s.title + '.', ...s.paragraphs].join(' ') });
  });
  pages.push({ key: 'end', text: st.seedSentence });
  return pages;
}

async function main() {
  if (process.env.TTS_TEST) {
    const b = await synthesize(VOICES['hoai-my'], 'Chào bạn nhỏ. Tre ơi, tre đợi ai? Tre đợi cậu Khoai về.', OUT_RATE);
    console.log('TEST OK:', b.length, 'bytes');
    await writeFile(join(ROOT, '.tmp', 'tts-test.mp3'), b);
    return;
  }
  const want = process.argv[2];
  for (const s of (want && BOOKS[want] ? [want] : Object.keys(BOOKS))) {
    const pages = pageTexts(s);
    for (const [key, voice] of Object.entries(VOICES)) {
      const dir = join(AUDIO, s, key);
      await mkdir(dir, { recursive: true });
      for (const p of pages) {
        const file = join(dir, `${p.key}.mp3`);
        if (existsSync(file) && (await stat(file).catch(() => ({ size: 0 }))).size > 5000) continue;
        let ok = false;
        for (let t = 1; t <= 3 && !ok; t++) {
          try {
            const b = await synthesize(voice, p.text, OUT_RATE);
            if (b.length > 3000) { await writeFile(file, b); log(`✔ ${s}/${key}/${p.key}.mp3 (${(b.length / 1024).toFixed(0)} KB)`); ok = true; }
          } catch (e) { log(`  lần ${t} lỗi ${p.key}: ${e.message}`); await sleep(2000); }
        }
        if (!ok) log(`✗ bỏ qua ${s}/${key}/${p.key}`);
        await sleep(400);
      }
    }
  }
  log('✅ Xong sinh giọng đọc.');
  process.exit(0);
}

main().catch((e) => { console.error('❌', e.message); process.exit(1); });
