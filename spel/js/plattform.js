// Allt som rör telefonen: köp i App Store, notiser (lokala + push från vår server), betygsfrågan, «Fler spel»,
// delning, statistiken och självuppdateringen. På webben gör det mesta ingenting (köpen svarar 'web').
//   ?testkop=1   låtsas köpa (proven)      ?testnotis=1   låtsas att notiser finns (proven)
import { L, LANG } from './i18n.js';
import { VERSION, WEB, APP_STORE_ID, BUNDLE, STATS_APP } from './config.js';
import { vanner } from './vanner.js';
import { KOP } from './data.js';
export { vanner };

const Q = (() => { try { return new URLSearchParams(location.search); } catch { return new URLSearchParams(); } })();
const native = () => { try { return !!window.Capacitor?.isNativePlatform?.(); } catch { return false; } };
const plug = (n) => { try { return native() ? window.Capacitor.Plugins?.[n] || null : null; } catch { return null; } };
const st8 = () => window.stats8 || null;
export const DAG = 864e5;

// ---------- statistik ----------
export function startaStats(befintlig){ try { st8()?.start(STATS_APP, { version: VERSION, befintlig }); } catch { /* ok */ } }
export const h = (n, f) => { try { window.__h8?.push([n, f || {}]); st8()?.h(n, f); } catch { /* ok */ } };   // __h8: testerna läser händelserna (stats8 skickar inget i tester)
// butik_oppnad med fältet plats; stats8 minns platsen så att kop_start och kop som saknar plats får den (p1)
export const butik = (plats) => { try { window.__h8?.push(['butik_oppnad', { plats }]); st8()?.butik(plats); } catch { /* ok */ } };

// ---------- köpen (StoreKit 2 via @capgo/native-purchases) ----------
// Produkterna skapas i App Store Connect med asc/asc-iap.mjs (id io.eightbitcat.petshoptycoonpuppyhotel.<nyckel>).
// once = engångsköp (går att återställa), annars förbrukningsköp. usd = reservpris innan App Store svarat.
export const PRODUKTER = KOP;   // köpen står i data.js (KOP)
const PFX = BUNDLE + '.';
const TESTKOP = Q.has('testkop');
const NP = () => plug('NativePurchases');
export const kanKopa = () => !!NP() || TESTKOP;
const priser = {};
export const prisText = (k) => priser[k] || (NP() ? '...' : PRODUKTER[k].usd);   // kopkollen: inget pris förrän App Store har svarat
// p7/p8: ett nytt köp (ny: true) visas bara när App Store har svarat med det (granskat och godkänt), eller med ?testkop=1.
// De sju köpen från 1.0 visas som förut.
export const finns = (k) => !!PRODUKTER[k] && (!PRODUKTER[k].ny || TESTKOP || !!priser[k]);
let ge = () => false, harTx = () => false, sparaTx = () => {}, agt = () => false;
// spel.js talar om hur ett köp ges, vilka transaktioner som redan bokförts och vilka engångsköp spelaren äger
export function kopKopplingar(o){ ge = o.ge; harTx = o.harTx; sparaTx = o.sparaTx; agt = o.agt; }
function bokfor(tx){
  const id = String(tx?.productIdentifier || '');
  if(!id.startsWith(PFX)) return null;
  const k = id.slice(PFX.length);
  if(!PRODUKTER[k] || tx.revocationDate) return null;
  const tid = String(tx.transactionId || tx.id || '');
  if(tid && harTx(tid)) return null;
  const ok = ge(k);
  if(tid) sparaTx(tid);
  return ok ? k : null;
}
let kopPagar = false;
// → 'ok' | 'avbrutet' | 'vantar' | 'fel' | 'web' | 'agt'
export async function kop(k, plats){
  const p = PRODUKTER[k]; if(!p) return 'fel';
  if(p.once && agt(k)) return 'agt';
  try { st8()?.kopStart(k, plats); } catch { /* ok */ }
  const np = NP();
  if(!np){ if(TESTKOP){ ge(k); try { st8()?.kop(k, p.kr, 'SEK', plats); } catch { /* ok */ } return 'ok'; } return 'web'; }
  kopPagar = true;
  try {
    const tx = await np.purchaseProduct({ productIdentifier: PFX + k, productType: 'inapp', quantity: 1, isConsumable: !p.once });
    if(!bokfor(tx) && !tx?.transactionId) ge(k);
    try { st8()?.kop(k, parseFloat(String(prisText(k)).replace(/[^0-9.,]/g, '').replace(',', '.')) || p.kr, String(prisText(k)).replace(/[0-9.,\s]/g, '').slice(0, 3) || 'USD', plats); } catch { /* ok */ }
    return 'ok';
  } catch(e){
    const m = String(e?.message || e || '');
    const r = /pending|deferred/i.test(m) ? 'vantar' : /cancel/i.test(m) ? 'avbrutet' : 'fel';
    try { if(r === 'avbrutet') st8()?.kopAvbrutet(k, plats, 'avbrot'); else if(r === 'vantar') st8()?.kopVantar(k, plats); else st8()?.kopFel(k, plats, m.slice(0, 80)); } catch { /* ok */ }
    return r;
  } finally { kopPagar = false; }
}
// → antal engångsköp som kom tillbaka, eller 'web' / 'fel'
export async function aterstall(tyst = false){
  const np = NP();
  if(!np) return TESTKOP ? 0 : 'web';
  try {
    if(!tyst){ await np.restorePurchases(); try { st8()?.aterstall(); } catch { /* ok */ } }
    const r = await np.getPurchases({ productType: 'inapp', onlyCurrentEntitlements: true });
    let n = 0; for(const tx of r?.purchases || []) if(bokfor(tx)) n++;
    return n;
  } catch { return 'fel'; }
}
export function startaButik(nar){
  const np = NP(); if(!np) return;
  try { np.addListener?.('transactionUpdated', (tx) => { const k = bokfor(tx); if(k){ if(!kopPagar) h('kop'); nar?.(k); } }); } catch { /* ok */ }
  np.getProducts({ productIdentifiers: Object.keys(PRODUKTER).map(k => PFX + k), productType: 'inapp', vantaTills: true })
    .then((r) => { for(const pr of r?.products || []){ const k = String(pr.identifier || pr.productIdentifier || '').slice(PFX.length);
      if(PRODUKTER[k] && pr.priceString){ priser[k] = String(pr.priceString).replace(/[\u00a0\u202f\u2009]/g, ' '); } } nar?.(null); })
    .catch(() => {});
  setTimeout(() => { aterstall(true).then((n) => { if(n > 0) nar?.(null); }).catch(() => {}); }, 3000);
}

