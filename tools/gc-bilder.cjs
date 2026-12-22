// Ritar Game Center-prestationernas bilder (s5, 1.0.1) i spelets Drömgården-stil: en medalj på 32×32 bildpunkter
// förstorad ×16 utan utjämning till 512×512 (Apple: PNG 512 eller 1024, RGB). Ringen är brons, silver eller guld efter
// poängen, skivan har prestationens färg och motivet är spelets egna ikoner (spel/js/grafik.js). Ingen text i bilden,
// så samma bild går till alla 15 språkversioner. Sparas i app/store/gc/<id>.png (id:n ur app/gamecenter.json).
//   node tools/gc-bilder.cjs            (sedan node asc/asc-gamecenter.mjs allt)
const fs = require('fs'), path = require('path'), http = require('http'), { execFileSync } = require('child_process');
const { chromium } = require('D:/Qisy/QISYFrontend/QISYFrontend-1/node_modules/playwright');
const ROT = path.resolve(__dirname, '..'), SPEL = path.join(ROT, 'spel'), UT = path.join(ROT, 'app', 'store', 'gc');
const SPEC = JSON.parse(fs.readFileSync(path.join(ROT, 'app', 'gamecenter.json'), 'utf8'));
const TYP = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8' };
// id → [skivans färg, motiv (G.ikon-namn), småbilder [[G.mini-namn, x, y]]]
const MOTIV = {
  forsta_dagen:      [0xb8d8ff, 'sol', []],
  forsta_stamgasten: [0xf2dca0, 'hund', [['hjarta', 20, 19]]],
  forsta_perfekta:   [0x6cc4e4, 'stjarna', []],
  perfekt_10:        [0xa874d0, 'stjarna', [['stjarna', 3, 14], ['stjarna', 20, 14]]],
  hundar_100:        [0xc8ec78, 'tass', []],
  bad_100:           [0xa8e4f0, 'st_bad', []],
  hundhotellet:      [0xff9a84, 'dorr', []],
  hundboken:         [0xfff0a0, 'bok', []],
  vanner_5:          [0xffc8dc, 'hjarta', [['tass', 19, 19]]],
  tassbo_grand:      [0xe0b8f0, 'kop_tassbo', []],
};
const SIDA = `<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,"><script src="js/kit.js"></script>
<script type="module">
import * as G from './js/grafik.js';
const A = window.ARK, Pix = A.Pix, mix = A.mix, mul = A.mul;
const RING = { brons: [0xf0c890, 0xd09858, 0xa46a3a, 0x7c4a2a], silver: [0xfff8ec, 0xe2dcd2, 0xb4aaa0, 0x7c706a], guld: [0xfff0a0, 0xf6d050, 0xd8a030, 0xa87020] };
window.__medalj = (farg, motiv, smatt, ring) => {
  const P = Pix(32, 32), R = RING[ring], c = 15.5;
  const ljus = mix(farg, 0xfff6dc, 0.4), skugga = mix(mul(farg, 0.8), 0x4a2a40, 0.14);
  for(let y = 0; y < 32; y++) for(let x = 0; x < 32; x++){
    const dx = x + 0.5 - 16, dy = y + 0.5 - 16, d = Math.hypot(dx, dy), uv = dx + dy < 0;   // uv: övre vänstra halvan (ljuset)
    if(d > 15.6) continue;
    if(d > 14.6) P.px(x, y, R[3]);                                  // ytterkanten (mörkaste tonen, ingen svart kontur)
    else if(d > 12.2) P.px(x, y, d > 13.4 ? (uv ? R[0] : R[2]) : R[1]);   // ringen: ljus uppe till vänster, skugga nere till höger
    else if(d > 11.2) P.px(x, y, uv ? skugga : ljus);               // skivan ligger nedsänkt: skuggkant uppe till vänster
    else P.px(x, y, farg);
  }
  for(const [x, y] of [[9, 3], [7, 4], [5, 6], [4, 8]]) P.px(x, y, 0xfffaf0);   // glans på ringen
  const u = document.createElement('canvas'); u.width = u.height = 32; const g = u.getContext('2d'); g.imageSmoothingEnabled = false;
  g.fillStyle = '#fff6e6'; g.fillRect(0, 0, 32, 32); g.drawImage(P.canvas(), 0, 0);
  const m = G.ikon(motiv);
  g.drawImage(m, Math.round((32 - m.width) / 2), Math.round((32 - m.height) / 2));
  for(const [n, x, y] of smatt) g.drawImage(G.mini(n), x, y);
  const s = document.createElement('canvas'); s.width = s.height = 512; const h = s.getContext('2d'); h.imageSmoothingEnabled = false;
  h.drawImage(u, 0, 0, 512, 512); return s.toDataURL('image/png');
};
</script>`;
const srv = http.createServer((q, s) => { const u = decodeURIComponent(q.url.split('?')[0]);
  if(u === '/__gc.html'){ s.writeHead(200, { 'Content-Type': TYP['.html'] }); return s.end(SIDA); }
  const f = path.join(SPEL, u); if(!f.startsWith(SPEL) || !fs.existsSync(f) || fs.statSync(f).isDirectory()){ s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'Content-Type': TYP[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); }).listen(0, '127.0.0.1', async () => {
  const b = await chromium.launch({ channel: 'msedge' }), p = await b.newPage(), fel = [];
  p.on('console', m => { if(m.type() === 'error') fel.push('konsol: ' + m.text()); }); p.on('pageerror', e => fel.push(String(e)));
  await p.goto(`http://127.0.0.1:${srv.address().port}/__gc.html`); await p.waitForFunction(() => window.__medalj, null, { timeout: 30000 }).catch(() => fel.push('sidan blev aldrig klar'));
  fs.mkdirSync(UT, { recursive: true });
  const filer = [];
  for(const a of SPEC.achievements){
    const m = MOTIV[a.id]; if(!m){ fel.push('inget motiv för ' + a.id); continue; }
    const ring = a.poang >= 100 ? 'guld' : a.poang >= 25 ? 'silver' : 'brons';
    const d = await p.evaluate(([f, mo, sm, r]) => window.__medalj(f, mo, sm, r), [m[0], m[1], m[2], ring]).catch((e) => { fel.push(a.id + ': ' + e.message); return null; });
    if(!d) continue;
    const f = path.join(ROT, 'app', a.bild); fs.writeFileSync(f, Buffer.from(d.split(',')[1], 'base64')); filer.push(f);
  }
  await b.close(); srv.close();
  if(fel.length){ console.error(fel.join('\n')); process.exit(1); }
  // RGB utan alfa (som appikonen)
  console.log(execFileSync('python', ['-c', "from PIL import Image\nimport sys\nfor f in sys.argv[1:]:\n    Image.open(f).convert('RGB').save(f)\n    i = Image.open(f); print(f.replace(chr(92), '/').split('/')[-1], i.mode, i.size)", ...filer]).toString().trim());
  console.log(`✓ ${filer.length} bilder i app/store/gc/`); process.exit(0);
});
