// Granskningsfilmen till App Review (engelska, stående iPhone 390×844 inspelad i 780×1688), ur spelet med Playwright:
//   node tools/granskningsfilm.cjs [ut.mp4]        → app/store/granskningsfilm.mp4
// Visar: första starten med guiden (dra Bella, Otto och Kasper till matskålarna, rastgården och badkaret, kvällen,
// dricksen, en matskål till, gåvan), spelets egen fråga om notiser, en hel dag till med drag till stationerna och pausen,
// kvällen, hundboken, bygglistan, garderoben, butiken (inget köp), uppdragen, kompisarna och menyn med «Show the guide
// again» och «More games from 8bitcat». Allt görs med riktiga drag och tryck (ringen visar var).
// Servrarna (statistik, kompisar) är låtsade, så inget skickas någonstans. Inga köp görs (i appen går de via StoreKit).
// Ladda upp: node asc/asc-app.mjs film app/store/granskningsfilm.mp4
const fs = require('fs'), os = require('os'), path = require('path'), http = require('http');
const { execFileSync } = require('child_process');
const { chromium } = require('D:/Qisy/QISYFrontend/QISYFrontend-1/node_modules/playwright');
const ROT = path.resolve(__dirname, '..'), SPEL = path.join(ROT, 'spel');
const UT = path.resolve(process.argv[2] || path.join(ROT, 'app', 'store', 'granskningsfilm.mp4'));
const W = 390, H = 844, DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'phfilm-'));
const TYP = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.json': 'application/json', '.m4a': 'audio/mp4', '.ttf': 'font/ttf' };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
setTimeout(() => { console.error('tidsgräns'); process.exit(2); }, 600000);

const INIT = `(() => {
  window.open = () => null; window.prompt = () => null;
  try { Object.defineProperty(navigator, 'share', { value: undefined, configurable: true }); } catch {}
  const ring = 'position:fixed;z-index:9;pointer-events:none;width:40px;height:40px;border-radius:50%;border:4px solid rgba(255,248,236,.95);background:rgba(217,104,74,.40);box-shadow:0 0 0 2px rgba(42,28,30,.6);';
  window.__dot = (x, y) => { const d = document.createElement('div'); d.style.cssText = ring + 'left:' + (x - 24) + 'px;top:' + (y - 24) + 'px;transition:opacity .45s, transform .45s'; document.body.appendChild(d); setTimeout(() => { d.style.opacity = '0'; d.style.transform = 'scale(1.5)'; }, 180); setTimeout(() => d.remove(), 700); };
  window.__finger = (x, y, on) => { let d = document.getElementById('__f'); if (!d) { d = document.createElement('div'); d.id = '__f'; d.style.cssText = ring; document.body.appendChild(d); } d.style.display = on ? 'block' : 'none'; d.style.left = (x - 24) + 'px'; d.style.top = (y - 24) + 'px'; };
})();`;
const VANNER = { ok: true, kod: '482915', vanner: [
  { kod: '222333', namn: 'Happy Paw', rang: 6, stjarnor: 7, inne: true },
  { kod: '555111', namn: 'Fluffy Tail', rang: 4, stjarnor: 3, inne: false },
] };