// ---------- betygsfrågan (Apples egen ruta, bara i glada ögonblick) ----------
const RK = 'puppyhotel.betyg';
export function gladtOgonblick(varfor, speldagar){
  let s = {}; try { s = JSON.parse(localStorage.getItem(RK) || '{}') || {}; } catch { /* ok */ }
  s.glad = (s.glad | 0) + 1;
  const P = plug('InAppReview') || window.__betygTest;
  const ok = P?.requestReview && (speldagar >= 3 || s.glad >= 3) && !(s.sist && Date.now() - s.sist < 120 * DAG);
  if(ok){ s.sist = Date.now(); s.varfor = String(varfor).slice(0, 16); try { st8()?.betyg('visad'); } catch { /* ok */ }
    setTimeout(() => { try { P.requestReview()?.catch?.(() => {}); } catch { /* ok */ } }, 1800); }
  try { localStorage.setItem(RK, JSON.stringify(s)); } catch { /* ok */ }
  return !!ok;
}
export function betygKnapp(){ try { st8()?.betyg('knapp'); } catch { /* ok */ } oppna(`https://apps.apple.com/app/id${APP_STORE_ID}?action=write-review`); }

// ---------- länkar, «Fler spel» och delning ----------
export function oppna(url){ try { window.open(url, '_blank'); } catch { /* ok */ } }
export const integritetUrl = () => WEB + 'spel/privacy.html';
const RESERV = [
  { id: '6818844405', sv: 'Pixelcity: Familj & husdjur', en: 'Pixelcity: Life Sim' },
  { id: '6844266864', sv: 'Add & Conquer', en: 'Add & Conquer' },
  { id: '6846571385', sv: 'Cafe Tycoon', en: 'Cafe Tycoon' },
  { id: '6843474604', sv: 'Moon Dust Inc', en: 'Moon Dust Inc' },
  { id: '6839119728', sv: 'Mobilfabriken: Tycoon', en: 'Smartphone Empire: Tycoon' },
  { id: '6840295031', sv: 'Imperium: Lagar & Nationer', en: 'Imperium: Laws & Nations' },
  { id: '6848601191', sv: 'Dawnkeep Heroes', en: 'Dawnkeep Heroes' },
  { id: '6849155141', sv: 'Museum Tycoon: Dino Bones', en: 'Museum Tycoon: Dino Bones' },
].filter(g => g.id !== APP_STORE_ID);
const storeUrl = (id) => `https://apps.apple.com/app/id${id}?pt=129555837&ct=${STATS_APP}-flerspel&mt=8`;
let fler = null, hamtar = false;
export function flerSpel(){
  if(!fler && !hamtar && window.flerspel8){ hamtar = true;
    window.flerspel8.hamta({ app: STATS_APP, bundle: BUNDLE, reserv: RESERV.map(g => ({ id: g.id, bundle: '', namn: g[LANG] || g.en, ikon: '', url: storeUrl(g.id) })) })
      .then((l) => { if(Array.isArray(l) && l.length) fler = l.filter(a => a.id !== APP_STORE_ID && a.bundle !== BUNDLE); }).catch(() => {}).finally(() => { hamtar = false; }); }
  return fler || RESERV.map(g => ({ id: g.id, namn: g[LANG] || g.en, ikon: '', url: storeUrl(g.id) }));
}
const IKONER = {};
export function flerIkon(a, px = 22){
  if(IKONER[a.id] !== undefined) return IKONER[a.id];
  IKONER[a.id] = null; if(!a.ikon) return (IKONER[a.id] = false);
  const im = new Image();
  im.onload = () => { const c = document.createElement('canvas'); c.width = px; c.height = px; const x = c.getContext('2d'); x.imageSmoothingEnabled = true; x.drawImage(im, 0, 0, px, px); IKONER[a.id] = c; };
  im.onerror = () => { IKONER[a.id] = false; }; im.src = a.ikon; return null;
}
export function oppnaSpel(a){ try { st8()?.flerSpel(String(a.namn || a.id).toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 30)); } catch { /* ok */ } oppna(a.url || storeUrl(a.id)); }
export function dela(){
  const text = L(['Feed, bathe and play with puppies in my own dog daycare in Pet Shop Tycoon: Puppy Hotel!', 'Mata, bada och lek med valpar på mitt eget hunddagis i Pet Shop Tycoon: Puppy Hotel!']);
  if(window.flerspel8) return window.flerspel8.dela({ id: APP_STORE_ID, titel: 'Pet Shop Tycoon: Puppy Hotel', text });
  return Promise.resolve('avbruten');
}

