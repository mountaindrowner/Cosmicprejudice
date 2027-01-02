// The small picture for the shop page: dist/thumbnail/thumbnail.png, 630 by 500. The spring morning that the title page begins with, and nothing the matter anywhere in it.
//   NODE_PATH=$(npm root -g) node tools/itch/thumbnail.js        (made from the game's own picture and letters; nothing bought)
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), R = path.join(__dirname, '../..'), G = path.join(R, 'game'), O = path.join(R, 'dist/thumbnail');
(async () => {
  const sv = http.createServer((q, r) => { const f = path.join(G, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': f.endsWith('.html') ? 'text/html' : f.endsWith('.js') ? 'text/javascript' : 'application/octet-stream' }); r.end(b); }); }).listen(0); const port = sv.address().port;
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 630, height: 500 } }); await p.goto(`http://localhost:${port}/index.html`); await p.waitForFunction(() => typeof IMG !== 'undefined' && IMG.title_now && IMG.tt_pair, null, { timeout: 30000 }); await p.waitForTimeout(1500);
  const url = await p.evaluate(async () => {
    const pair = IMG.tt_pair; delete IMG.tt_pair; TitlePic.set(0); /* the two people stand elsewhere in this one */ const Z = 3, X = 6, Y = 58, c = document.createElement('canvas'); c.width = 630; c.height = 500; const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    g.drawImage(IMG.title_now, -X * Z, -Y * Z, 216 * Z, 384 * Z);
    g.drawImage(pair, (62 - X) * Z, (203 - Y) * Z, pair.width * Z, pair.height * Z);
    const haze = g.createLinearGradient(0, 0, 0, 190); haze.addColorStop(0, 'rgba(252,250,242,.74)'); haze.addColorStop(.6, 'rgba(252,250,242,.6)'); haze.addColorStop(1, 'rgba(252,250,242,0)'); g.fillStyle = haze; g.fillRect(0, 0, 630, 190); // a light mist, for the letters to be read against
    g.textAlign = 'center'; g.fillStyle = '#7a1f3d'; const it = [...document.fonts].find(f => f.style === 'italic'); await it.load(); let s = 80; do g.font = `italic ${--s}px ${it.family}`; while (g.measureText('Things Not Spoken Of').width > 566); g.fillText('Things Not Spoken Of', 315, 84);
    return [c.toDataURL('image/png')]; });
  fs.mkdirSync(O, { recursive: true }); fs.writeFileSync(path.join(O, 'thumbnail.png'), Buffer.from(url[0].split(',')[1], 'base64')); console.log('made'); await b.close(); sv.close();
})();
