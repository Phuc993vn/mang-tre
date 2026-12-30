// Măng Tre — máy chủ tĩnh nhỏ, không phụ thuộc (Node >= 16)
// Chạy: node server.mjs [port]   (mặc định 8147)
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('.', import.meta.url));
const PORT = Number(process.argv[2]) || 8147;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.mp3': 'audio/mpeg',
  '.m4a': 'audio/mp4',
  '.ogg': 'audio/ogg',
  '.ico': 'image/x-icon',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
};

// /...    -> tệp ở gốc repo (site tĩnh chạy được cả local lẫn GitHub Pages)
// /data/  -> data/...
function resolve(urlPath) {
  const clean = decodeURIComponent(urlPath.split('?')[0]);
  if (clean.startsWith('/data/')) return { file: join(ROOT, 'data', clean.slice(6)), status: true };
  const sub = clean === '/' ? 'index.html' : clean.slice(1);
  return { file: join(ROOT, sub), status: true };
}

const server = http.createServer(async (req, res) => {
  try {
    const { file } = resolve(req.url);
    const safe = normalize(file);
    if (!safe.startsWith(ROOT)) throw new Error('bad path');
    const buf = await readFile(safe);
    res.writeHead(200, {
      'content-type': MIME[extname(safe).toLowerCase()] || 'application/octet-stream',
      'cache-control': 'no-cache',
    });
    res.end(buf);
  } catch {
    res.writeHead(404, { 'content-type': 'text/html; charset=utf-8' });
    res.end('<h1>404 — Không tìm thấy trang</h1><p><a href="/">Về kệ truyện</a></p>');
  }
});

server.listen(PORT, () => {
  console.log(`Măng Tre đang chạy:  http://localhost:${PORT}`);
});