// ---------- notiser ----------
// Lokala, schemalagda när appen går i bakgrunden: morgonen (dagens hundar står vid dörren), stamgästen som kommer
// i morgon, stationen som byggs klart, gåvan, och en påminnelse efter 3 och 7 dagar. Högst 2 per dag, aldrig 21–08,
// inget efter 14 dagar.
// Pushkoden skickas till vår server (kompisar och «vi saknar dig»).
const NK = 'puppyhotel.notis';
const TESTN = Q.has('testnotis');
const LN = () => plug('LocalNotifications') || (TESTN ? { checkPermissions: async () => ({ display: 'prompt' }), requestPermissions: async () => ({ display: 'granted' }) } : null);
const PN = () => plug('PushNotifications');
const N = (() => { try { return { fragad: false, token: '', timme: 8, ...JSON.parse(localStorage.getItem(NK) || '{}') }; } catch { return { fragad: false, token: '', timme: 8 }; } })();
const sparaN = () => { try { localStorage.setItem(NK, JSON.stringify(N)); } catch { /* ok */ } };
const IDS = { morgon: 601, bygg: 602, stam: 603, gava: 604, tre: 605, sju: 606, promenad: 607 };
const tillat = (ms) => { const d = new Date(ms); if(d.getHours() >= 21){ d.setDate(d.getDate() + 1); d.setHours(9, 0, 0, 0); } else if(d.getHours() < 8) d.setHours(8, 30, 0, 0); return d.getTime(); };
const kl = (dagar, t, m = 0) => { const d = new Date(); d.setDate(d.getDate() + dagar); d.setHours(t, m, 0, 0); return d.getTime(); };
let lage = () => ({});
// lage() → { stam: namnet på stamgästen som kommer i morgon | null, natt: den som sover över (s4) | null, n: hundar per dag,
//           promenad: kvällspromenaden väntar i dag (s10), bygg: { namn, t } | null }
export function notisPlan(t = Date.now()){
  const s = lage(), ut = [], tim = Math.min(19, Math.max(8, N.timme | 0));
  // s10: dagiset har stängt i dag men kvällspromenaden är inte gjord → kl. 19 i dag (eller om en halvtimme), bara före 21
  if(s.promenad){ const p = Math.max(kl(0, 19), t + 30 * 60e3); if(new Date(p).getHours() < 21 && new Date(p).toDateString() === new Date(t).toDateString()) ut.push({ id: IDS.promenad, prio: 0, t: p, body: L(['Three dogs are waiting for the evening walk on the beach!', 'Tre hundar väntar på kvällspromenaden längs stranden!']) }); }
  if(s.bygg && s.bygg.t > t + 10 * 60e3) ut.push({ id: IDS.bygg, prio: 0, t: s.bygg.t, body: L(['{0} is ready! Room for more dogs.', '{0} är klar! Nu får fler hundar plats.'], s.bygg.namn) });
  ut.push({ id: s.stam ? IDS.stam : IDS.morgon, prio: 1, t: kl(1, 8, 30), body: s.natt ? L(['{0} slept well – the owner is waiting to pay.', '{0} har sovit gott – ägaren väntar med betalningen.'], s.natt) : s.stam ? L(['{0} is coming today and is already wagging at the door!', '{0} kommer i dag och viftar redan på svansen vid dörren!'], s.stam)
    : L(['{0} dogs are waiting at the door. Time to open the daycare!', '{0} hundar väntar vid dörren. Dags att öppna dagiset!'], s.n || 3) });
  ut.push({ id: IDS.gava, prio: 2, t: kl(2, tim, 5), body: L(['Your daily gift is waiting at the daycare.', 'Dagens gåva väntar på dig på dagiset.']) });
  const server = !!(N.token && !N.av);
  if(!server) ut.push({ id: IDS.tre, prio: 2, t: kl(3, tim, 10), body: L(['{0} misses you. Pop by with a treat?', '{0} saknar dig. Titta in med lite godis?'], s.stam || 'Bella') });
  if(!server) ut.push({ id: IDS.sju, prio: 2, t: kl(7, tim, 10), body: L(['The puppies are waiting for you. Time to open the doors?', 'Valparna väntar på dig. Dags att öppna dörrarna?']) });
  for(const n of ut){ n.t = tillat(n.t); n.title = 'Puppy Hotel'; }
  const perDag = new Map(), beh = [];
  for(const n of ut.sort((a, b) => a.prio - b.prio)){ const d = new Date(n.t).toDateString(), c = perDag.get(d) || 0; if(c < 2){ perDag.set(d, c + 1); beh.push(n); } }
  return beh.filter(n => n.t > t && n.t < t + 14 * DAG).sort((a, b) => a.t - b.t);
}
async function harLov(){ const ln = LN(); if(!ln) return false; try { return (await ln.checkPermissions())?.display === 'granted'; } catch { return false; } }
async function rensa(){ const ln = LN(); if(!ln?.cancel) return; try { await ln.cancel({ notifications: Object.values(IDS).map(id => ({ id })) }); } catch { /* ok */ } }
async function schemalagg(){
  const ln = LN(); if(!ln?.schedule || N.av || !(await harLov())) return;
  try { await rensa(); const l = notisPlan(); if(l.length) await ln.schedule({ notifications: l.map(n => ({ id: n.id, title: n.title, body: n.body, schedule: { at: new Date(n.t), allowWhileIdle: true } })) }); }
  catch(e){ console.warn('notiser:', e?.message || e); }
}
let serverInfo = () => ({});
// «jag är här» till puppyhotel.8bitcat.io: språk, pushkod (null = notiser av), nivå och svit. Servern skickar
// kom tillbaka-push efter 3/7/14 dagar och «din kompis har öppnat sitt dagis» till kompisarna. Kastar aldrig.
let senastDag = '';
export function tillServern(){
  try {
    const i = serverInfo() || {};
    vanner.reg({ sprak: LANG, token: N.token && !N.av ? N.token : null, rang: i.stjarnor | 0, streak: i.svit | 0 }).then(() => {
      if(i.idag > 0){ const d = new Date(), dag = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        const nyckel = dag + ':' + i.idag; if(nyckel !== senastDag){ senastDag = nyckel; vanner.rapportera({ dag, stjarnor: Math.min(99, i.idag), streak: i.svit | 0, rang: i.stjarnor | 0 }); } }
    }).catch(() => {});
  } catch { /* inget nät */ }
}
async function registreraPush(){ const pn = PN(); if(!pn) return; try { const p = await pn.checkPermissions(); if(p?.receive === 'prompt') await pn.requestPermissions(); if((await pn.checkPermissions())?.receive === 'granted') await pn.register(); } catch { /* ok */ } }
export const kanFraga = () => !N.fragad && !!LN();
export async function fragaNotis(){
  const ln = LN(); if(N.fragad) return; N.fragad = true; sparaN(); if(!ln) return;
  try { if((await ln.checkPermissions())?.display === 'prompt'){ const r = await ln.requestPermissions(); h(r?.display === 'granted' ? 'notis_ja' : 'notis_nej'); } } catch { /* ok */ }
  registreraPush();
}
export function nejNotis(){ N.fragad = true; N.av = true; sparaN(); h('notis_nej'); }
export const notisPa = () => N.fragad && !N.av;
export function satNotis(pa){ N.av = !pa; sparaN(); if(pa){ if(!N.fragad) fragaNotis(); else registreraPush(); } else rensa(); tillServern(); }
export function startaNotiser(o){
  lage = o.lage; serverInfo = o.serverInfo || serverInfo;
  const ln = LN(), pn = PN();
  N.timme = Math.max(8, Math.min(19, new Date().getHours())); sparaN();
  if(ln?.addListener) ln.addListener('localNotificationActionPerformed', () => { h('notis_oppnad'); o.oppnad?.(); });
  if(pn?.addListener){
    pn.addListener('registration', (tok) => { if(tok?.value){ N.token = tok.value; sparaN(); tillServern(); } });
    pn.addListener('pushNotificationActionPerformed', () => { h('notis_oppnad'); o.oppnad?.(); });
    if(N.fragad && !N.av) registreraPush();
  }
  document.addEventListener('visibilitychange', () => { if(document.hidden) schemalagg(); else { rensa(); tillServern(); } });
  rensa(); tillServern();
}

