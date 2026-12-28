// sunucu.dart ile aynı işi yapar. Dart çalışmazsa:  node yedek/sunucu.js
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto');
let durum = '{"v":0}', surum = 0; const olaylar = [];
const port = +(process.argv[2] || 8080), web = path.join(__dirname, '..', 'web');
const anahtar = process.env.ANAHTAR || String(crypto.randomInt(100000, 1000000));
const sayfalar = { '/': 'telefon.html', '/tahta': 'tahta.html', '/qrcode.js': 'qrcode.js', '/font-1.woff2': 'font-1.woff2', '/font-2.woff2': 'font-2.woff2' };
const tur = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.woff2': 'font/woff2' };
const adresler = () => Object.values(os.networkInterfaces()).flat().filter(a => a.family === 'IPv4' && !a.internal).map(a => a.address)
  .sort((a, b) => !a.startsWith('192.168.') - !b.startsWith('192.168.'));
const govde = (q, max) => new Promise((ok, no) => { const p = []; let n = 0; q.on('data', d => { n += d.length; if (n > max) no(Error('uzun')); else p.push(d); }); q.on('end', () => ok(Buffer.concat(p).toString('utf8'))); q.on('error', no); });
http.createServer(async (q, r) => {
  try {
    const u = new URL(q.url, 'http://x'), y = u.pathname, s = u.searchParams, tahta = s.get('k') === anahtar;
    const json = t => { r.setHeader('Content-Type', 'application/json; charset=utf-8'); r.end(t); };
    r.setHeader('Cache-Control', 'no-store');
    if (q.method === 'GET' && Object.hasOwn(sayfalar, y)) {
      if (y === '/tahta' && !tahta) { r.statusCode = 403; r.setHeader('Content-Type', 'text/html; charset=utf-8'); return r.end('Tahta adresini terminalden kopyala.'); }
      r.setHeader('Content-Type', tur[path.extname(sayfalar[y])]); return r.end(fs.readFileSync(path.join(web, sayfalar[y])));
    }
    if (q.method === 'GET' && y === '/api/durum') { if (s.get('v') === String(surum)) { r.statusCode = 204; return r.end(); } return json(`{"surum":${surum},"durum":${durum}}`); }
    if (q.method === 'POST' && y === '/api/olay') { olaylar.push(JSON.parse(await govde(q, 2000))); r.statusCode = 204; return r.end(); }
    if (tahta && q.method === 'POST' && y === '/api/durum') { const t = await govde(q, 2e6); JSON.parse(t); durum = t; surum++; r.statusCode = 204; return r.end(); }
    if (tahta && q.method === 'GET' && y === '/api/olaylar') { const n = Math.min(Math.max(parseInt(s.get('sonra')) || 0, 0), olaylar.length); return json(JSON.stringify({ son: olaylar.length, olaylar: olaylar.slice(n) })); }
    if (tahta && q.method === 'GET' && y === '/api/bilgi') return json(JSON.stringify({ adresler: adresler().map(a => `http://${a}:${port}`) }));
    r.statusCode = 404; r.end();
  } catch { try { r.statusCode = 400; r.end(); } catch { } }
}).listen(port, '0.0.0.0', () => {
  console.log(`\n  TAHTA (bu bilgisayarda aç):\n  http://localhost:${port}/tahta?k=${anahtar}\n\n  TELEFONLAR:`);
  adresler().forEach(a => console.log(`  http://${a}:${port}`)); console.log('\n  Kapatmak için Ctrl+C');
});
