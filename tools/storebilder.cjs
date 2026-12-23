// Skärmbilder till App Store ur det riktiga spelet (aldrig startbilden, APPLE-FEL B 2.3.3), stående, med en rubrik ovanför (K27).
//   node tools/storebilder.cjs [en|sv|de…|alla]   → app/store/skarmbilder/<spelspråk>/iphone69-N.png (1320×2868)
//   node tools/storebilder.cjs iap                → app/store/iap/granskning.jpg (butiken med köpen, 1206×2622)
//   node tools/storebilder.cjs iap julkorg|pass   → app/store/iap/julkorg.jpg / pass.jpg (granskningsbilden för de nya köpen p7/p8)
// Bara 6,9" behövs: Apple skalar ner till 6,5" (UIDeviceFamily [1], ingen iPad).
// Dagiset byggs upp med spelets egna funktioner (nivå 6, stationer, stamgäster med kläder) innan bilderna tas.
// Bilderna: 1 dagiset mitt på dagen med en hund på väg (kärnmomentet), 2 badet och stationerna, 3 kvällen när ägarna
// hämtar, 4 hundboken, 5 garderoben.
const fs = require('fs'), path = require('path'), http = require('http');
const { chromium } = require('D:/Qisy/QISYFrontend/QISYFrontend-1/node_modules/playwright');
const ROT = path.resolve(__dirname, '..'), SPEL = path.join(ROT, 'spel');
const ALLA = ['en', 'sv', 'de', 'fr', 'es', 'it', 'pt', 'nl', 'da', 'nb', 'fi', 'pl', 'tr', 'id', 'ms'];
const IAP = process.argv[2] === 'iap', IAPK = IAP ? process.argv[3] || '' : '';
const SPRAK = IAP ? ['en'] : process.argv[2] === 'alla' ? ALLA : process.argv[2] ? [process.argv[2]] : ['en', 'sv'];
const VP = IAP ? { w: 402, h: 874 } : { w: 440, h: 956 };   // × 3 = 1206×2622 / 1320×2868
const TYP = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.json': 'application/json', '.m4a': 'audio/mp4', '.ttf': 'font/ttf' };
setTimeout(() => { console.error('tidsgräns'); process.exit(2); }, 1500000);

// rubrikerna (K27), en per bild och språk
const RUBRIK = {
  en: ['Run your own dog daycare', 'Feed, bathe and play', 'Happy dogs come back', 'Twelve breeds to meet', 'Dress up your regulars'],
  sv: ['Driv ditt eget hunddagis', 'Mata, bada och lek', 'Glada hundar kommer tillbaka', 'Tolv raser att lära känna', 'Klä upp stamgästerna'],
  de: ['Führe deine eigene Hundetagesstätte', 'Füttern, baden und spielen', 'Glückliche Hunde kommen wieder', 'Zwölf Rassen kennenlernen', 'Style deine Stammgäste'],
  fr: ['Dirige ta propre garderie canine', 'Nourris, baigne et joue', 'Les chiens heureux reviennent', 'Douze races à découvrir', 'Habille tes habitués'],
  es: ['Dirige tu propia guardería canina', 'Alimenta, baña y juega', 'Los perros felices vuelven', 'Doce razas por conocer', 'Viste a tus clientes fijos'],
  it: ['Gestisci il tuo asilo per cani', 'Nutri, lava e gioca', 'I cani felici tornano', 'Dodici razze da conoscere', 'Vesti i tuoi clienti fissi'],
  pt: ['Cuide da sua creche de cães', 'Alimente, dê banho e brinque', 'Cães felizes voltam', 'Doze raças para conhecer', 'Vista seus clientes fiéis'],
  nl: ['Run je eigen hondenopvang', 'Voeren, wassen en spelen', 'Blije honden komen terug', 'Twaalf rassen om te leren kennen', 'Kleed je vaste gasten aan'],
  da: ['Driv din egen hundepasning', 'Fodr, bad og leg', 'Glade hunde kommer igen', 'Tolv racer at lære at kende', 'Klæd stamgæsterne ud'],
  nb: ['Driv din egen hundebarnehage', 'Mat, bad og lek', 'Glade hunder kommer tilbake', 'Tolv raser å bli kjent med', 'Kle opp stamgjestene'],
  fi: ['Pyöritä omaa koirapäiväkotia', 'Ruoki, kylvetä ja leiki', 'Iloiset koirat palaavat', 'Kaksitoista rotua tutustuttavaksi', 'Pue vakioasiakkaasi'],
  pl: ['Prowadź własne przedszkole dla psów', 'Karm, kąp i baw się', 'Szczęśliwe psy wracają', 'Dwanaście ras do poznania', 'Przebierz stałych gości'],
  tr: ['Kendi köpek kreşini yönet', 'Besle, yıka ve oyna', 'Mutlu köpekler geri gelir', 'Tanışacak on iki ırk', 'Müdavimlerini giydir'],
  id: ['Kelola penitipan anjingmu sendiri', 'Beri makan, mandikan, bermain', 'Anjing bahagia kembali lagi', 'Dua belas ras untuk dikenal', 'Dandani pelanggan setiamu'],
  ms: ['Uruskan taska anjing anda sendiri', 'Beri makan, mandi dan bermain', 'Anjing gembira datang semula', 'Dua belas baka untuk dikenali', 'Hias pelanggan tetap anda'],
};