// ---------- självuppdatering (@capgo/capacitor-updater i manuellt läge) ----------
// version.json på webben säger vilken spelversion som gäller; ett nyare paket hämtas och används vid nästa start.
const UPD = () => plug('CapacitorUpdater');
const nyare = (a, b) => { const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number); for(let i = 0; i < 3; i++) if((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return false; };
let letar = false;
async function leta(){
  const U = UPD(); if(!U || letar) return; letar = true;
  try {
    const r = await fetch(WEB + 'version.json?t=' + Date.now(), { cache: 'no-store' }); if(!r.ok) return;
    const { version: v, zip, sha256 } = await r.json();
    if(!v || !zip || !/^[0-9a-f]{64}$/.test(sha256 || '') || !nyare(v, VERSION)) return;
    const lista = (await U.list())?.bundles || [];
    let paket = lista.find(b => b.version === v && b.status !== 'error');
    if(!paket) paket = await U.download({ url: WEB + zip, version: v, checksum: sha256 });
    if(paket?.id) await U.next({ id: paket.id });
  } catch(e){ console.warn('självuppdatering:', e?.message || e); } finally { letar = false; }
}
export function startaUppdatering(){
  const U = UPD(); if(!U) return;
  try { U.notifyAppReady(); } catch { /* ok */ }
  setTimeout(leta, 3000);
  document.addEventListener('visibilitychange', () => { if(!document.hidden) leta(); });
}

// ---------- Game Center (s5, 1.0.1, grundregel 12) ----------
// Eget GameKit-plugin (ios-linux/mall/GameCenterPlugin.swift, jsName GameCenter, från Eat a Brainrot). Topplistorna och
// prestationerna skapas i App Store Connect med asc/asc-gamecenter.mjs ur app/gamecenter.json – samma id:n som här
// (puppyhotel.<id>). Byt aldrig ett id.
//   • Tyst inloggning först när guiden och notisfrågan är klara. Spelet väntar aldrig på Game Center: utan plugin,
//     inloggning eller nät händer ingenting, och inget här kastar.
//   • En vakt var 5:e sekund: en prestation skickas när procenten ökat, en topplista när värdet blivit bättre.
//   • Knappen «Game Center» i Menyn syns bara när pluginet finns (appen från 1.0.1). På webben gör allt ingenting.
//   ?testgc=1   låtsasplugin (proven): anropen hamnar i window.__gcLogg
const GC_PFX = 'puppyhotel.', GCK = 'puppyhotel.gc';
// topplistan perfekt_vecka börjar om måndag 00:00 svensk tid (app/gamecenter.json recurring.start = 2026-12-27T23:00:00Z)
export const GC_VECKA0 = Date.UTC(2026, 11, 27, 23);
export const gcVecka = (t = Date.now()) => Math.floor((t - GC_VECKA0) / (7 * DAG));
function testGC(){
  const logg = window.__gcLogg = [], ok = (n) => async (a) => { logg.push([n, a || {}]); return n === 'signIn' ? { inloggad: true } : { ok: true }; };
  return { signIn: ok('signIn'), show: ok('show'), submitScore: ok('submitScore'), reportAchievement: ok('reportAchievement') };
}
const GCP = () => {
  try {
    if(window.__gcTest) return window.__gcTest;
    if(Q.has('testgc')) return (window.__gcTest = testGC());
    if(!native() || window.Capacitor.isPluginAvailable?.('GameCenter') === false) return null;
    return window.Capacitor.Plugins?.GameCenter || null;
  } catch { return null; }
};
export const harGC = () => !!GCP();
const GL = (() => { try { return JSON.parse(localStorage.getItem(GCK) || '{}') || {}; } catch { return {}; } })();
GL.ach = GL.ach || {}; GL.lb = GL.lb || {};
const sparaGL = () => { try { localStorage.setItem(GCK, JSON.stringify(GL)); } catch { /* fullt */ } };
let gcInne = false, gcUpptagen = false, gcForsok = 0, gcVila = 0, gcLage = () => null;
// varje anrop till pluginet har en tidsgräns och blir null vid fel
const gcAnrop = (f, ms = 8000) => new Promise((res) => { const t = setTimeout(() => res(null), ms);
  try { Promise.resolve(f()).then((v) => { clearTimeout(t); res(v); }, () => { clearTimeout(t); res(null); }); } catch { clearTimeout(t); res(null); } });
async function gcLoggaIn(){ const g = GCP(); if(!g?.signIn) return; gcForsok = Date.now(); gcInne = !!(await gcAnrop(() => g.signIn(), 10000))?.inloggad; }
// lage() → { redo, mal: { id: [värde, mål] }, lb: { id: värde } }
export async function gcTick(){
  const g = GCP(); if(!g || gcUpptagen || Date.now() < gcVila) return;
  let s = null; try { s = gcLage(); } catch { return; }
  if(!s?.redo) return;
  gcUpptagen = true;
  try {
    if(!gcInne){ if(Date.now() - gcForsok < 5 * 60e3) return; await gcLoggaIn(); if(!gcInne) return; }
    for(const [id, [v, mal]] of Object.entries(s.mal || {})){
      const p = Math.max(0, Math.min(100, Math.floor(100 * (Number(v) || 0) / mal)));
      if(!(p > (GL.ach[id] | 0))) continue;
      const r = await gcAnrop(() => g.reportAchievement({ id: GC_PFX + id, percent: p }));
      if(!r?.ok){ gcVila = Date.now() + 60e3; return; }   // nät borta eller utloggad: vänta en minut
      GL.ach[id] = p; sparaGL();
    }
    for(const [id, v0] of Object.entries(s.lb || {})){
      const v = Math.floor(Number(v0) || 0), nyckel = id === 'perfekt_vecka' ? id + ':' + gcVecka() : id;
      if(v < 1 || !(v > (GL.lb[nyckel] | 0)) || (id === 'perfekt_vecka' && gcVecka() < 0)) continue;
      const r = await gcAnrop(() => g.submitScore({ leaderboardId: GC_PFX + id, score: v }));
      if(!r?.ok){ gcVila = Date.now() + 60e3; return; }
      for(const k of Object.keys(GL.lb)) if(k.startsWith(id + ':') && k !== nyckel) delete GL.lb[k];   // förra veckan
      GL.lb[nyckel] = v; sparaGL();
    }
  } catch { /* Game Center får aldrig stoppa spelet */ } finally { gcUpptagen = false; }
}
// knappen i Menyn: Game Center-panelen, eller Apples inloggningsruta om spelaren inte är inloggad.
// → false om inget gick att visa (då säger menyn var man loggar in)
export async function visaGC(){
  const g = GCP(); if(!g?.show) return false;
  const r = await gcAnrop(() => g.show(), 4000);
  setTimeout(() => { gcForsok = 0; gcVila = 0; gcLoggaIn().then(gcTick).catch(() => {}); }, 4000);   // spelaren kan ha loggat in i Apples ruta
  return !!r?.ok;
}
export function startaGC(lage){
  gcLage = lage;
  if(!GCP()) return;
  setInterval(() => { gcTick().catch(() => {}); }, 5000);
  document.addEventListener('visibilitychange', () => { if(!document.hidden && !gcInne){ gcForsok = 0; gcTick().catch(() => {}); } });
}
