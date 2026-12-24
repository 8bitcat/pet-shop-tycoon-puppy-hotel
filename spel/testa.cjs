// Spelar igenom Pet Shop Tycoon: Puppy Hotel som en ny spelare i iPhone-storlek (390×844, notch) och tar bilder av alla skärmar.
// node spel/testa.cjs [--lang sv] [--snabb] [--stor]   → bilderna hamnar i spel/bilder/test/ (git ignorerar dem).
// Guiden spelas genom att dra och trycka på de riktiga tryckytorna (window.SPEL.guideMal()), inte på fasta koordinater.
const fs = require('fs'), path = require('path'), http = require('http');
const { chromium } = require('D:/Qisy/QISYFrontend/QISYFrontend-1/node_modules/playwright');
const ROT = __dirname, UT = path.join(ROT, 'bilder', 'test');
const arg = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };
const LANG = arg('--lang') || 'sv', SNABB = process.argv.includes('--snabb'), STOR = process.argv.includes('--stor');   // --stor = 430×932
const TYP = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.json': 'application/json', '.m4a': 'audio/mp4', '.ttf': 'font/ttf' };
setTimeout(() => { console.error('tidsgräns'); process.exit(2); }, 480000);
const srv = http.createServer((q, s) => { const f = path.join(ROT, decodeURIComponent(q.url.split('?')[0])); if(!f.startsWith(ROT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()){ s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'Content-Type': TYP[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); }).listen(0, '127.0.0.1', async () => {
  const port = srv.address().port; fs.mkdirSync(UT, { recursive: true });
  const PFX = LANG + (STOR ? 'S' : '') + '-';
  for(const f of fs.readdirSync(UT)) if(f.startsWith(PFX)) fs.unlinkSync(path.join(UT, f));
  const b = await chromium.launch({ channel: 'msedge' }), p = await b.newPage({ viewport: STOR ? { width: 430, height: 932 } : { width: 390, height: 844 }, deviceScaleFactor: SNABB ? 1 : 3 }), fel = [];
  p.on('pageerror', e => fel.push(String(e.stack || e))); p.on('console', m => { if(m.type() === 'error' && !/Failed to load resource|ERR_NAME|net::/.test(m.text())) fel.push(m.text()); });
  await p.goto(`http://127.0.0.1:${port}/index.html?lang=${LANG}&testkop=1&testnotis=1&notch=1`);
  await p.evaluate(() => localStorage.clear()); await p.addInitScript(() => { window.__h8 = []; }); await p.reload();
  await p.waitForFunction(() => window.SPEL, null, { timeout: 60000 });
  let n = 0; const bild = async (namn) => { n++; await p.waitForTimeout(250); await p.screenshot({ path: path.join(UT, PFX + String(n).padStart(2, '0') + '-' + namn + '.png') }); };
  const kn = () => p.evaluate(() => window.SPEL.kn());
  const tryck = async (re, vant = 300) => {
    const k = (await kn()).filter(k => re.test(k.id || '')).pop();
    if(!k){ fel.push(`hittar ingen tryckyta ${re} (finns: ${(await kn()).map(k => k.id).join(', ')})`); return false; }
    await p.mouse.click(k.x + k.w / 2, k.y + k.h / 2); await p.waitForTimeout(vant); return true;
  };
  const dra = async (a, b2) => { await p.mouse.move(a.x + a.w / 2, a.y + a.h / 2); await p.mouse.down(); await p.mouse.move(b2.x + b2.w / 2, b2.y + b2.h / 2, { steps: 16 }); await p.mouse.up(); };
  const S = () => p.evaluate(() => { const s = window.SPEL.S(), T = window.SPEL.T, C = window.SPEL.C; return { steg: s.guide.steg, klar: s.guide.klar, mynt: Math.floor(s.mynt), niva: s.niva, dag: s.dag, hjartan: s.hjartan, stam: s.hundar.filter((h) => h.stamgast).length, fas: T.dag?.fas || 'morgon', modal: C.modal?.typ || null }; });
  const stang = async () => { await p.evaluate(() => { window.SPEL.C.modal = null; }); await p.waitForTimeout(250); };

  // ---- guiden som ny spelare: gör alltid det guiden pekar på ----
  await p.waitForTimeout(1500); await bild('guide-0-valkommen');
  const steg0 = (await S()).steg; await p.mouse.click(30, 200); await p.waitForTimeout(300);
  console.log('tryck utanför under guiden:', (await S()).steg === steg0 ? 'ignorerat ✓' : 'FEL (steg ändrades)');
  // m1: ett tryck på det upplysta rummet (matskålarna) öppnar ingen ruta och guiden står kvar
  await p.waitForTimeout(800); await tryck(/^st_mat$/, 300);
  { const s = await S(); console.log('tryck på rummet under guiden:', !s.modal && s.steg === steg0 ? 'skakar bara ✓' : 'FEL ' + JSON.stringify(s)); if(s.modal) fel.push('rummet öppnade rutan ' + s.modal + ' under guiden'); await bild('guide-0-tryck-pa-rummet'); }
  const gm = () => p.evaluate(() => window.SPEL.guideMal());
  let senast = '', T0 = Date.now(), forstaDrag = true;
  while(Date.now() - T0 < 150000){
    const s = await S(); if(s.klar) break;
    const m = await gm();
    if(!m || !m.mal){ await p.waitForTimeout(200); continue; }   // hundarna jobbar eller ägarna kommer
    const namn = 'guide-' + s.steg + '-' + m.mal.id;
    if(namn !== senast){ await bild(namn); senast = namn; console.log(((Date.now() - T0) / 1000).toFixed(1) + ' s', 'steg', s.steg, '→', m.mal.id, m.mal2 ? '→ ' + m.mal2 : '', '|', m.text.slice(0, 70)); }
    if(m.drag && m.mal2){
      const st = (await kn()).filter((k) => k.id === m.mal2).pop();
      if(forstaDrag){ forstaDrag = false; await dra(m.mal, st); }   // första hunden dras
      else { await p.mouse.click(m.mal.x + m.mal.w / 2, m.mal.y + m.mal.h / 2); await p.waitForTimeout(300); const m2 = await gm(); if(m2?.mal) await p.mouse.click(m2.mal.x + m2.mal.w / 2, m2.mal.y + m2.mal.h / 2); }   // de andra med tryck
      await p.waitForTimeout(700);
    } else { await p.mouse.click(m.mal.x + m.mal.w / 2, m.mal.y + m.mal.h / 2); await p.waitForTimeout(600); }
  }
  if(!(await S()).klar) fel.push('guiden blev inte klar ' + JSON.stringify(await S()));
  console.log('efter guiden:', await S(), ((Date.now() - T0) / 1000).toFixed(1) + ' s');
  // m12: guidens tre stamgäster har olika veckodagar
  { const v = await p.evaluate(() => window.SPEL.S().hundar.filter((h) => h.stamgast).map((h) => h.namn + ':' + h.veckodag)); const d = new Set(v.map((x) => x.split(':')[1]));
    console.log('stamgästernas veckodagar:', v.join(' ')); if(d.size < v.length) fel.push('stamgästerna fick samma veckodag: ' + v.join(' ')); }
  // m9: notisfrågan väntar 1,5 s efter gåvan
  { const t0 = Date.now(); while(Date.now() - t0 < 4000 && (await S()).modal !== 'notis') await p.waitForTimeout(100);
    const dt = Date.now() - t0; console.log('notisfrågan', (dt / 1000).toFixed(1), 's efter att guiden blev klar'); if(dt < 300) fel.push('notisfrågan kom direkt efter gåvan'); }
  await bild('notisfragan');
  if((await S()).modal === 'notis') await tryck(/^notisJa$/, 500);
  await stang();

  // ---- morgonen: skylten, snabbraden och bottenlisten ----
  await p.waitForTimeout(1200); await bild('morgon-efter-guiden');
  // tryck i glappen mellan knapparna i bottenlisten och snabbraden får inte gå igenom
  for(const [a, b2] of [['navHundar', 'navBygg'], ['navGarderob', 'navButik'], ['sidGava', 'sid>']]){   // sid> = knappen till höger om Gåva (Pass eller temat ligger nu där)
    const k = await kn(), A = k.find((q) => q.id === a), B = b2 === 'sid>' ? A && k.filter((q) => /^sid/.test(q.id || '') && q.x > A.x).sort((q, r) => q.x - r.x)[0] : k.find((q) => q.id === b2);
    if(A && B){ await p.mouse.click((A.x + A.w + B.x) / 2, A.y + A.h / 2); await p.waitForTimeout(400); const s = await S();
      if(s.modal || s.fas !== 'morgon'){ fel.push(`tryck mellan ${a} och ${b2} gick igenom: ${JSON.stringify(s)}`); await stang(); } }
  }
  for(const [id, namn] of [['navHundar', 'hundbok'], ['navBygg', 'bygg'], ['navGarderob', 'garderob'], ['navButik', 'butik']]){
    await tryck(new RegExp('^' + id + '$'), 600); await bild('meny-' + namn);
    if(namn === 'hundbok'){ await tryck(/^flik_raser$/, 400); await bild('meny-hundbok-raser'); }
    await stang();
  }
  await tryck(/^meny$/, 500); await bild('meny-meny'); await stang();
  for(const m of ['sprak', 'fler', 'kompisar', 'gava', 'uppdrag', 'mal', 'erbjudande', 'brist', 'godisSlut', 'stationInfo', 'lastStation', 'paus', 'nyNiva']){
    await p.evaluate((m) => { try { window.SPEL.oppna(m, m === 'brist' ? { saknas: 1200 } : m === 'stationInfo' ? { id: 'bad' } : m === 'lastStation' ? { id: 'fon' } : {}); } catch(e){ console.error('oppna ' + m + ': ' + e); } }, m); await p.waitForTimeout(350); await bild('ruta-' + m);
    await stang();
  }

  // m20: ett grått pris i Bygg öppnar rutan «Det saknas X mynt»
  { const m0 = (await S()).mynt; await p.evaluate(() => { window.SPEL.S().mynt = 100; window.SPEL.oppna('bygg'); }); await p.waitForTimeout(400);
    await tryck(/^bygg_rast_k$/, 400); const s = await S(); console.log('grått pris i Bygg:', s.modal === 'brist' ? 'rutan «Det saknas» ✓' : 'FEL ' + s.modal); await bild('bygg-gratt-pris');
    if(s.modal !== 'brist') fel.push('grått pris i Bygg öppnade inte bristrutan (' + s.modal + ')'); await p.evaluate((m) => { window.SPEL.S().mynt = m; }, m0); await stang(); }

  // ---- dag 2: öppna, dra varje hund till rätt station, kvällen ----
  await tryck(/^navOppna$/, 800);
  let tid0 = Date.now(), dragna = 0, hjalpProvad = false;
  while(Date.now() - tid0 < 90000){
    const s = await S(); if(s.fas !== 'dag') break;
    const g = await p.evaluate(() => window.SPEL.gaster());
    const BEH = { mat: 'mat', lek: 'rast', bad: 'bad', sov: 'sov', fon: 'fon', spring: 'agility', sim: 'pool', vet: 'vet' };
    const k = await kn();
    for(const q of g.filter((q) => q.inne && !q.st && q.behov.length)){
      const a = k.find((x) => x.id === 'hund_' + q.namn), st = k.find((x) => x.id === 'st_' + BEH[q.behov[0]]);
      if(a && st){ await dra(a, st); dragna++; await p.waitForTimeout(250); if(dragna === 2) await bild('dag-hund-pa-station'); break; }
    }
    // u2/a4: ett tryck på en hund på en station hjälper till (ingen ruta öppnas, tiden kortas)
    if(!hjalpProvad){ const h = (await kn()).filter((x) => x.id.startsWith('hjalp_')).pop();
      if(h){ hjalpProvad = true; const id = +h.id.slice(6), fore = (await p.evaluate(() => window.SPEL.gaster())).find((q) => q.id === id)?.kvar;
        await p.mouse.click(h.x + h.w / 2, h.y + h.h / 2); await p.waitForTimeout(30);
        const efter = (await p.evaluate(() => window.SPEL.gaster())).find((q) => q.id === id)?.kvar, s2 = await S(); await bild('dag-hjalp-till');
        console.log('hjälp till:', fore?.toFixed(2), '→', efter?.toFixed(2), s2.modal ? 'ruta ' + s2.modal : 'ingen ruta ✓');
        if(s2.modal) fel.push('tryck på hunden på stationen öppnade rutan ' + s2.modal); if(!(fore - efter > 0.4)) fel.push('hjälp till kortade inte tiden'); }
    }
    if(dragna === 1) await bild('dag-lobbyn');
    await p.waitForTimeout(400);
  }
  console.log('drog', dragna, 'hundar');
  for(let i = 0; i < 60 && (await S()).fas === 'kvall'; i++){ if(i === 3) await bild('kvall-agarna'); await p.waitForTimeout(500); }
  await p.waitForTimeout(800); await bild('kvall-resultat'); console.log('efter dag 2:', await S());
  if((await S()).modal === 'kvall'){ await tryck(/^kvallHamta$/, 1200); }
  await stang();

  // ---- s2: julveckan (testdatum 28 dec): snö, granen, temarutan, julklappen, juluppdraget och julkläderna ----
  { const tema = await p.evaluate(() => window.SPEL.datum('2026-12-28')); await p.waitForTimeout(1500);
    console.log('julveckan 28 dec:', tema === 'jul' ? 'temat på ✓' : 'FEL ' + tema); if(tema !== 'jul') fel.push('julveckan startade inte med datum 2026-12-28');
    for(let i = 0; i < 20 && (await S()).modal !== 'tema'; i++) await p.waitForTimeout(150);
    if((await S()).modal !== 'tema') fel.push('temarutan för julveckan öppnades inte'); await bild('jul-temarutan'); await stang();
    await p.waitForTimeout(400); await bild('jul-morgon');
    if(!(await kn()).some((k) => k.id === 'julgran')) fel.push('granen går inte att trycka på');
    const m0 = (await S()).mynt; await tryck(/^sidTema$/, 500); await bild('jul-julklapp');
    await tryck(/^temaTa$/, 600); const m1 = (await S()).mynt; console.log('julklappen:', m0, '→', m1, m1 - m0 >= 300 ? '✓' : 'FEL');
    if(m1 - m0 < 300) fel.push('julklappen gav inga mynt'); await p.evaluate(() => window.SPEL.oppna('julklapp')); await p.waitForTimeout(300); await bild('jul-julklapp-oppnad'); await stang();
    const ju = await p.evaluate(() => window.SPEL.S().du.uppdrag.filter((u) => u.tema).map((u) => u.typ + ':' + u.n)); console.log('juluppdraget:', ju.join(' ') || 'FEL saknas');
    if(ju.length !== 1) fel.push('juluppdraget saknas eller finns flera gånger: ' + ju.join(' '));
    await tryck(/^sidUppdrag$/, 500); await bild('jul-uppdrag'); await tryck(/^uppdrag0_k$/, 400); await stang();
    await tryck(/^navGarderob$/, 500); await tryck(/^del_tema_jul$/, 400); await tryck(/^tklad_luva$/, 300); await tryck(/^tklad_halsduk$/, 300); await bild('jul-garderob');
    const kl = await p.evaluate(() => { const h = window.SPEL.S().hundar.find((q) => q.stamgast); return h.klad.luva + '/' + h.klad.halsduk; }); console.log('julkläder på stamgästen:', kl);
    if(kl !== 'tomte/jul') fel.push('julkläderna gick inte att ta på: ' + kl); await stang();
    await tryck(/^navOppna$/, 600); for(let i = 0; i < 12 && !(await p.evaluate(() => !!window.SPEL.T.dag)); i++){ await p.waitForTimeout(250); if(i === 5){ await stang(); await tryck(/^navOppna$/, 600); } }   // temarutan kan ta första trycket
    await p.evaluate(() => { window.SPEL.T.dag.gaster.forEach((q, i) => { q.kommer = 0.3 + i * 0.4; if(i % 2 === 0){ q.hund.klad.luva = 'tomte'; q.hund.klad.halsduk = 'jul'; } }); });
    await p.waitForTimeout(2600); await bild('jul-dag-sno'); await p.evaluate(() => window.SPEL.oppna('paus')); await p.waitForTimeout(300); await tryck(/^pausAvbryt$/, 400);
    for(let i = 0; i < 60 && (await S()).fas === 'kvall'; i++) await p.waitForTimeout(400); await p.waitForTimeout(500); if((await S()).modal === 'kvall') await tryck(/^kvallHamta$/, 1300); await stang();
    const efter = await p.evaluate(() => { const t = window.SPEL.datum(null), s = window.SPEL.S(); return { t, luva: !!s.klader['luva:tomte'], duk: !!s.klader['halsduk:jul'] }; });
    console.log('efter julveckan:', JSON.stringify(efter)); if(efter.t || !efter.luva || !efter.duk) fel.push('efter julveckan: ' + JSON.stringify(efter)); await p.waitForTimeout(400); await bild('jul-efter'); }

  // ---- p7: Julkorgen – säljs bara under julveckan (temarutan, julklappen, butiken), ger guldtomteluvan, polkagrishalsduken,
  //      granen i lobbyn (kvar efter julen, går att ta bort i Inredning) och 2 000 mynt. Engångsköp som visas som ägt efteråt. ----
  { const ses = await p.evaluate(() => { const s = window.SPEL.S(), n = s.sessioner; s.sessioner = 3; window.SPEL.T.ko.length = 0; window.SPEL.C.modal = null; window.SPEL.datum('2027-02-20'); return n; });
    await tryck(/^navButik$/, 400); const utanfor = (await kn()).some((k) => k.id === 'kop_julkorg'); await stang();
    if(utanfor) fel.push('Julkorgen säljs i februari');
    // fix: Julkorgen säljs hela december (inte bara julveckan), så att den finns när 1.0.1 granskas
    await p.evaluate(() => { window.SPEL.datum('2026-12-10'); window.SPEL.T.ko.length = 0; window.SPEL.C.modal = null; }); await p.waitForTimeout(400);
    await tryck(/^navButik$/, 400); const dec = (await kn()).some((k) => k.id === 'kop_julkorg'); await bild('julkorg-butik-dec'); await stang();
    if(!dec) fel.push('Julkorgen säljs inte i december före julveckan');
    await p.evaluate(() => { window.SPEL.datum('2026-12-29'); window.SPEL.T.ko.length = 0; window.SPEL.T.erb = null; window.SPEL.oppna('tema', { id: 'jul' }); }); await p.waitForTimeout(400); await bild('julkorg-temarutan');
    const iTema = (await kn()).find((k) => k.id === 'julkorg_tema_k'); if(!iTema) fel.push('Julkorgen syns inte i julveckans ruta');
    if(iTema && iTema.y + iTema.h > p.viewportSize().height - 34) fel.push('Julkorgen i temarutan hamnar under hemlinjen');
    await stang(); await p.evaluate(() => window.SPEL.oppna('julklapp')); await p.waitForTimeout(400); await bild('julkorg-julklapp');
    if(!(await kn()).some((k) => k.id === 'julkorg_julklapp_k')) fel.push('Julkorgen syns inte vid julklappen'); await stang();
    await tryck(/^navButik$/, 400); await bild('julkorg-butik'); const m0 = (await S()).mynt;
    if(!(await tryck(/^kop_julkorg$/, 900))) fel.push('Julkorgen saknas i butiken under julveckan');
    const r = await p.evaluate(() => { const s = window.SPEL.S(); return { kop: !!s.kop.julkorg, luva: !!s.klader['luva:guld'], duk: !!s.klader['halsduk:polka'], gran: s.inred?.gran }; });
    const m1 = (await S()).mynt; console.log('Julkorgen köpt:', JSON.stringify(r), '+' + (m1 - m0), 'mynt');
    if(!r.kop || !r.luva || !r.duk || r.gran !== 'jul' || m1 - m0 < 2000) fel.push('Julkorgen gav inte allt: ' + JSON.stringify(r) + ' +' + (m1 - m0));
    await bild('julkorg-kopt'); await stang();
    const klad0 = await p.evaluate(() => JSON.stringify(window.SPEL.S().hundar.find((q) => q.stamgast).klad));
    await tryck(/^navGarderob$/, 500); await tryck(/^del_tema_jul$/, 400); await tryck(/^tklad_luva_guld$/, 300); await tryck(/^tklad_halsduk_polka$/, 300); await bild('julkorg-garderob');
    const kl = await p.evaluate(() => { const h = window.SPEL.S().hundar.find((q) => q.stamgast); return h.klad.luva + '/' + h.klad.halsduk; }); console.log('Julkorgens kläder på stamgästen:', kl);
    if(kl !== 'guld/polka') fel.push('Julkorgens kläder gick inte att ta på: ' + kl); await stang();
    if((await p.evaluate(() => window.SPEL.oppna('tema', { id: 'jul' })), await p.waitForTimeout(300), (await kn()).some((k) => k.id === 'julkorg_tema_k'))) fel.push('Julkorgen säljs fast den är köpt'); await stang();
    await p.waitForTimeout(400); await bild('julkorg-lobby');
    // efter julen: granen står kvar, butiken visar köpet som ägt, och granen går att ta bort i Bygg → Inredning
    await p.evaluate(() => { window.SPEL.datum('2027-02-20'); window.SPEL.T.ko.length = 0; window.SPEL.C.modal = null; }); await p.waitForTimeout(500); await bild('julkorg-efter-julen');
    await tryck(/^navButik$/, 400); if(!(await kn()).some((k) => k.id === 'kop_julkorg')) fel.push('Julkorgen syns inte som köpt i butiken efter julen'); await stang(); await p.waitForTimeout(400);
    await tryck(/^navBygg$/, 600); await tryck(/^flik_inred$/, 500); await p.evaluate(() => { const m = window.SPEL.C.modal; if(m) m.sk = m.skMax; }); await p.waitForTimeout(400); await bild('julkorg-inredning');
    if(!(await tryck(/^inred_gran_ingen_k$/, 400))) fel.push('granen går inte att ta bort i Inredning');
    const g2 = await p.evaluate(() => window.SPEL.S().inred.gran); if(g2 !== 'ingen') fel.push('granen togs inte bort: ' + g2);
    await tryck(/^inred_gran_jul_k$/, 400); const g3 = await p.evaluate(() => window.SPEL.S().inred.gran); if(g3 !== 'jul') fel.push('granen gick inte att sätta tillbaka: ' + g3);
    console.log('granen i Inredning: av', g2, '· på', g3); await stang();
    await p.evaluate(([n, k]) => { const s = window.SPEL.S(); s.sessioner = n; s.inred.gran = 'ingen'; s.hundar.find((q) => q.stamgast).klad = JSON.parse(k); window.SPEL.datum(null); window.SPEL.T.ko.length = 0; window.SPEL.C.modal = null; }, [ses, klad0]); await p.waitForTimeout(300); }

  // ---- s1: välkommen tillbaka efter 4 dagar borta, en gång per frånvaro ----
  { const f0 = await p.evaluate(() => { const s = window.SPEL.S(); return { m: s.mynt, g: s.godisExtra | 0 }; });
    await p.evaluate(() => window.SPEL.kollaTillbaka(Date.now() - 4 * 864e5));
    for(let i = 0; i < 20 && (await S()).modal !== 'tillbaka'; i++) await p.waitForTimeout(150);
    await bild('tillbaka-ruta'); if((await S()).modal !== 'tillbaka') fel.push('välkommen tillbaka-rutan öppnades inte');
    await tryck(/^tillbakaTa$/, 600);
    const f1 = await p.evaluate(() => { const s = window.SPEL.S(); return { m: s.mynt, g: s.godisExtra | 0, kvar: !!s.tillbaka }; });
    console.log('välkommen tillbaka:', f1.m - f0.m, 'mynt,', f1.g - f0.g, 'godis', f1.kvar ? 'FEL (kvar)' : '✓');
    if(Math.round(f1.m - f0.m) !== 500 || f1.g - f0.g !== 3 || f1.kvar) fel.push('välkommen tillbaka-gåvan: ' + JSON.stringify([f0, f1]));
    await p.evaluate(() => window.SPEL.kollaTillbaka(Date.now() - 1 * 864e5)); await p.waitForTimeout(600);
    if((await S()).modal === 'tillbaka') { fel.push('välkommen tillbaka efter bara en dag'); await stang(); } }

  // ---- s4: övernattning – en eller två stamgäster sover kvar, ägaren betalar när datumet har bytts ----
  { await p.evaluate(() => { const s = window.SPEL.S(); s.st.sov = { n: 2 }; delete s.bygger.sov; s.natt = null; window.SPEL.T.ko.length = 0; window.SPEL.C.modal = null; window.SPEL.oppnaDagen();
      window.SPEL.T.dag.gaster.forEach((q) => { const h = q.hund; h.stamgast = true; if(h.veckodag < 0) h.veckodag = 1; h.vanskap = h.vanskap || 1; h.glada = h.glada || 1; q.behov = []; q.humor = 95; }); window.SPEL.startaKvall(); });
    for(let i = 0; i < 80 && (await S()).fas === 'kvall'; i++){ if(i === 6) await bild('natt-kvall'); await p.waitForTimeout(300); }
    await p.waitForTimeout(600); await bild('natt-kvallsrutan');
    const r = await p.evaluate(() => { const s = window.SPEL.S(), m = window.SPEL.C.modal; return { natt: s.natt, rader: (m?.rader || []).filter((x) => x.natt).length, dag: m?.mynt }; });
    console.log('övernattning:', JSON.stringify(r.natt), 'rader', r.rader);
    if(!r.natt || r.natt.lista.length < 1 || r.natt.lista.length > 2) fel.push('ingen stamgäst sov över: ' + JSON.stringify(r.natt));
    if(r.rader !== (r.natt?.lista.length || 0)) fel.push('kvällsrutan visar inte vem som sover över');
    // notisen nästa morgon säger att hunden har sovit gott (en annan text än utan övernattning)
    const nt = await p.evaluate(() => { const s = window.SPEL.S(), f = (l) => (l.find((n) => new Date(n.t).getHours() === 8) || {}).body, med = f(window.SPEL.notiser()), n0 = s.natt; s.natt = null; const utan = f(window.SPEL.notiser()); s.natt = n0; return { med, utan }; });
    console.log('morgonnotisen:', nt.med); if(!nt.med || nt.med === nt.utan || !nt.med.includes(r.natt?.lista[0].namn)) fel.push('morgonnotisen nämner inte övernattningen: ' + JSON.stringify(nt));
    if((await S()).modal === 'kvall') await tryck(/^kvallHamta$/, 1300); await stang(); await p.waitForTimeout(1500);
    if((await S()).modal === 'natt') fel.push('rutan «har sovit gott» kom samma dag'); await bild('natt-morgon-sover');
    const m0 = (await S()).mynt; await p.evaluate(() => { window.SPEL.S().natt.datum = '2000-01-01'; });
    for(let i = 0; i < 20 && (await S()).modal !== 'natt'; i++) await p.waitForTimeout(150);
    await p.waitForTimeout(300); await bild('natt-ruta'); if((await S()).modal !== 'natt') fel.push('rutan «har sovit gott» öppnades inte nästa morgon');
    await tryck(/^nattTa$/, 700); const f1 = await p.evaluate(() => ({ m: window.SPEL.S().mynt, natt: window.SPEL.S().natt })), sum = r.natt ? r.natt.lista.reduce((a, x) => a + x.mynt, 0) : 0;
    console.log('ägaren betalade:', Math.round(f1.m - m0), 'av', sum, f1.natt ? 'FEL (kvar)' : '✓');
    if(Math.round(f1.m - m0) !== sum || f1.natt) fel.push('övernattningen betalades inte rätt: ' + JSON.stringify([m0, f1, sum]));
    await p.waitForTimeout(1300); if((await S()).modal === 'natt') fel.push('rutan «har sovit gott» kom två gånger'); await stang(); }

  // ---- s3: favoritleksaken – bubblan, platsen med hundens egen leksak, ett extra hjärta och kortet i hundboken ----
  { await p.evaluate(() => { const s = window.SPEL.S(); s.st.rast = { n: 3 }; delete s.bygger.rast; window.SPEL.T.ko.length = 0; window.SPEL.C.modal = null; window.SPEL.oppnaDagen();
      const g = window.SPEL.T.dag.gaster, R = window.SPEL.rastLeksak, ute = ['boll', 'rep', 'anka', 'ben'].find((k) => ![0, 1, 2].some((i) => R(i) === k));
      g.forEach((q, i) => { q.kommer = 0.2 + i * 0.3; q.behov = i < 2 ? ['lek'] : []; q.antal = q.behov.length; q.humor = 90; });
      g[0].hund.leksak = R(2); g[1].hund.leksak = ute; });
    await p.waitForTimeout(1800); await bild('leksak-bubbla');
    const a = await p.evaluate(() => { const g = window.SPEL.T.dag.gaster, h0 = window.SPEL.S().hjartan; window.SPEL.skicka(g[0].id, 'rast'); window.SPEL.skicka(g[1].id, 'rast');
      return { h0, p0: g[0].plats, r0: !!g[0].ratLek, p1: g[1].plats, r1: !!g[1].ratLek }; });
    await p.waitForTimeout(1600); await bild('leksak-leker');
    await p.evaluate(() => window.SPEL.T.dag.gaster.slice(0, 2).forEach((q) => { q.kvar = 0.1; }));
    for(let i = 0; i < 20 && await p.evaluate(() => window.SPEL.T.dag.gaster.slice(0, 2).some((q) => q.paStation)); i++) await p.waitForTimeout(150);
    const b = await p.evaluate(() => { const g = window.SPEL.T.dag.gaster; return { h: window.SPEL.S().hjartan, f0: !!g[0].favorit, f1: !!g[1].favorit }; });
    console.log('favoritleksaken:', JSON.stringify({ ...a, hjartan: b.h - a.h0, f0: b.f0, f1: b.f1 }));
    if(a.p0 !== 2 || !a.r0) fel.push('hunden fick inte platsen med sin egen leksak: ' + JSON.stringify(a)); if(a.r1) fel.push('fel leksak räknades som rätt');
    if(b.h - a.h0 !== 3 || !b.f0 || b.f1) fel.push('favoritleksaken gav inte ett extra hjärta: ' + JSON.stringify([a, b]));
    await p.evaluate(() => window.SPEL.startaKvall()); for(let i = 0; i < 80 && (await S()).fas === 'kvall'; i++) await p.waitForTimeout(300);
    await p.waitForTimeout(600); if((await S()).modal === 'kvall') await tryck(/^kvallHamta$/, 1300); await stang();
    await p.evaluate(() => { window.SPEL.S().natt = null; window.SPEL.T.ko.length = 0; window.SPEL.T.tipsNu = null; }); await p.waitForTimeout(400);
    await tryck(/^navHundar$/, 600); await bild('leksak-hundboken'); await stang(); }

  // ---- s6: tricks – en stamgäst med vänskap 4 kan två tricks och visar ett för ägaren, en annan lär sig sitt första ----
  { const t0 = await p.evaluate(() => { const s = window.SPEL.S(); window.SPEL._sov = s.st.sov; delete s.st.sov; s.natt = null; window.SPEL.T.ko.length = 0; window.SPEL.C.modal = null; window.SPEL.oppnaDagen();
      const g = window.SPEL.T.dag.gaster; g.forEach((q, i) => { const h = q.hund; h.stamgast = i < 2; if(h.veckodag < 0) h.veckodag = 1; q.behov = []; q.humor = 95; });
      Object.assign(g[0].hund, { vanskap: 4, glada: 10 }); Object.assign(g[1].hund, { vanskap: 1, glada: 2 });
      const h0 = g[0].hund, b1 = window.SPEL.betalning(g[0].id); h0.stamgast = false; const b0 = window.SPEL.betalning(g[0].id); h0.stamgast = true;
      return { t0: window.SPEL.tricks(g[0].hund.id), t1: window.SPEL.tricks(g[1].hund.id), kvot: b1 / b0, id1: g[1].hund.id, namn1: g[1].hund.namn }; });
    console.log('tricks:', JSON.stringify(t0));
    if(t0.t0.length !== 2 || t0.t1.length !== 0) fel.push('fel antal tricks: ' + JSON.stringify(t0));
    if(Math.abs(t0.kvot - 1.16) > 0.02) fel.push('tricken gav inte extra dricks: ' + t0.kvot);
    await p.evaluate(() => window.SPEL.startaKvall()); let sett = [], bildad = false;
    for(let i = 0; i < 160 && (await S()).fas === 'kvall'; i++){
      const v = await p.evaluate(() => (window.SPEL.T.dag?.gaster || []).filter((q) => q.trick && window.SPEL.C.t - q.trickT < 1.5).map((q) => q.hund.namn + ':' + q.trick));
      for(const x of v) if(!sett.includes(x)) sett.push(x);
      if(v.length && !bildad){ await p.waitForTimeout(250); await bild('trick-visas'); bildad = true; } else await p.waitForTimeout(150); }
    await p.waitForTimeout(600); await bild('trick-kvallsrutan');
    const r = await p.evaluate((id) => ({ rader: (window.SPEL.C.modal?.rader || []).filter((x) => x.nyTrick).map((x) => x.namn + ':' + x.nyTrick), t1: window.SPEL.tricks(id) }), t0.id1);
    console.log('tricken visades:', sett.join(', '), '· nytt trick:', r.rader.join(', '));
    if(sett.length < 2) fel.push('tricken visades inte för ägaren: ' + JSON.stringify(sett));
    if(r.t1.length !== 1 || !r.rader.includes(t0.namn1 + ':' + r.t1[0])) fel.push('stamgästen lärde sig inget nytt trick: ' + JSON.stringify(r));
    if(!sett.includes(t0.namn1 + ':' + r.t1[0])) fel.push('det nya tricket var inte det som visades: ' + JSON.stringify(sett));
    if((await S()).modal === 'kvall') await tryck(/^kvallHamta$/, 1300); await stang();
    await p.evaluate(() => { const s = window.SPEL.S(); s.st.sov = window.SPEL._sov; s.natt = null; window.SPEL.T.ko.length = 0; window.SPEL.T.tipsNu = null; }); await p.waitForTimeout(400);
    await tryck(/^navHundar$/, 600); await bild('trick-hundboken'); await stang(); }

  // ---- s8: fyra nya raser (12 raser, 24 i hundboken), som börjar komma på nivå 4, 6, 7 och 9 ----
  { const r = await p.evaluate(() => { const s = window.SPEL.S(), spar = JSON.stringify({ h: s.hundar, nid: s.nid, raser: s.raser, niva: s.niva }), ut = {};
      for(const n of [2, 3, 5, 6, 8]){ s.niva = n; const set = new Set(); for(let i = 0; i < 160; i++) set.add(window.SPEL.nyHund().ras); ut[n] = [...set]; }
      const o = JSON.parse(spar); Object.assign(s, { hundar: o.h, nid: o.nid, raser: o.raser, niva: o.niva }); return { ut, ordning: window.SPEL.rasordning() }; });
    const nya = ['corgi', 'chihuahua', 'schafer', 'bernhardiner'], fore = { corgi: 3, chihuahua: 5, schafer: 6, bernhardiner: 8 };
    console.log('nya raser per nivå:', Object.entries(r.ut).map(([n, l]) => n + ':' + nya.filter((x) => l.includes(x)).join('+')).join(' '), '· raser', r.ordning.length);
    if(r.ordning.length !== 12) fel.push('rasordningen har inte 12 raser: ' + r.ordning.length);
    for(const x of nya) for(const [n, l] of Object.entries(r.ut)) if(l.includes(x) !== (+n >= fore[x])) fel.push(`${x} på nivå ${n}: ${l.includes(x) ? 'kom för tidigt' : 'kom inte'}`);
    await p.evaluate(() => { const s = window.SPEL.S(); window.SPEL._raser = JSON.stringify(s.raser); for(const ras of window.SPEL.rasordning()) s.raser[ras] = [true, true]; window.SPEL.T.ko.length = 0; window.SPEL.C.modal = null; });
    await tryck(/^navHundar$/, 600); await tryck(/^flik_raser$/, 500); await p.evaluate(() => { const m = window.SPEL.C.modal; m.sk = m.skMax; }); await p.waitForTimeout(400); await bild('raser-nya');
    await stang(); await p.evaluate(() => { window.SPEL.S().raser = JSON.parse(window.SPEL._raser); }); }

  // ---- s9: de rullande temaveckorna – strand, valp och regn var fjärde vecka från 7 jan 2027, julveckan går före ----
  { const sch = await p.evaluate(() => { const s = window.SPEL.S(), spar = JSON.stringify({ a: s.temaSett, b: s.klader, c: s.du }), ut = Object.fromEntries(['2026-06-01', '2027-01-06', '2027-01-07', '2027-01-13', '2027-01-14', '2027-02-04', '2027-02-10', '2027-03-04', '2027-04-01', '2027-12-09', '2027-12-30', '2028-01-06', '2028-01-07']
      .map((d) => [d, window.SPEL.datum(d)])); window.SPEL.datum(null); const o = JSON.parse(spar); s.temaSett = o.a; s.klader = o.b; s.du = o.c; window.SPEL.T.ko.length = 0; window.SPEL.C.modal = null; return ut; });
    const vant = { '2026-06-01': null, '2027-01-06': 'jul', '2027-01-07': 'strand', '2027-01-13': 'strand', '2027-01-14': null, '2027-02-04': 'valp', '2027-02-10': 'valp', '2027-03-04': 'regn', '2027-04-01': 'strand', '2027-12-09': 'strand', '2027-12-30': 'jul', '2028-01-06': 'jul', '2028-01-07': 'valp' };
    console.log('temaschemat:', Object.entries(sch).map(([d, t]) => d.slice(2) + '=' + (t || '-')).join(' '));
    for(const [d, t] of Object.entries(vant)) if(sch[d] !== t) fel.push(`temat ${d}: ${sch[d]} i stället för ${t}`);
    await p.evaluate(() => { window.SPEL.T.ko.length = 0; window.SPEL.C.modal = null; window.SPEL.datum(null); window.SPEL.datum('2027-01-08'); });
    for(let i = 0; i < 20 && (await S()).modal !== 'tema'; i++) await p.waitForTimeout(150);
    if((await S()).modal !== 'tema') fel.push('temarutan för strandveckan öppnades inte'); await bild('strand-temarutan'); await stang();
    const m0 = (await S()).mynt; await tryck(/^sidTema$/, 500); await bild('strand-gava'); await tryck(/^temaTa$/, 600); const m1 = (await S()).mynt;
    console.log('strandväskan:', m0, '→', m1); if(m1 - m0 < 300) fel.push('strandväskan gav inga mynt');
    const su = await p.evaluate(() => window.SPEL.S().du.uppdrag.filter((u) => u.tema).map((u) => u.tema + ':' + u.typ)); if(su.length !== 1 || !su[0].startsWith('strand')) fel.push('stranduppdraget saknas: ' + su.join(' '));
    await tryck(/^sidUppdrag$/, 500); await bild('strand-uppdrag'); await stang();
    await tryck(/^navGarderob$/, 500); await tryck(/^del_tema_strand$/, 400); await tryck(/^tklad_rosett$/, 300); await tryck(/^tklad_halsband$/, 300); await bild('strand-garderob');
    const kl = await p.evaluate(() => { const h = window.SPEL.S().hundar.find((q) => q.stamgast); return h.klad.rosett + '/' + h.klad.halsband; }); console.log('strandkläder på stamgästen:', kl);
    if(kl !== 'strand/strand') fel.push('strandkläderna gick inte att ta på: ' + kl); await stang();
    // regnveckan: regnet utanför dörren när dagiset är öppet
    await p.evaluate(() => { window.SPEL.T.ko.length = 0; window.SPEL.C.modal = null; window.SPEL.datum('2027-03-05'); }); for(let i = 0; i < 20 && (await S()).modal !== 'tema'; i++) await p.waitForTimeout(150);
    if((await S()).modal !== 'tema') fel.push('temarutan för regnveckan öppnades inte'); await bild('regn-temarutan'); await stang();
    await tryck(/^navOppna$/, 600); await p.waitForTimeout(1800); await bild('regn-dag'); await p.evaluate(() => window.SPEL.oppna('paus')); await p.waitForTimeout(300); await tryck(/^pausAvbryt$/, 400);
    for(let i = 0; i < 60 && (await S()).fas === 'kvall'; i++) await p.waitForTimeout(400); await p.waitForTimeout(500); if((await S()).modal === 'kvall') await tryck(/^kvallHamta$/, 1300); await stang();
    const ut = await p.evaluate(() => { const t = window.SPEL.datum(null), s = window.SPEL.S(); return { t, sett: Object.keys(s.temaSett), kl: ['rosett:strand', 'halsband:strand', 'rosett:regn'].map((k) => !!s.klader[k]) }; });
    console.log('efter temaveckorna:', JSON.stringify(ut)); if(ut.t || ut.kl.includes(false) || !ut.sett.includes('strand-2027-01-07') || !ut.sett.includes('regn-2027-03-04')) fel.push('efter temaveckorna: ' + JSON.stringify(ut)); }

  // ---- p8: säsongspasset – säsonger kant i kant från 7 jan 2027, gratisrad och guldrad, köpet låser upp guldraden för säsongen,
  //      det som inte hämtats hämtas åt spelaren när säsongen slutar, ett köp utan säsong sparas till nästa ----
  { const ses = await p.evaluate(() => { const s = window.SPEL.S(), n = s.sessioner; s.sessioner = 3; s.pass = null; s.passKredit = 0; window.SPEL.T.ko.length = 0; window.SPEL.C.modal = null; window.SPEL.datum('2026-12-15'); return n; });
    await p.waitForTimeout(400); const fore = await p.evaluate(() => ({ tema: window.SPEL.passNu()?.tema, knapp: window.SPEL.kn().some((k) => k.id === 'sidPass') }));
    console.log('säsongspasset 15 dec:', JSON.stringify(fore)); if(fore.tema !== 'regn' || !fore.knapp) fel.push('säsongspasset saknas före 7 januari (säsongerna ska räknas bakåt): ' + JSON.stringify(fore));   // fix: passet går alltid att köpa
    if(fore.knapp){ await tryck(/^sidPass$/, 500); await bild('pass-dec'); if(!(await kn()).some((k) => k.id === 'passKop')) fel.push('säsongspasset i december: köpknappen saknas'); await stang(); }
    await p.evaluate(() => { window.SPEL.T.ko.length = 0; window.SPEL.C.modal = null; window.SPEL.datum('2027-01-09'); window.SPEL.T.ko.length = 0; window.SPEL.C.modal = null; window.SPEL.passTassar(30); });
    for(let i = 0; i < 20 && (await S()).modal !== 'tema'; i++) await p.waitForTimeout(150);   // temarutan för veckan kommer en stund efter datumbytet
    await stang(); await p.evaluate(() => { window.SPEL.T.ko.length = 0; }); const m0 = (await S()).mynt;
    await tryck(/^sidTema$/, 500); await bild('pass-temagava'); if(!(await tryck(/^temaPass$/, 500))) fel.push('temagåvan har ingen knapp till säsongspasset');
    await bild('pass-ark'); const k0 = await kn();
    if(!k0.some((k) => k.id === 'passKop')) fel.push('säsongspasset: köpknappen saknas');
    { const kk = k0.find((k) => k.id === 'passKop'); if(kk && kk.y + kk.h > p.viewportSize().height - 34) fel.push('säsongspasset: köpknappen hamnar under hemlinjen'); if(kk && kk.h < 44) fel.push('säsongspasset: köpknappen är för låg'); }
    await tryck(/^pass_g0$/, 400);
    const r1 = await p.evaluate(() => JSON.parse(JSON.stringify(window.SPEL.S().pass)));
    const m1 = (await S()).mynt; console.log('säsongspasset före köpet:', JSON.stringify(r1), '+' + (m1 - m0), 'mynt');
    if(r1.tema !== 'strand' || !r1.g.includes(0) || m1 - m0 < 150) fel.push('säsongspasset: gratissteg 1 gav inget ' + JSON.stringify(r1));
    if(!r1.kopt && r1.b.length) fel.push('säsongspasset: guldsteg hämtat utan köp');
    if(!r1.kopt) await tryck(/^passKop$/, 900); await bild('pass-kopt');
    await tryck(/^pass_b1$/, 400); const r2 = await p.evaluate(() => { const s = window.SPEL.S(); return { kopt: s.pass.kopt, b: s.pass.b, troja: !!s.klader['troja:strand'], kop: window.SPEL.kn().some((k) => k.id === 'passKop') }; });
    console.log('säsongspasset köpt:', JSON.stringify(r2)); if(!r2.kopt || !r2.troja || r2.kop) fel.push('säsongspasset: köpet låste inte upp guldraden ' + JSON.stringify(r2));
    await stang(); await p.waitForTimeout(300);
    // strandtröjan på en stamgäst (ränder i temats färg)
    await tryck(/^navGarderob$/, 500); await tryck(/^del_tema_strand$/, 400); await tryck(/^tklad_troja_strand$/, 300); await bild('pass-strandtroja');
    if((await p.evaluate(() => window.SPEL.S().hundar.find((q) => q.stamgast).klad.troja)) !== 'strand') fel.push('strandtröjan gick inte att ta på'); await stang();
    // samma säsong efter temaveckan: knappen Pass i snabbraden
    await p.evaluate(() => { window.SPEL.datum('2027-01-25'); window.SPEL.T.ko.length = 0; window.SPEL.C.modal = null; }); await p.waitForTimeout(500); await bild('pass-snabbrad');
    if(!(await tryck(/^sidPass$/, 500))) fel.push('snabbraden saknar Pass utanför temaveckan'); await bild('pass-ark-efter-veckan'); await stang();
    // ny säsong: det som nåtts hämtas åt spelaren, guldraden går att köpa igen
    const m2 = (await S()).mynt; await p.evaluate(() => { window.SPEL.datum('2027-02-05'); window.SPEL.T.ko.length = 0; window.SPEL.C.modal = null; }); await p.waitForTimeout(400);
    const r3 = await p.evaluate(() => { const s = window.SPEL.S(); return { pass: s.pass, kanKopa: !!window.SPEL.S().pass && !s.pass.kopt, godis: s.godisExtra }; }), m3 = (await S()).mynt;
    console.log('ny säsong:', JSON.stringify(r3.pass), '+' + (m3 - m2), 'mynt hämtade åt spelaren');
    if(r3.pass?.tema !== 'valp' || r3.pass.kopt || m3 - m2 < 500) fel.push('ny säsong: ' + JSON.stringify(r3) + ' +' + (m3 - m2));
    // två köp i samma säsong: det andra sparas till nästa säsong
    const r4 = await p.evaluate(() => { const S = window.SPEL.S; window.SPEL.geKop('sasongspass'); window.SPEL.geKop('sasongspass'); const a = { kopt: S().pass.kopt, kredit: S().passKredit };
      window.SPEL.datum('2027-03-05'); return { a, b: { tema: S().pass.tema, kopt: S().pass.kopt, kredit: S().passKredit } }; });
    console.log('två köp:', JSON.stringify(r4)); if(!r4.a.kopt || r4.a.kredit !== 1 || r4.b.tema !== 'regn' || !r4.b.kopt || r4.b.kredit !== 0) fel.push('säsongspassets kredit: ' + JSON.stringify(r4));
    await p.evaluate((n) => { const s = window.SPEL.S(); s.sessioner = n; window.SPEL.datum(null); s.pass = null; s.passKredit = 0; s.hundar.find((q) => q.stamgast).klad.troja = null; window.SPEL.T.ko.length = 0; window.SPEL.C.modal = null; }, ses);
    await p.waitForTimeout(300); }

  // ---- s7: hundutställningen på lördagar – rutan, anmälan, domaren, prispallen, belöningen och rosetten i Garderoben ----
  { await p.evaluate(() => { window.SPEL.T.ko.length = 0; window.SPEL.C.modal = null; window.SPEL.T.tipsNu = null; window.SPEL.datum('2026-12-26'); });   // lördag, före julveckan
    for(let i = 0; i < 20 && (await S()).modal !== 'utstInfo'; i++) await p.waitForTimeout(150);
    await bild('utst-info'); if((await S()).modal !== 'utstInfo') fel.push('lördagsrutan för hundutställningen öppnades inte');
    const v = await p.evaluate(() => { const s = window.SPEL.S(), l = s.hundar.filter((h) => h.stamgast), h = l[0], o = l[1];
      Object.assign(h.klad, { halsband: 'rod', rosett: 'rod', troja: 'bla' }); h.badDag = s.dag; h.fonDag = s.dag; if(o) o.klad = { halsband: null, rosett: null, troja: null };
      return { id: h.id, namn: h.namn, p: window.SPEL.utstPoang(h), p0: o ? window.SPEL.utstPoang(o) : null, oid: o?.id }; });
    console.log('utställningspoäng:', JSON.stringify(v));
    if(v.p[0] !== 10 || v.p[2] !== 10) fel.push('utställningen: fel poäng för en uppklädd, badad och fönad hund ' + JSON.stringify(v.p));
    if(v.p0 && v.p0[0] !== 0) fel.push('utställningen: en hund utan kläder fick klädpoäng ' + JSON.stringify(v.p0));
    await tryck(/^utstValj$/, 500); await bild('utst-anmal'); if((await S()).modal !== 'utst') fel.push('Välj hund öppnade inte anmälan');
    await tryck(new RegExp('^utst_' + v.id + '_k$'), 1300); await bild('utst-domaren');
    if((await S()).modal !== 'utstBedom') fel.push('anmälan öppnade inte bedömningen'); await p.waitForTimeout(2600); await bild('utst-pallen');
    const m0 = await p.evaluate(() => window.SPEL.S().mynt), u = await p.evaluate(() => window.SPEL.S().utst);
    await tryck(/^utstTa$/, 700); const r = await p.evaluate(() => { const s = window.SPEL.S(); return { m: s.mynt, rosett: !!s.klader['rosett:utst'], hamtad: s.utst.hamtad }; });
    console.log('utställningen: plats', u?.plats, '+' + Math.round(r.m - m0), 'mynt, rosetten', r.rosett ? '✓' : 'saknas');
    if(!u || u.plats !== 1 || Math.round(r.m - m0) !== u.mynt || !r.rosett || !r.hamtad) fel.push('utställningens belöning: ' + JSON.stringify([u, m0, r]));
    await bild('utst-hamtad');
    if(await p.evaluate((id) => !!window.SPEL.utstAnmal(id), v.oid)) fel.push('två anmälningar samma lördag');
    await tryck(/^utstKla$/, 600); await bild('utst-garderob');
    const kl = await p.evaluate((id) => { const s = window.SPEL.S(); return { r: s.hundar.find((h) => h.id === id).klad.rosett, m: window.SPEL.C.modal?.typ, del: window.SPEL.C.modal?.del }; }, v.id);
    if(kl.r !== 'utst' || kl.m !== 'garderob' || kl.del !== 'tema_utst') fel.push('utställningsrosetten i Garderoben: ' + JSON.stringify(kl)); await stang();
    await p.waitForTimeout(400); await bild('utst-morgon'); const k1 = await kn();
    if(!k1.some((q) => q.id === 'sidUtst')) fel.push('knappen Utställning saknas på lördagen');
    await p.evaluate(() => { window.SPEL.datum(null); window.SPEL.T.ko.length = 0; window.SPEL.C.modal = null; }); await p.waitForTimeout(400);
    if((await kn()).some((q) => q.id === 'sidUtst')) fel.push('knappen Utställning syns fast det inte är lördag'); }

  // ---- s10: kvällspromenaden – knappen efter en stängd dag, hundarna hämtar saker, slutrutan och mynten ----
  { const k0 = await kn(); if(k0.some((q) => q.id === 'sidPromenad') && !(await p.evaluate(() => window.SPEL.promenadRedo()))) fel.push('Promenad syns fast den inte är redo');
    await p.evaluate(() => { const s = window.SPEL.S(), n = new Date(), z = (v) => String(v).padStart(2, '0'); s.dagKlar = `${n.getFullYear()}-${z(n.getMonth() + 1)}-${z(n.getDate())}`; s.promenad = null; window.SPEL.T.ko.length = 0; window.SPEL.C.modal = null; window.SPEL.T.tipsNu = null; });
    await p.waitForTimeout(400); await bild('promenad-knapp');
    if(!(await tryck(/^sidPromenad$/, 1800))) fel.push('knappen Promenad saknas efter en stängd dag');
    await bild('promenad-start'); if((await S()).modal !== 'promenad') fel.push('Promenad öppnade inte promenaden');
    const m0 = await p.evaluate(() => window.SPEL.S().mynt); let tryckt = 0;
    for(let i = 0; i < 14; i++){ const s = (await kn()).filter((q) => /^sak_/.test(q.id) && q.x > 20 && q.x + q.w < 380); if(s.length){ await p.mouse.click(s[0].x + s[0].w / 2, s[0].y + s[0].h / 2); tryckt++; } await p.waitForTimeout(450); if(i === 3) await bild('promenad-hamtar'); }
    await p.waitForTimeout(1500); const pm = await p.evaluate(() => { const m = window.SPEL.C.modal; return { mynt: m?.mynt, antal: m?.antal, hundar: m?.hundar?.length }; });
    console.log('promenaden:', tryckt, 'tryck,', JSON.stringify(pm)); if(!pm.antal || !pm.mynt || pm.hundar !== 3) fel.push('promenaden: hundarna hämtade inget ' + JSON.stringify(pm));
    await bild('promenad-mitt'); await tryck(/^promHem$/, 700); await bild('promenad-slut');
    pm.mynt = await p.evaluate(() => window.SPEL.C.modal?.mynt);
    await tryck(/^promTa$/, 600); const r = await p.evaluate(() => { const s = window.SPEL.S(); return { m: s.mynt, pr: s.promenad, modal: window.SPEL.C.modal?.typ || null, redo: window.SPEL.promenadRedo() }; });
    console.log('promenaden hämtad: +' + Math.round(r.m - m0), 'mynt', JSON.stringify(r.pr));
    if(Math.round(r.m - m0) !== pm.mynt || !r.pr || r.modal || r.redo) fel.push('promenadens belöning: ' + JSON.stringify([m0, pm, r]));
    await p.waitForTimeout(300); if((await kn()).some((q) => q.id === 'sidPromenad')) fel.push('Promenad syns kvar efter dagens promenad'); }

  // ---- s11: inredningen – fliken i Bygg, köpa, byta tillbaka gratis, för lite mynt och lobbyn med allt nytt ----
  { const n0 = await p.evaluate(() => { const s = window.SPEL.S(), n = s.niva; s.niva = Math.max(n, 3); s.mynt += 40000; window.SPEL.C.modal = null; window.SPEL.T.tipsNu = null; return n; });
    await tryck(/^navBygg$/, 500); await bild('inred-bygg-flikar'); await tryck(/^flik_inred$/, 400); await bild('inred-lista');
    const m0 = await p.evaluate(() => window.SPEL.S().mynt);
    await tryck(/^inred_tapet_guld_k$/, 500); await tryck(/^inred_golv_ljus_k$/, 500);
    const a = await p.evaluate(() => { const s = window.SPEL.S(); return { r: JSON.parse(JSON.stringify(s.inred)), m: s.mynt }; });
    console.log('inredningen: köpt', JSON.stringify(a.r), '−' + Math.round(m0 - a.m), 'mynt');
    if(a.r.tapet !== 'guld' || a.r.golv !== 'ljus' || Math.round(m0 - a.m) !== 12000) fel.push('inredningen: köpet ' + JSON.stringify([m0, a]));
    await tryck(/^inred_tapet_standard_k$/, 300); await tryck(/^inred_tapet_guld_k$/, 300);
    const b2 = await p.evaluate(() => { const s = window.SPEL.S(); return { t: s.inred.tapet, m: s.mynt }; }); if(b2.t !== 'guld' || b2.m !== a.m) fel.push('inredningen: byta tillbaka kostade eller fungerade inte ' + JSON.stringify(b2));
    await bild('inred-kopt');
    const ok = await p.evaluate(() => [window.SPEL.inredVal('matta', 'ben'), window.SPEL.inredVal('lampa', 'slinga')]); if(ok.includes(null)) fel.push('inredningen: matta/lampa ' + JSON.stringify(ok));
    await p.evaluate(() => { const s = window.SPEL.S(); window.__m = s.mynt; s.mynt = 100; }); await p.evaluate(() => { const m = window.SPEL.C.modal; m.sk = Math.min(m.skMax, 160); }); await p.waitForTimeout(300); await tryck(/^inred_golv_klinker_k$/, 400);
    if((await S()).modal !== 'brist') fel.push('inredningen: för lite mynt öppnade inte bristrutan (' + (await S()).modal + ')');
    await p.evaluate(() => { window.SPEL.S().mynt = window.__m; window.SPEL.C.modal = null; }); await p.waitForTimeout(500); await bild('inred-lobby');
    await p.evaluate(() => { const r = window.SPEL.S().inred; r.tapet = 'rosa'; r.golv = 'rutor'; r.matta = 'randig'; r.lampa = 'krona'; }); await p.waitForTimeout(300); await bild('inred-lobby-2');
    await p.evaluate(() => { const r = window.SPEL.S().inred; r.tapet = 'gron'; r.golv = 'klinker'; r.matta = 'mossa'; r.lampa = 'klot'; }); await p.waitForTimeout(300); await bild('inred-lobby-3');
    await p.evaluate(() => { const r = window.SPEL.S().inred; r.tapet = 'bla'; r.golv = 'mork'; r.matta = 'bla'; r.lampa = 'lykta'; }); await p.waitForTimeout(300); await bild('inred-lobby-4');
    await p.evaluate((n) => { const s = window.SPEL.S(); s.niva = n; s.inred = { tapet: 'standard', golv: 'standard', matta: 'standard', lampa: 'ingen', agt: s.inred.agt }; }, n0); }

  // ---- s12: godis till en kompis – skicka en kod, ta emot en kompis kod, kortet, och koder som inte ska gå ----
  { await p.evaluate(() => { const s = window.SPEL.S(); s.godisSkickad = null; s.halsningar = []; window.SPEL.C.modal = null; window.SPEL.T.tipsNu = null; window.prompt = () => window.__svar || ''; });
    await tryck(/^sidVanner$/, 600); await bild('godis-kompisar');
    await tryck(/^godisSkicka_k$/, 500); await bild('godis-valj'); if((await S()).modal !== 'godisSkicka') fel.push('Skicka öppnade inte godisrutan');
    await tryck(/^godisH1$/, 700); await bild('godis-skickad');
    const sk = await p.evaluate(() => { const s = window.SPEL.S(); return { kod: s.godisSkickad?.kod, kan: window.SPEL.godisKanSkicka(), igen: window.SPEL.godisKod(2) }; });
    console.log('godiskoden:', JSON.stringify(sk)); if(!/^[0-9A-Z]{4}(-[0-9A-Z]{4}){3}$/.test(sk.kod || '') || sk.kan || sk.igen !== sk.kod) fel.push('godiskoden: ' + JSON.stringify(sk));
    const egen = await p.evaluate((k) => window.SPEL.godisTaEmot(k), sk.kod); if(egen.fel !== 'egen') fel.push('den egna godiskoden togs emot: ' + JSON.stringify(egen));
    // en kompis kod: kompiskod 123456, nivå 6, en uppklädd husky med vänskap 4
    const vk = await p.evaluate(() => { const H = window.SPEL.halsning, n = new Date(), z = (v) => String(v).padStart(2, '0'), d = H.dagnr(`${n.getFullYear()}-${z(n.getMonth() + 1)}-${z(n.getDate())}`);
      return { ny: H.koda({ dag: d, kod: 1, avs: 123456, niva: 5, namn: 7, ras: 7, v: 0, vanskap: 4, rosett: 2, halsband: 1, troja: 3, luva: 0, halsduk: 0, halsning: 3 }), gammal: H.koda({ dag: d - 5, kod: 1, avs: 222222, niva: 1, namn: 1, ras: 1, halsning: 0 }) }; });
    await tryck(/^godisOk$/, 300); await tryck(/^sidVanner$/, 500);
    const g0 = await p.evaluate(() => window.SPEL.S().godisExtra | 0);
    await p.evaluate((k) => { window.__svar = k.toLowerCase(); }, vk.ny); await tryck(/^godisSkrivIn_k$/, 700); await bild('godis-kort');
    const ta = await p.evaluate(() => ({ m: window.SPEL.C.modal?.typ, g: window.SPEL.S().godisExtra | 0, l: window.SPEL.S().halsningar.length }));
    console.log('godiskoden från en kompis:', JSON.stringify(ta)); if(ta.m !== 'halsning' || ta.g !== g0 + 1 || ta.l !== 1) fel.push('godiskoden från en kompis: ' + JSON.stringify([g0, ta]));
    await tryck(/^halsningOk$/, 400);
    const r2 = await p.evaluate((k) => [window.SPEL.godisTaEmot(k.ny).fel, window.SPEL.godisTaEmot(k.gammal).fel, window.SPEL.godisTaEmot('ABCD-EFGH-JKMN-PQRS').fel], vk);
    console.log('godiskoder som inte ska gå:', r2.join(' ')); if(r2.join(' ') !== 'anvand gammal kod') fel.push('godiskoder som inte ska gå: ' + r2.join(' '));
    await tryck(/^sidVanner$/, 500); await bild('godis-kompisar-efter'); await tryck(/^halsning_0$/, 500); await bild('godis-kort-igen'); await stang(); }

  // ---- p2: tillbaka efter 30 min i bakgrunden = nytt speltillfälle ----
  { const r = await p.evaluate(() => { const S = window.SPEL.S, n0 = S().sessioner;
      const kort = window.SPEL.aterkomst(Date.now() - 10 * 60000), n1 = S().sessioner;
      const lang = window.SPEL.aterkomst(Date.now() - 45 * 60000), n2 = S().sessioner; S().sessioner = n0; return { kort, lang, n0, n1, n2 }; });
    console.log('nytt speltillfälle efter 30 min:', JSON.stringify(r));
    if(r.kort || r.n1 !== r.n0) fel.push('10 min i bakgrunden räknades som nytt speltillfälle');
    if(!r.lang || r.n2 !== r.n0 + 1) fel.push('45 min i bakgrunden räknades inte som nytt speltillfälle'); }

  // ---- p3: bristrutan visar det köp som räcker ----
  { const ses = await p.evaluate(() => { const s = window.SPEL.S(), n = s.sessioner; s.sessioner = 3; window.__fon = s.st.fon; delete s.st.fon; return n; });
    const fall = [[1200, '', 'godis'], [4000, '', 'kakburk'], [12000, '', 'tassbo'], [800, 'bygg_fon', 'spa'], [40000, '', null]], fick = [];
    for(const [saknas, varfor, vant] of fall){ const i0 = await p.evaluate(() => window.__h8.length);
      await p.evaluate(([n, v]) => window.SPEL.oppna('brist', { saknas: n, varfor: v }), [saknas, varfor]); await p.waitForTimeout(300);
      if(vant === 'kakburk' || vant === 'spa') await bild('brist-' + vant);
      const k = await p.evaluate((i) => (window.__h8.slice(i).find(([a, o]) => a === 'erbjudande_visat' && o.plats === 'brist') || [])[1]?.kop || null, i0);
      const ok = (await kn()).find((r) => r.id === 'bristOk'), kop = (await kn()).find((r) => r.id === 'bristKop');
      if(ok && kop && ok.y < kop.y + kop.h + 14) fel.push('bristrutan: texten under köpknappen får inte plats (' + saknas + ')');
      fick.push(saknas + (varfor ? '/' + varfor : '') + '→' + k); if(k !== vant) fel.push('bristrutan ' + saknas + ' ' + varfor + ': visade ' + k + ', väntade ' + vant);
      await stang(); }
    console.log('bristrutan:', fick.join(' '));
    await p.evaluate((n) => { const s = window.SPEL.S(); s.sessioner = n; if(window.__fon) s.st.fon = window.__fon; }, ses); }

  // ---- p1: mätningen – erbjudande_visat när det syns, butik_oppnad med plats, de nya händelserna ----
  { const [ses, i0] = await p.evaluate(() => { const s = window.SPEL.S(), n = s.sessioner; s.sessioner = 3; return [n, window.__h8.length]; });
    await p.evaluate(() => window.SPEL.oppna('brist', { saknas: 1200 })); await p.waitForTimeout(300); await stang();
    await p.evaluate(() => window.SPEL.oppna('godisSlut')); await p.waitForTimeout(300); await stang();
    await tryck(/^navButik$/, 400); await bild('butik-fot');
    { const r = (await kn()).find((q) => q.id === 'aterstall'); if(!r || r.y + r.h + 40 > p.viewportSize().height - 34) fel.push('butiken: fotraden får inte plats ovanför hemlinjen ' + JSON.stringify(r)); }
    await stang();
    const h = await p.evaluate((i) => window.__h8.slice(i), i0); const har = (n, f) => h.some(([a, o]) => a === n && (!f || f(o)));
    if(!har('erbjudande_visat', (o) => o.plats === 'brist')) fel.push('erbjudande_visat skickas inte när bristrutan syns');
    if(!har('erbjudande_visat', (o) => o.kop === 'godis' && o.plats === 'godis')) fel.push('erbjudande_visat skickas inte när Godispåsen syns');
    if(!har('butik_oppnad', (o) => o.plats === 'nav')) fel.push('butik_oppnad saknar plats: ' + JSON.stringify(h.filter(([a]) => a === 'butik_oppnad')));
    await p.evaluate((n) => { window.SPEL.S().sessioner = n; }, ses);
    const alla = await p.evaluate(() => window.__h8.slice()), namn = new Set(alla.map(([a]) => a));
    const saknas = ['ny_stamgast', 'gava', 'notis_fragad', 'klader', 'uppdrag', 'dag_avbruten', 'garderob_oppnad', 'tema_gava'].filter((n) => !namn.has(n));
    const medFran = alla.filter(([, o]) => o && 'fran' in o).map(([a]) => a);
    console.log('mätningen:', [...namn].sort().join(' '));
    if(saknas.length) fel.push('händelser som inte skickades: ' + saknas.join(' ')); if(medFran.length) fel.push('händelser med fältet fran: ' + medFran.join(' ')); }

  // ---- balans: förbättringarna (Bygg → Förbättra), stjärnan på skylten och taket på ett erbjudande per spelpass ----
  { await stang(); const f0 = await p.evaluate(() => { const s = window.SPEL.S(); window.__fm = s.mynt; window.__fn = s.niva; s.niva = 8; s.mynt += 90000; return { n: s.forb.lobby | 0, regler: s.regler }; });
    if(f0.regler !== 2) fel.push('nytt spel har inte regler 2: ' + f0.regler);
    await tryck(/^navBygg$/, 500); await tryck(/^flik_forb$/, 400); await bild('forb-lista'); await tryck(/^forb_lobby_k$/, 400);
    const f1 = await p.evaluate(() => window.SPEL.S().forb.lobby | 0); if(f1 !== f0.n + 1) fel.push('förbättra lobbyn: ' + f0.n + ' → ' + f1);
    await p.evaluate(() => { for(const id of ['mat', 'rast', 'bad']) for(let i = 0; i < 11; i++) window.SPEL.forbattra(id); }); await p.waitForTimeout(300); await bild('forb-lista-2');
    await stang(); await p.waitForTimeout(2500); await bild('forb-stjarnor');
    await p.evaluate(() => { const s = window.SPEL.S(); s.mynt = 0; }); await tryck(/^navBygg$/, 500); await tryck(/^flik_forb$/, 400); await tryck(/^forb_mat_k$/, 400);
    if((await S()).modal !== 'brist') fel.push('förbättra utan mynt öppnade inte bristrutan'); await stang();
    const tak = await p.evaluate(() => { const T = window.SPEL.T, s = window.SPEL.S(); s.mynt = window.__fm; s.niva = window.__fn; const e = T.erb; T.erb = 'spa'; const r = [window.SPEL.erbjTa ? window.SPEL.erbjTa('skotare') : null]; T.erb = e; return r; });
    console.log('förbättringarna: lobbyn', f0.n, '→', f1, '· taket', JSON.stringify(tak)); if(tak[0] === true) fel.push('två olika erbjudanden i samma pass'); }

  // ---- p4: Tassbo allt-i-ett i nivårutan på nivå 5–8 när poolen eller veterinärhörnan är nästa mål, en gång per nivå ----
  { const spar = await p.evaluate(() => { const s = window.SPEL.S(), o = { niva: s.niva, ses: s.sessioner, pool: s.st.pool, tb: s.tassboNiva };
      s.sessioner = 3; window.SPEL.T.erb = null; delete s.st.pool; delete s.bygger.pool; delete s.tassboNiva; return o; });
    const rad = async (niva) => { await p.evaluate((n) => { window.SPEL.S().niva = n; window.SPEL.oppna('nyNiva'); }, niva); await p.waitForTimeout(350);
      const k = await kn(), r = !!k.find((q) => q.id === 'nivaTassbo_k'), ok = k.find((q) => q.id === 'nyNivaOk'); return { r, ok }; };
    const i0 = await p.evaluate(() => window.__h8.length);
    const a = await rad(5); await bild('niva6-tassbo');
    if(!a.r) fel.push('nivå 6: Tassbo allt-i-ett syns inte fast poolen är nästa mål');
    if(a.ok && a.ok.y + a.ok.h > p.viewportSize().height - 34) fel.push('nivå 6: Kör-knappen hamnar under hemlinjen');
    await stang(); const b = await rad(5); await stang(); const c = await rad(2); await stang();
    if(b.r) fel.push('nivå 6: Tassbo allt-i-ett visades två gånger på samma nivå'); if(c.r) fel.push('nivå 3: Tassbo allt-i-ett ska inte visas');
    if(!(await p.evaluate((i) => window.__h8.slice(i).some(([n, o]) => n === 'erbjudande_visat' && o.kop === 'tassbo' && o.plats === 'niva'), i0))) fel.push('erbjudande_visat tassbo/niva skickades inte');
    console.log('nivårutan med Tassbo:', JSON.stringify({ niva6: a.r, igen: b.r, niva3: c.r }));
    await p.evaluate((o) => { const s = window.SPEL.S(); s.niva = o.niva; s.sessioner = o.ses; if(o.pool) s.st.pool = o.pool; s.tassboNiva = o.tb; }, spar); }

  // ---- nivåerna: hoppa upp nivå för nivå ----
  for(let i = 0; i < 9; i++){
    await p.evaluate(() => { const s = window.SPEL.S(); s.mynt += 2e6; window.SPEL.nastaNiva(true); window.SPEL.C.modal = null; });
    await p.waitForTimeout(300);
  }
  await p.evaluate(() => { const s = window.SPEL.S(); for(const [id, n] of [['mat', 3], ['rast', 3], ['bad', 2], ['sov', 4], ['fon', 2], ['agility', 2], ['pool', 2], ['vet', 2]]) s.st[id] = { n }; s.bygger = {}; });
  await p.waitForTimeout(1500); await bild('niva-10');
  await p.evaluate(() => { window.SPEL.T.ko.length = 0; window.SPEL.C.modal = null; window.SPEL.T.tipsNu = null; });
  await p.evaluate(() => { window.SPEL.S().dag = 20; window.SPEL.oppnaDagen(); window.SPEL.T.dag?.gaster.forEach((q, i) => { q.kommer = 0.5 + i * 0.5; }); });   // alla tio kommer på fem sekunder
  // u1: högst fem hundar i lobbyn, tryckytorna ligger aldrig över varandra, resten väntar ute
  let maxI = 0, overlapp = 0, sagUte = false;
  for(let i = 0; i < 40; i++){ await p.waitForTimeout(250);
    const r = await p.evaluate(() => { const h = window.SPEL.kn().filter((k) => k.id.startsWith('hund_')); let o = 0;
      for(let a = 0; a < h.length; a++) for(let b = a + 1; b < h.length; b++){ const A = h[a], B = h[b]; if(A.x < B.x + B.w && B.x < A.x + A.w && A.y < B.y + B.h && B.y < A.y + A.h) o++; }
      const g = window.SPEL.gaster(); return { o, i: g.filter((q) => q.inne && !q.st && q.behov.length).length, ute: g.filter((q) => q.vantarUte).length }; });
    maxI = Math.max(maxI, r.i); overlapp += r.o; if(r.ute) sagUte = true; if(r.ute && i > 10) break; }
  console.log('lobbyn nivå 10: högst', maxI, 'hundar i raden, överlapp', overlapp, sagUte ? '· väntar ute ✓' : '');
  if(maxI > 5) fel.push('fler än fem hundar i lobbyns rad: ' + maxI); if(overlapp) fel.push('hundarnas tryckytor ligger över varandra: ' + overlapp);
  await bild('niva-10-dag');
  await p.mouse.move(195, 400); await p.mouse.down(); await p.mouse.move(195, 150, { steps: 10 }); await p.mouse.up(); await p.waitForTimeout(400);
  await bild('niva-10-skrollad');

  console.log('slut:', await S());
  console.log(fel.length ? 'FEL:\n' + fel.join('\n') : 'inga fel');
  await b.close(); srv.close(); process.exit(fel.length ? 1 : 0);
});