// bygger ett dagis på nivå 6 med spelets egna funktioner (i sidan)
async function byggDagis(pg) {
  await pg.evaluate(async () => {
    const sp = await import('./js/spel.js'), SP = window.SPEL, S = SP.S();
    S.guide = { steg: 6, klar: true }; S.introKlar = true; SP.T.dag = null; SP.T.agare = []; S.startpaket.visad = 1; S.sessioner = 30; S.tips = { oppna: 1, stam: 1 };
    for (let i = 0; i < 5; i++) { S.mynt = 1e7; SP.nastaNiva(true); SP.C.modal = null; }
    for (const [id, n] of [['mat', 3], ['rast', 2], ['bad', 2], ['sov', 3], ['fon', 1], ['agility', 1], ['pool', 1]]) S.st[id] = { n };
    S.bygger = {};
    const klad = [['rosa', 'rod', null], [null, 'gul', 'bla'], ['bla', null, 'rod'], ['gron', 'lila', null], ['rod', 'rosa', 'gron'], [null, 'bla', null]];
    [['Bella', 'tax', 0], ['Otto', 'golden', 0], ['Kasper', 'mops', 1], ['Molly', 'beagle', 0], ['Sixten', 'vallhund', 1], ['Luna', 'pudel', 0]].forEach(([namn, ras, v], i) => {
      const h = sp.nyHund({ namn, ras, v }); h.stamgast = true; h.veckodag = (new Date().getDay() + i) % 7; h.vanskap = 5 - (i % 4); h.glada = 10;
      const [ha, ro, tr] = klad[i]; h.klad = { halsband: ha, rosett: ro, troja: tr }; });
    for (const r of ['tax', 'mops', 'golden', 'beagle', 'vallhund', 'pudel']) S.raser[r] = { 0: true, 1: r !== 'pudel' };
    S.hjartan = 412; S.betyg = 4.6; S.dag = 20; S.tot.hundar = 96; S.mynt = 18450; S.gava.senast = ''; SP.spara();
  });
}
const srv = http.createServer((q, s) => { const f = path.join(SPEL, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(SPEL) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'Content-Type': TYP[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); }).listen(0, '127.0.0.1', async () => {
  const port = srv.address().port, fel = [];
  const br = await chromium.launch({ channel: 'msedge', args: ['--use-angle=d3d11'] });
  const font = 'data:font/ttf;base64,' + fs.readFileSync(path.join(SPEL, 'fonts', 'PixelifySans.ttf')).toString('base64');
  for (const lang of SPRAK) {
    const pg = await br.newPage({ viewport: { width: VP.w, height: VP.h }, deviceScaleFactor: 3 });
    pg.on('pageerror', (e) => fel.push(`${lang}: ${e.message}`));
    await pg.route(/stats\.8bitcat\.io|appar\.8bitcat\.io|puppyhotel\.8bitcat\.io|github\.io/, (r) => r.fulfill({ status: 503, body: '' }));
    await pg.addInitScript(() => { if (!sessionStorage.getItem('lagd')) { localStorage.clear(); sessionStorage.setItem('lagd', '1'); } });
    await pg.goto(`http://127.0.0.1:${port}/index.html?lang=${lang}&notch=1${IAP ? '&testkop=1' : ''}`);
    await pg.waitForFunction(() => window.SPEL, null, { timeout: 60000 });
    const ev = (f, a) => pg.evaluate(f, a);
    const stang = () => ev(() => { window.SPEL.C.modal = null; });
    const tryck = async (re) => { const k = (await ev(() => window.SPEL.kn())).filter((k) => re.test(k.id || '')).pop(); if (!k) { fel.push(`${lang}: ingen tryckyta ${re}`); return; } await pg.mouse.click(k.x + k.w / 2, k.y + k.h / 2); await pg.waitForTimeout(600); };
    await pg.waitForTimeout(1200); await byggDagis(pg); await stang(); await pg.waitForTimeout(400);
    if (IAP && IAPK) {
      // p7: Julkorgen i butiken under julveckan · p8: säsongspasset under en säsong (granskaren ser var köpet finns)
      const mapp = path.join(ROT, 'app', 'store', 'iap'); fs.mkdirSync(mapp, { recursive: true });
      await ev((k) => { const SP = window.SPEL; SP.datum(k === 'julkorg' ? '2026-12-28' : '2027-01-08'); SP.T.ko.length = 0; SP.C.modal = null; if(k === 'pass'){ SP.passTassar(60); } }, IAPK);
      await pg.waitForTimeout(500); await ev((k) => { const SP = window.SPEL; SP.T.ko.length = 0; if(k === 'julkorg') SP.oppna('butik', { markera: 'julkorg', plats: 'meny' }); else SP.oppna('pass'); }, IAPK);
      await pg.waitForTimeout(700); await ev(() => { const SP = window.SPEL; SP.C.toast.length = 0; SP.T.fx.length = 0; SP.T.flyg.length = 0; }); await pg.waitForTimeout(80);
      const fil = path.join(mapp, IAPK + '.jpg'); await pg.screenshot({ path: fil, type: 'jpeg', quality: 92 });
      console.log('✓ app/store/iap/' + IAPK + '.jpg'); await pg.close(); continue;
    }
    if (IAP) {
      const mapp = path.join(ROT, 'app', 'store', 'iap'); fs.mkdirSync(mapp, { recursive: true });
      await tryck(/^navButik$/); await pg.waitForTimeout(600); await ev(() => { window.SPEL.C.toast.length = 0; }); await pg.waitForTimeout(80);
      await pg.screenshot({ path: path.join(mapp, 'granskning.jpg'), type: 'jpeg', quality: 92 });
      console.log('✓ app/store/iap/granskning.jpg'); await pg.close(); continue;
    }
    const mapp = path.join(ROT, 'app', 'store', 'skarmbilder', lang); fs.mkdirSync(mapp, { recursive: true });
    for (const f of fs.readdirSync(mapp)) if (f.startsWith('iphone69-')) fs.unlinkSync(path.join(mapp, f));
    const raa = []; const bild = async (vanta) => { await pg.waitForTimeout(vanta); await ev(() => { window.SPEL.C.toast.length = 0; window.SPEL.T.tipsNu = null; }); await pg.waitForTimeout(60); raa.push(await pg.screenshot()); };
    // 1 dagiset mitt på dagen: alla hundar inne, några på stationerna, en dras till badkaret
    await ev(() => { const SP = window.SPEL; SP.oppnaDagen(); const d = SP.T.dag; for (const q of d.gaster) q.kommer = 0;
      // behoven väljs så att bilden visar många stationer
      const beh = [['bad'], ['mat'], ['lek'], ['sov'], ['bad', 'fon'], ['spring'], ['mat'], ['sim'], ['lek']];
      d.gaster.forEach((q, i) => { q.behov = beh[i % beh.length].slice(); q.antal = q.behov.length; q.humor = 62 + (i * 13) % 35; }); });
    await pg.waitForTimeout(2500);
    await ev(() => { const SP = window.SPEL, d = SP.T.dag; d.gaster.slice(1, 4).forEach((q) => SP.skicka(q.id, { mat: 'mat', lek: 'rast', sov: 'sov', spring: 'agility', sim: 'pool' }[q.behov[0]] || 'mat')); });
    await pg.waitForTimeout(1800);
    { const g = await ev(() => window.SPEL.gaster()), k = await ev(() => window.SPEL.kn()), q = g.find((x) => x.inne && !x.st && x.behov[0] === 'bad');
      const a = q && k.find((x) => x.id === 'hund_' + q.namn), st = k.find((x) => x.id === 'st_bad');
      if (a && st) { await pg.mouse.move(a.x + a.w / 2, a.y + a.h / 2); await pg.mouse.down(); await pg.mouse.move((a.x + st.x + st.w / 2) / 2 + 20, (a.y + st.y + st.h / 2) / 2, { steps: 10 }); await bild(150); await pg.mouse.up(); } else await bild(200); }
    // 2 badet och stationerna: skrolla så att badkaret, sovrummet och poolen syns
    await ev(() => { const SP = window.SPEL, d = SP.T.dag; for (const q of d.gaster) if (!q.st && q.behov[0] === 'bad') SP.skicka(q.id, 'bad'); SP.cam.y = 150; });
    await pg.waitForTimeout(1600); await bild(0);
    // 3 kvällen: ägarna hämtar och mynten flyger
    await ev(() => { const SP = window.SPEL; SP.cam.y = 0; for (const q of SP.T.dag.gaster) { q.behov = []; q.humor = 90; } SP.startaKvall(); });
    await pg.waitForTimeout(3400); await bild(0);
    await ev(() => { window.SPEL.T.dag = null; window.SPEL.C.modal = null; }); await pg.waitForTimeout(300);
    await ev(() => window.SPEL.oppna('hundbok', { flik: 'raser' })); await bild(500); await stang();     // 4 hundboken
    await ev(() => window.SPEL.oppna('garderob', { del: 'rosett' })); await bild(500); await stang();   // 5 garderoben
    // rubriken ovanför bilden: spelbilden förminskas till 84 % och ramas in i spelets färger
    const rub = RUBRIK[lang] || RUBRIK.en;
    const sida = await br.newPage({ viewport: { width: VP.w, height: VP.h }, deviceScaleFactor: 3 });
    for (let i = 0; i < raa.length; i++) {
      await sida.setContent(`<!doctype html><meta charset="utf-8"><style>@font-face{font-family:Pix;src:url(${font})}
        html,body{margin:0;width:${VP.w}px;height:${VP.h}px;background:#c98a5a;overflow:hidden}
        .r{position:absolute;left:0;right:0;top:34px;height:104px;display:flex;align-items:center;justify-content:center;text-align:center;padding:0 22px;
          font:28px/1.15 Pix,monospace;color:#fff8ec;text-shadow:2px 2px 0 #2a1c1e}
        img{position:absolute;left:${Math.round(VP.w * 0.08)}px;top:152px;width:${Math.round(VP.w * 0.84)}px;border:4px solid #2a1c1e;border-radius:18px;image-rendering:pixelated}
        </style><div class="r">${rub[i]}</div><img src="data:image/png;base64,${raa[i].toString('base64')}">`);
      await sida.evaluate(() => document.fonts.ready); await sida.waitForTimeout(150);
      await sida.screenshot({ path: path.join(mapp, `iphone69-${i + 1}.png`) });
    }
    await sida.close();
    console.log(`✓ ${lang}: ${raa.length} bilder`);
    await pg.close();
  }
  await br.close(); srv.close();
  if (fel.length) { console.log('FEL:\n' + [...new Set(fel)].join('\n')); process.exit(1); }
  process.exit(0);
});