const srv = http.createServer((q, s) => { const f = path.join(SPEL, decodeURIComponent(q.url.split('?')[0])); if(!f.startsWith(SPEL) || !fs.existsSync(f) || fs.statSync(f).isDirectory()){ s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'Content-Type': TYP[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); }).listen(0, '127.0.0.1', async () => {
  const port = srv.address().port;
  const b = await chromium.launch({ channel: 'msedge' });
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'en-US', recordVideo: { dir: DIR, size: { width: W * 2, height: H * 2 } } });
  await ctx.addInitScript(INIT);
  const p = await ctx.newPage(), fel = [];
  p.on('pageerror', (e) => fel.push(String(e.stack || e)));
  await p.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
  await p.route('**/appar.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
  await p.route('**/8bitcat.github.io/**', (r) => r.fulfill({ status: 404, body: '' }));
  await p.route('**/puppyhotel.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'content-type' }, body: JSON.stringify(VANNER) }));
  let video = null;
  try {
    await p.goto(`http://127.0.0.1:${port}/index.html?lang=en&testkop=1&testnotis=1&notch=1`);
    await p.waitForFunction(() => window.SPEL, null, { timeout: 60000 });
    video = p.video();
    const kn = () => p.evaluate(() => window.SPEL.kn());
    const S = () => p.evaluate(() => { const s = window.SPEL.S(), C = window.SPEL.C, T = window.SPEL.T; return { steg: s.guide.steg, klar: s.guide.klar, fas: T.dag?.fas || 'morgon', modal: C.modal?.typ || null }; });
    const dra = async (a, b2) => { const x0 = a.x + a.w / 2, y0 = a.y + a.h / 2, x1 = b2.x + b2.w / 2, y1 = b2.y + b2.h / 2; await p.mouse.move(x0, y0); await p.mouse.down();
      for(let i = 1; i <= 18; i++){ const x = x0 + (x1 - x0) * i / 18, y = y0 + (y1 - y0) * i / 18; await p.mouse.move(x, y); await p.evaluate(([x, y]) => window.__finger(x, y, true), [x, y]); await sleep(28); }
      await p.mouse.up(); await p.evaluate(() => window.__finger(0, 0, false)); };
    const klick = async (x, y, vant) => { await p.evaluate(([x, y]) => window.__dot(x, y), [x, y]); await sleep(140); await p.mouse.click(x, y); await sleep(vant); };
    const tryck = async (id, vant = 1400) => {
      const k = (await kn()).filter((k) => k.id === id).pop();
      if(!k){ fel.push(`hittar ingen tryckyta ${id} (finns: ${(await kn()).map((k) => k.id).join(', ')})`); return false; }
      await klick(k.x + k.w / 2, k.y + k.h / 2, vant); return true;
    };
    const stang = (vant = 1000) => tryck('stang', vant);

    console.log('1 första starten och guiden');
    await sleep(2500);
    let senast = '';
    for(const T0 = Date.now(); Date.now() - T0 < 180000;){
      const s = await S(); if(s.klar) break;
      const m = await p.evaluate(() => window.SPEL.guideMal());
      if(!m || !m.mal){ await sleep(120); continue; }
      const k = m.mal, nytt = m.mal.id + s.steg !== senast; senast = m.mal.id + s.steg;
      if(nytt) await sleep(1600);   // hinn läsa guidens text
      if(m.drag && m.mal2){ const st = (await kn()).filter((q) => q.id === m.mal2).pop(); if(st) await dra(k, st); await sleep(900); }
      else await klick(k.x + k.w / 2, k.y + k.h / 2, 900);
    }
    if(!(await S()).klar) fel.push('guiden blev inte klar');
    console.log('2 spelets egen fråga om notiser');
    await sleep(2500);
    if((await S()).modal === 'notis') await tryck('notisJa', 2000);
    for(let i = 0; i < 3 && (await S()).modal; i++) await stang();
    console.log('3 en hel dag: dra varje hund till rätt station');
    await sleep(1500);
    await tryck('navOppna', 2000);
    const BEH = { mat: 'mat', lek: 'rast', bad: 'bad', sov: 'sov', fon: 'fon', spring: 'agility', sim: 'pool', vet: 'vet' };
    let pausad = false;
    for(const T0 = Date.now(); Date.now() - T0 < 120000 && (await S()).fas === 'dag';){
      const g = await p.evaluate(() => window.SPEL.gaster()), k = await kn();
      const q = g.find((q) => q.inne && !q.st && q.behov.length && k.some((x) => x.id === 'hund_' + q.namn) && k.some((x) => x.id === 'st_' + BEH[q.behov[0]]));
      if(q){ await dra(k.find((x) => x.id === 'hund_' + q.namn), k.find((x) => x.id === 'st_' + BEH[q.behov[0]])); await sleep(700);
        if(!pausad){ pausad = true; await tryck('paus', 2200); await tryck('pausFortsatt', 1000); } }
      else await sleep(400);
    }
    console.log('4 kvällen');
    for(let i = 0; i < 80 && (await S()).fas === 'kvall'; i++) await sleep(400);
    await sleep(2500);
    if((await S()).modal === 'kvall'){ await tryck('kvallHamta', 2500); }
    for(let i = 0; i < 3 && (await S()).modal; i++){ await sleep(1200); await stang(); }
    console.log('5 hundboken och garderoben');
    await tryck('navHundar', 2500); await tryck('flik_raser', 2200); await stang();
    await tryck('navGarderob', 2500); await stang();
    console.log('6 bygget');
    await tryck('navBygg', 3000); await stang();
    console.log('7 butiken (inget köp)');
    await tryck('navButik', 4500); await stang();
    console.log('8 uppdragen och målen');
    await tryck('sidUppdrag', 2500); await stang();
    await tryck('sidMal', 2500); await stang();
    console.log('9 menyn: kompisar, fler spel, guiden igen');
    await tryck('meny', 2500);
    await tryck('menyKompisar', 3000); await stang(); await tryck('meny', 1500);
    await tryck('menyFler', 3000); await stang(); await tryck('meny', 1500);
    await tryck('menyGuide', 3000);
    await sleep(1000);
    if(fel.length) throw new Error('filmen: ' + fel.join(' | '));
  } finally {
    await ctx.close(); await b.close(); srv.close();
    const webm = video ? await video.path() : null;
    if(webm && fs.existsSync(webm)){
      fs.mkdirSync(path.dirname(UT), { recursive: true });
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', webm, '-vf', 'scale=720:-2', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '23', '-r', '30', '-movflags', '+faststart', UT]);
      const dur = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', UT]).toString().trim();
      console.log(`Filmen: ${UT} (${(fs.statSync(UT).size / 1e6).toFixed(1)} MB, ${Math.round(+dur)} s)`);
    }
    console.log(fel.length ? 'FEL:\n' + fel.join('\n') : 'inga fel');
    process.exit(fel.length ? 1 : 0);
  }
});
