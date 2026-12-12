// Proje klasörünü yerel olarak sunar (ES modülleri için). sun(port) -> Promise<server>
const http = require('http'), fs = require('fs'), path = require('path');
const KOK = path.resolve(__dirname, '..');
const TUR = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.svg': 'image/svg+xml' };
module.exports = (port = 8765) => new Promise(ok => {
  const s = http.createServer((q, r) => {
    const f = path.join(KOK, decodeURIComponent(q.url.split('?')[0]));
    if (!f.startsWith(KOK) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': TUR[path.extname(f)] || 'application/octet-stream' });
    fs.createReadStream(f).pipe(r);
  });
  s.listen(port, '127.0.0.1', () => ok(s));
});
