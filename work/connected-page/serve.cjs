// Preview the production path and the standalone player on loopback only.
// From the project root, run node work/connected-page/serve.cjs
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const root = fs.realpathSync(path.resolve(__dirname, '../../outputs'));
const mount = '/stillworld/';
const port = 18769;
const types = {
  html: 'text/html; charset=utf-8', css: 'text/css; charset=utf-8',
  js: 'text/javascript; charset=utf-8', mjs: 'text/javascript; charset=utf-8',
  json: 'application/json', zip: 'application/zip', vtt: 'text/vtt; charset=utf-8',
  jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp',
  avif: 'image/avif', svg: 'image/svg+xml', gif: 'image/gif', ico: 'image/x-icon',
  woff: 'font/woff', woff2: 'font/woff2', ttf: 'font/ttf', otf: 'font/otf',
  mp4: 'video/mp4', webm: 'video/webm', mp3: 'audio/mpeg', m4a: 'audio/mp4',
  wav: 'audio/wav', ogg: 'audio/ogg'
};

function resolveFile(url) {
  if (!url.startsWith(mount)) return;
  const rel = url.slice(mount.length) || 'index.html';
  const player = /^STILLWORLD-First-Light\.(html|zip)$/.test(rel);
  const asset = rel.startsWith('stillworld/') && rel.split('/').every(piece =>
    piece && !piece.startsWith('.') && !/[\\\x00-\x1f]/.test(piece));
  if (rel !== 'index.html' && !player && !asset) return;
  const file = path.join(root, rel);
  const type = types[path.extname(file).slice(1).toLowerCase()];
  if (!type || typeof type !== 'string' || fs.realpathSync(file) !== file) return;
  const info = fs.statSync(file);
  if (info.isFile()) return { file, type, size: info.size };
}

// Support WebKit's two-byte probe, open-ended requests and suffix ranges.
function byteRange(header, size) {
  const parts = /^bytes=(\d*)-(\d*)$/i.exec(header.trim());
  if (!parts || !(parts[1] || parts[2])) return;
  const start = parts[1] ? Number(parts[1]) : Math.max(0, size - Number(parts[2]));
  const end = parts[1] && parts[2] ? Math.min(size - 1, Number(parts[2])) : size - 1;
  if (start <= end) return { start, end };
}

http.createServer((req, res) => {
  const finish = (status, headers = {}) => res.writeHead(status, headers).end();
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (req.method !== 'GET' && req.method !== 'HEAD') return finish(405, { Allow: 'GET, HEAD' });
  let item;
  try {
    const url = decodeURIComponent(req.url.split('?')[0]);
    if (url === '/' || url === '/stillworld') return finish(302, { Location: mount });
    item = resolveFile(url);
  } catch (err) {
    return finish(err instanceof URIError ? 400 : 404);
  }
  if (!item) return finish(404);
  const { file, type, size } = item;
  const headers = { 'Content-Type': type, 'Accept-Ranges': 'bytes', 'Content-Length': size };
  let range;
  if (req.headers.range) {
    range = byteRange(req.headers.range, size);
    if (!range) return finish(416, { 'Content-Range': 'bytes */' + size });
    headers['Content-Range'] = `bytes ${range.start}-${range.end}/${size}`;
    headers['Content-Length'] = range.end - range.start + 1;
  }
  res.writeHead(range ? 206 : 200, headers);
  if (req.method === 'HEAD') return res.end();
  const input = fs.createReadStream(file, range);
  res.on('close', () => input.destroy());
  input.on('error', () => res.destroy());
  input.pipe(res);
}).listen(port, '127.0.0.1', () => {
  console.log(`http://127.0.0.1:${port}${mount} (PID ${process.pid})`);
});
