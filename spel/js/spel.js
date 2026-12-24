// Pet Shop Tycoon: Puppy Hotel – huvudfilen: ritytan, dagiset (lobbyn och stationerna), gästhundarna, dagen
// (morgon → dag → kväll), dra-och-släpp, kvällsbetalningen, skylten överst, bottenlisten, guiden, sparningen och
// kopplingarna till telefonen. Menyerna och rutorna ritas i menyer.js.
//   ?lang=de  ?notch=1 (simulerar iPhone-notch)  ?testkop=1  ?testnotis=1  ?ny=1 (börja om)
//   ?datum=2026-12-28 (veckoteman: spelet tror att det är den dagen, t.ex. för att prova julveckan)
import { L } from './i18n.js';
import * as G from './grafik.js';
import * as D from './data.js';
import { C, FARG, kn, traff, text, bredd, radbryt, stycke, ikon, bild, bildFot, panel, rundKnapp, knapp, matare, toast, ritaToast, tal, tid } from './ui.js';
import * as M from './menyer.js';
import { ljudStart, ljud, musik } from './ljud.js';
import * as P from './plattform.js';
import * as H from './halsning.js';

const KEY = 'puppyhotel.spel';
const Q = new URLSearchParams(location.search);
const cv = document.getElementById('spel'), g = cv.getContext('2d');
C.g = g; C.ljud = (n) => ljud(n);
const pad = (n) => String(n).padStart(2, '0');
export const dagStr = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const slump = (a) => a[Math.floor(Math.random() * a.length)];
const blanda = (a) => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const jamn = (v) => Math.round(v / 2) * 2;

// ---------- spara och ladda ----------
function nyttSpel(){
  return {
    v: 1, regler: 2, forb: {}, mynt: 150, niva: 0, dag: 1, hjartan: 0, tot: { hundar: 0, perfekt: 0, bad: 0, mynt: 0, dagar: 0 },
    st: { mat: { n: 1 }, rast: { n: 1 }, bad: { n: 1 } }, bygger: {},
    hundar: [], raser: {}, klader: { 'halsband:rod': true, 'halsband:bla': true, 'rosett:rosa': true },
    godis: { dag: '', n: 0 }, godisExtra: 0, betyg: 0,
    gava: { senast: '', svit: 0 }, du: null, speldagar: [], sessioner: 0, guide: { steg: 0, klar: false }, introKlar: false, forstaVinst: false,
    kop: {}, tx: [], startpaket: { visad: 0 }, nid: 1, sistSedd: Date.now(), tips: {}, garderobErbjuden: false, temaSett: {}, temaGava: {},
  };
}
let S, befintlig = false;
try { const r = Q.has('ny') ? null : localStorage.getItem(KEY); if(r){ const sp = JSON.parse(r); S = Object.assign(nyttSpel(), sp); befintlig = true;
  if(!sp.regler) S.regler = sp.guide?.klar || sp.niva > 0 || sp.tot?.dagar > 0 ? 1 : 2; } } catch { /* ok */ }
if(!S) S = nyttSpel();
if(S.regler === 2) D.anvandRegler2();   // sparfiler från före balansen behåller sina mål (regler 1)
const bortaSedan = befintlig ? S.sistSedd : 0;   // s1: när spelaren senast var här (före första sparningen)
const T = { fx: [], flyg: [], ko: [], tipsNu: null, skak: 0, studs: 0, studsH: 0, dag: null, val: null, drag: null, agare: [], skotareT: 0, sk: null };
C.S = S; C.T = T; C.scen = 'dagis';
export function spara(){ S.sistSedd = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* fullt */ } }

// ---------- storlek och notch ----------
function storlekar(){
  const dpr = Math.min(3, window.devicePixelRatio || 1);
  C.W = window.innerWidth; C.H = window.innerHeight; C.dpr = dpr;
  cv.width = Math.round(C.W * dpr); cv.height = Math.round(C.H * dpr); cv.style.width = C.W + 'px'; cv.style.height = C.H + 'px';
  const pr = document.createElement('div'); pr.style.cssText = 'position:fixed;top:0;left:0;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)'; document.body.appendChild(pr);
  const cs = getComputedStyle(pr); C.st = parseFloat(cs.paddingTop) || 0; C.sb = parseFloat(cs.paddingBottom) || 0; pr.remove();
  if(Q.has('notch')){ C.st = 47; C.sb = 34; }
  klampa();
}
window.addEventListener('resize', storlekar);

// ---------- stationerna ----------
export const stationKlar = (id) => !!S.st[id];
export const platser = (id) => S.st[id]?.n || 0;
export const totalPlatser = () => Object.values(S.st).reduce((a, s) => a + s.n, 0);
export const byggerNu = (id) => !!(S.bygger[id] && S.bygger[id].klar > Date.now());
export const stationOppen = (id) => D.STATIONER[id].niva <= S.niva || (S.kop.spa && (id === 'fon' || id === 'pool')) || (S.kop.tassbo && (id === 'fon' || id === 'pool'));
export const nastaPris = (id) => { const d = D.STATIONER[id], n = platser(id); return n >= d.max ? null : d.pris[n]; };
export const nastaTid = (id) => D.STATIONER[id].byggTid[platser(id)] || 0;
export function byggStart(id){
  const d = D.STATIONER[id], n = platser(id);
  if(n >= d.max || byggerNu(id) || !stationOppen(id)) return false;
  if(!betala(d.pris[n], 'bygg_' + id)) return false;
  const t = d.byggTid[n] || 0;
  if(t <= 0) byggKlart(id); else S.bygger[id] = { klar: Date.now() + t * 1000, typ: n ? 'plats' : 'ny' };
  P.h('bygg', { id, n: n + 1 }); ljud('bygg'); spara();
  const r = stationRekt(id); if(r){ fx({ typ: 'puff', x: r.x + r.w / 2, y: r.y + r.h - 8 + cam.y - topY() }); visaPa(r.y + r.h / 2); }
  guideHandling('bygg');
  return true;
}
function byggKlart(id){
  if(S.st[id]) S.st[id].n = Math.min(D.STATIONER[id].max, S.st[id].n + 1); else S.st[id] = { n: 1 };
  delete S.bygger[id]; ljud('bygg');
  const r = stationRekt(id); if(r) fx({ typ: 'puff', x: r.x + r.w / 2, y: r.y + r.h - 8 + cam.y - topY() });
  if(S.guide.klar){ toast(L(['Built: {0}!', 'Klart: {0}!'], L(D.STATIONER[id].namn)), 'st_' + id); fest(C.W / 2, C.H * 0.45); }
  spara();
}
function byggTick(nu){ for(const id of Object.keys(S.bygger)) if(S.bygger[id].klar <= nu) byggKlart(id); }

// ---------- förbättringarna ----------
// S.forb = { id: antal steg }. En station går att förbättra när den är byggd, lobbyn från början.
export function forbLista(){ return [['lobby', D.FORB.lobby], ...D.STATIONORDNING.map((id) => [id, D.STATIONER[id]])].map(([id, d], nr) => {
  const n = S.forb[id] | 0, tak = D.forbTak(d.niva, S.niva), max = D.forbTak(d.niva, D.NIVAER.length - 1);
  return { id, namn: d.namn, ikon: d.ikon || 'st_' + id, n, tak, max, finns: id === 'lobby' || stationKlar(id), pris: n < max ? D.forbPris(d.niva, n, nr) : 0 }; }).filter((f) => f.finns); }
export const forbAntal = () => Object.values(S.forb).reduce((a, b) => a + b, 0);
export const forbStjarnor = (id) => Math.min(5, Math.floor((S.forb[id] | 0) / D.FORB.stjarna));
export function forbattra(id){ const f = forbLista().find((q) => q.id === id); if(!f || f.n >= f.tak || !betala(f.pris, 'forb_' + id)) return false;
  const st = forbStjarnor(id); S.forb[id] = f.n + 1; P.h('forbattring', { id, steg: f.n + 1 }); ljud('bygg');
  if(forbStjarnor(id) > st){ ljud('pling'); fest(C.W / 2, C.H / 3); toast(L(['{0} got a new star!', '{0} fick en ny stjärna!'], L(f.namn)), 'stjarna'); }
  spara(); return true; }

// ---------- hundarna ----------
export const hund = (id) => S.hundar.find((h) => h.id === id);
export const stamgaster = () => S.hundar.filter((h) => h.stamgast);
export const maxVanskap = () => S.hundar.reduce((a, h) => Math.max(a, h.vanskap | 0), 0);
export const vanskapSumma = () => S.hundar.reduce((a, h) => a + (h.vanskap | 0), 0);
export const antalRaser = () => Object.keys(S.raser).length;
const VANSKAP = [1, 3, 6, 10, 15];   // glada besök till vänskapsnivå 1 … 5
export function nyHund(o = {}){
  const tagna = new Set(S.hundar.map((h) => h.namn));
  const namn = o.namn || D.HUNDNAMN.find((n) => !tagna.has(n)) || slump(D.HUNDNAMN) + ' ' + (S.nid % 9 + 2);
  const oppna = D.RASORDNING.filter((r) => D.RASER[r].niva <= S.niva), nya = oppna.filter((r) => !S.raser[r]);
  const ras = o.ras || (nya.length && Math.random() < 0.55 ? slump(nya) : slump(oppna));
  const h = { id: S.nid++, namn, ras, v: o.v ?? (Math.random() < 0.5 ? 0 : 1), leksak: o.leksak || slump(Object.keys(D.LEKSAKER)),
    stamgast: false, veckodag: -1, vanskap: 0, glada: 0, besok: 0, klad: { halsband: null, rosett: null, troja: null } };
  S.hundar.push(h);
  // gamla engångsgäster rensas så att sparfilen inte växer
  const engang = S.hundar.filter((x) => !x.stamgast); if(engang.length > 30) S.hundar = S.hundar.filter((x) => x.stamgast || engang.indexOf(x) >= engang.length - 30);
  return h;
}
// s6: de tricks stamgästen kan (vid vänskap 2 och 4), i den ordning de lärs in
export const tricks = (h) => { if(!h?.stamgast) return []; const o = D.TRICKORDNING, i = h.id % o.length, n = D.TRICKVANSKAP.filter((v) => (h.vanskap | 0) >= v).length; return [o[i], o[(i + 1) % o.length]].slice(0, n); };
const TRICK_TID = 1.5;   // så länge tricket visas när ägaren hämtar (sekunder)
export const kladd = (h) => !!(h.klad.halsband || h.klad.rosett || h.klad.troja || h.klad.luva || h.klad.halsduk);
export const hex = (f) => (f && D.FARGER[f] ? D.FARGER[f].hex + (D.FARGER[f].monster ? '/' + D.FARGER[f].monster : '') : null);   // s9: temafärgerna har prickar
export const hundBild = (h, o = {}) => G.hund({ ras: h.ras, v: h.v, halsband: hex(h.klad.halsband), rosett: hex(h.klad.rosett), troja: hex(h.klad.troja), luva: h.klad.luva || 0, halsduk: h.klad.halsduk || 0, anim: 'idle', fi: 0, ...o });
export const portratt = (h, okand = false) => G.hundPortratt({ ras: h.ras, v: h.v, rosett: hex(h.klad.rosett), halsband: hex(h.klad.halsband), luva: h.klad.luva || 0, halsduk: h.klad.halsduk || 0, okand });

// ---------- mynt ----------
export function mynt(n, kalla){ S.mynt += n; if(n > 0 && kalla !== 'kop'){ S.tot.mynt += n; } }
let bristVisad = false;
export function betala(n, varfor){
  if(S.mynt < n){ ljud('nej'); const saknas = Math.ceil(n - S.mynt);
    if(S.guide.klar && !bristVisad){ bristVisad = true; P.h('pengar_racker_inte', { saknas, varfor: varfor || '' }); M.oppna('brist', { saknas, varfor }); }
    else toast(L(['Not enough coins', 'Inte tillräckligt med mynt']), 'mynt');
    return false; }
  S.mynt -= n; ljud('mynt'); return true;
}
const fx = (o) => T.fx.push({ t: 0, ...o });
export function fest(x = C.W / 2, y = C.H / 2){ for(let i = 0; i < 44; i++) T.fx.push({ typ: 'konf', x, y, vx: (Math.random() - 0.5) * 380, vy: -Math.random() * 400 - 80, i, t: 0, liv: 2.4 }); }
// K17: belöningar flyger i en båge till räknaren, som studsar
export function flyg(x, y, typ = 'mynt', vant = 0, n = 1){ for(let i = 0; i < n; i++) T.flyg.push({ x: x + (Math.random() - 0.5) * 20, y: y + (Math.random() - 0.5) * 20, typ, t: -vant - i * 0.07 }); }
function ritaFlyg(dt){
  for(const f of T.flyg){ f.t += dt; if(f.t < 0) continue; const mal = f.typ === 'hjarta' ? T.hudHjarta : T.hudMynt; if(!mal){ f.klar = true; continue; }
    const a = Math.min(1, f.t / 0.65), e = a * a * (3 - 2 * a), cx = (f.x + mal.x) / 2, cy = Math.min(f.y, mal.y) - 90, u = 1 - e;
    const px = u * u * f.x + 2 * u * e * cx + e * e * mal.x, py = u * u * f.y + 2 * u * e * cy + e * e * mal.y;
    if(f.typ === 'hjarta') bild(G.hjartaLiten(), px - 7, py - 7); else bild(G.smaMynt(Math.floor(f.t * 12) % 4), px - 7, py - 7);
    if(a >= 1 && !f.klar){ f.klar = true; if(f.typ === 'hjarta') T.studsH = C.t; else { T.studs = C.t; ljud('mynt'); } } }
  T.flyg = T.flyg.filter((f) => !f.klar);
}

// ---------- dagens uppdrag, gåva och godis ----------
function dagen(){
  const d = dagStr();
  if(S.du?.datum === d) return;
  if(!S.speldagar.includes(d)) S.speldagar = [...S.speldagar.slice(-60), d];
  const n = S.niva;
  S.du = { datum: d, uppdrag: [
    { typ: 'hundar', n: 5 + Math.min(10, n * 2), mynt: 120 + n * 60 },
    { typ: 'bad', n: 2 + Math.floor(n / 2), mynt: 150 + n * 70 },
    { typ: 'hjartan', n: 12 + n * 6, mynt: 200 + n * 90 },
  ].map((u) => ({ ...u, tagen: false })), st: { hundar: 0, bad: 0, hjartan: 0 } };
}
export const uppdragVarde = (u) => S.du.st[u.typ] || 0;
export const uppdragKlart = () => S.du.uppdrag.filter((u) => !u.tagen && uppdragVarde(u) >= u.n).length;
export const gavaKlar = () => S.gava.senast !== dagStr();
export const godisKvar = () => (S.godis.dag === dagStr() ? Math.max(0, D.GODIS.perDag - S.godis.n) : D.GODIS.perDag) + (S.godisExtra | 0);

// ---------- veckoteman (s2 Julveckan, återanvänds av s9) ----------
// Temat följer datumet i lokal tid (D.TEMAN). ?datum=ÅÅÅÅ-MM-DD eller SPEL.datum() låtsas att det är en annan dag.
let testDatum = /^\d{4}-\d{2}-\d{2}$/.test(Q.get('datum') || '') ? Q.get('datum') : null;
export function idag(){ const n = new Date(); if(testDatum){ const [y, m, d] = testDatum.split('-').map(Number); n.setFullYear(y, m - 1, d); } return n; }
const md = (d) => pad(d.getMonth() + 1) + '-' + pad(d.getDate());
// s9: de rullande temaveckorna (D.TEMARULL): vecka i börjar start + i·steg dagar och har temat ordning[i % antal]
const TRULL = D.TEMARULL, midnatt = (n) => new Date(n.getFullYear(), n.getMonth(), n.getDate());
const rullStart = (i) => { const [y, m, d] = TRULL.start.split('-').map(Number); return new Date(y, m - 1, d + i * TRULL.steg); };
const rullDag = (n) => Math.round((midnatt(n) - rullStart(0)) / 864e5);   // dagar sedan första temaveckan
const rullTema = (i) => TRULL.ordning[((i % TRULL.ordning.length) + TRULL.ordning.length) % TRULL.ordning.length];
function temaStart(id, n = idag()){ const t = D.TEMAN[id];
  if(!t.fran){ let i = Math.floor(Math.max(0, rullDag(n)) / TRULL.steg); while(i > 0 && rullTema(i) !== id) i--; if(rullTema(i) !== id) i = TRULL.ordning.indexOf(id); return rullStart(i); }
  const [m, d] = t.fran.split('-').map(Number); let s = new Date(n.getFullYear(), m - 1, d); if(s > n) s = new Date(n.getFullYear() - 1, m - 1, d); return s; }
export function temaNu(){ const n = idag(), d = md(n);
  const fast = D.TEMAORDNING.find((id) => { const t = D.TEMAN[id]; if(!t.fran) return false; return t.fran <= t.till ? d >= t.fran && d <= t.till : d >= t.fran || d <= t.till; });
  if(fast) return fast;   // julveckan går före
  const r = rullDag(n); if(r < 0) return null; const i = Math.floor(r / TRULL.steg); return r - i * TRULL.steg < TRULL.dagar ? rullTema(i) : null; }
export const temaDag = (id) => Math.round((midnatt(idag()) - temaStart(id)) / 864e5);
export const temaDagar = (id) => { if(!D.TEMAN[id].fran) return TRULL.dagar; const s = temaStart(id), [m, d] = D.TEMAN[id].till.split('-').map(Number); let e = new Date(s.getFullYear(), m - 1, d); if(e < s) e = new Date(s.getFullYear() + 1, m - 1, d); return Math.round((e - s) / 864e5) + 1; };
export const temaGavaKlar = () => !!T.tema && S.temaGava[T.tema] !== dagStr(idag().getTime());
export const temaGava = () => { const l = D.TEMAN[T.tema].gavor; return l[Math.min(l.length - 1, Math.max(0, temaDag(T.tema)))]; };
function temaTick(){
  passNu();   // p8: ny säsong (eller slut på den gamla)
  const id = temaNu(); T.tema = id; if(!id) return;
  const t = D.TEMAN[id], st = temaStart(id), nyckel = id + '-' + (t.fran ? st.getFullYear() : dagStr(st.getTime()));   // julen: jul-2026, de rullande: strand-2027-01-07
  for(const [typ, f] of t.klader) S.klader[typ + ':' + f] = true;   // gratis under veckan, och de blir kvar efteråt
  if(S.guide.klar && !S.temaSett[nyckel]){ S.temaSett[nyckel] = true; ko('tema', { id }); P.h('tema_start', { tema: id }); spara(); }
  // ett temauppdrag om dagen bland dagens uppdrag (godis, julkläder på en stamgäst, glada hundar)
  if(!S.du) return; const dag = temaDag(id), u0 = id + dag;
  if(S.du.uppdrag.some((u) => u.tema === u0)) return;
  S.du.uppdrag = S.du.uppdrag.filter((u) => !u.tema);
  let typ = t.uppdrag[dag % t.uppdrag.length]; if(typ === 'temaklad' && !stamgaster().length) typ = 'godis';
  const n = S.niva, u = typ === 'godis' ? { typ, n: 2 } : typ === 'temaklad' ? { typ, n: 1 } : { typ: 'glada', n: 3 + Math.min(6, n) };
  S.du.uppdrag.push({ ...u, mynt: 250 + n * 100, tema: u0, tagen: false });
}
export function hamtaTemaGava(){
  if(!temaGavaKlar()) return null; const gv = temaGava();
  mynt(gv.mynt, 'gava'); if(gv.godis) S.godisExtra = (S.godisExtra | 0) + gv.godis;
  S.temaGava[T.tema] = dagStr(idag().getTime()); P.h('tema_gava', { tema: T.tema, dag: temaDag(T.tema) + 1 }); passTassar(D.PASS.tassar.gava); spara(); return gv;
}
export const raknaUppdrag = (typ, n = 1) => { if(S.du) S.du.st[typ] = (S.du.st[typ] | 0) + n; };

// ---------- p8: säsongspasset (D.PASS) ----------
// Säsong i = 28 dagar från den rullande temaveckan i (strand, valp, regn …), kant i kant från 7 januari 2027. S.pass gäller
// den pågående säsongen: { nyckel, tema, tassar, g: hämtade gratissteg, b: hämtade guldsteg, kopt }. S.passKredit = köp
// som kom när ingen säsong pågick eller när guldraden redan var upplåst (t.ex. ett köp som godkändes senare): det låser
// upp nästa säsong, så att inget köp går förlorat.
// p8: säsongerna räknas bakåt också (28-dagarsblock), så att varje datum ligger i en säsong och passet alltid går att köpa.
// Blocket före 7 jan 2027 (10 dec–6 jan) är regnsäsongen; temaveckorna (temaNu) börjar fortfarande 7 jan 2027.
export function sasong(){ const r = rullDag(idag()); const i = Math.floor(r / TRULL.steg), slut = rullStart(i + 1);
  return { i, tema: rullTema(i), nyckel: rullTema(i) + '-' + dagStr(rullStart(i).getTime()), kvar: Math.max(1, Math.round((slut - midnatt(idag())) / 864e5)) }; }
const passSteg = (ps) => ps ? D.PASS.steg.filter((n) => ps.tassar >= n).length : 0;
function passGe(ps, rad, i){ const b = (rad === 'g' ? D.PASS.gratis : D.PASS.guld)[i];
  if(b.mynt) mynt(b.mynt, 'gava'); if(b.godis) S.godisExtra = (S.godisExtra | 0) + b.godis; if(b.klad) S.klader[b.klad + ':' + ps.tema] = true;
  ps[rad].push(i); return b; }
// säsongen är slut: det som nåtts men inte hämtats hämtas åt spelaren
function passAvsluta(){ const ps = S.pass; if(!ps) return; let n = 0, m = 0;
  for(let i = 0; i < passSteg(ps); i++) for(const rad of ps.kopt ? ['g', 'b'] : ['g']) if(!ps[rad].includes(i)){ m += passGe(ps, rad, i).mynt || 0; n++; }
  S.pass = null; spara();
  if(n){ P.h('pass_slut', { n, steg: passSteg(ps), kopt: ps.kopt ? 1 : 0 }); toast(L(['Season pass: {0} rewards collected for you (+{1} coins).', 'Säsongspasset: {0} belöningar hämtade åt dig (+{1} mynt).'], n, tal(m)), 'pass'); } }
export function passNu(){ const ss = sasong(); if(!ss){ if(S.pass) passAvsluta(); return null; }
  if(S.pass?.nyckel !== ss.nyckel){ passAvsluta(); S.pass = { nyckel: ss.nyckel, tema: ss.tema, tassar: 0, g: [], b: [], kopt: false };
    if((S.passKredit | 0) > 0){ S.passKredit--; S.pass.kopt = true; } spara(); }
  return S.pass; }
export const passNiva = () => passSteg(S.pass);
// p7: Julkorgen säljs hela december till och med 6 januari (julveckans gratisdelar gäller som förut bara 27 dec–6 jan)
export const julkorgTid = () => { const d = md(idag()); return d >= '12-01' || d <= '01-06'; };
export const passKan = (rad, i) => { const ps = S.pass; return !!ps && i < passSteg(ps) && !ps[rad].includes(i) && (rad === 'g' || ps.kopt); };
export const passRedo = () => !!passNu() && S.guide.klar && D.PASS.steg.some((_, i) => passKan('g', i) || passKan('b', i));
export const passKanKopas = () => !!passNu() && !S.pass.kopt && !(S.passKredit | 0);
export function passHamta(rad, i){ const ps = passNu(); if(!ps || !passKan(rad, i)) return null; const b = passGe(ps, rad, i);
  P.h('pass_steg', { rad: rad === 'g' ? 'gratis' : 'guld', steg: i + 1 }); spara(); return b; }
export function passTassar(n){ const ps = passNu(); if(!ps || !S.guide.klar || !(n > 0)) return; const f = passSteg(ps); ps.tassar += n;
  if(passSteg(ps) > f) toast(L(['Season pass: step {0} reached!', 'Säsongspasset: steg {0} nått!'], passSteg(ps)), 'pass'); }
// köpet: guldraden för säsongen som pågår, annars sparas det till nästa säsong
function passKop(){ const ps = passNu();
  if(ps && !ps.kopt){ ps.kopt = true; toast(L(['The gold row is unlocked until the season ends!', 'Guldraden är upplåst säsongen ut!']), 'pass'); }
  else { S.passKredit = (S.passKredit | 0) + 1; toast(L(['Your season pass is saved for the next season.', 'Säsongspasset sparas till nästa säsong.']), 'pass'); } }

// ---------- nivåmålen ----------
export function malVarde(m){
  switch(m.typ){
    case 'hundar': return [S.tot.hundar, m.n];
    case 'hjartan': return [S.hjartan, m.n];
    case 'bygg': return [stationKlar(m.id) ? 1 : 0, 1];
    case 'platser': return [m.id ? platser(m.id) : totalPlatser(), m.n];
    case 'stamgaster': return [stamgaster().length, m.n];
    case 'raser': return [antalRaser(), m.n];
    case 'perfekt': return [S.tot.perfekt, m.n];
    case 'vanskap': return [maxVanskap(), m.n];
    case 'forb': return [forbAntal(), m.n];
  }
  return [0, 1];
}
export function malText(m){
  switch(m.typ){
    case 'hundar': return L(['Care for {0} dogs', 'Ta hand om {0} hundar'], m.n);
    case 'hjartan': return L(['Earn {0} hearts', 'Få {0} hjärtan'], m.n);
    case 'bygg': return L(['Build: {0}', 'Bygg: {0}'], L(D.STATIONER[m.id].namn));
    case 'platser': return m.id ? L(['{0}: {1} places', '{0}: {1} platser'], L(D.STATIONER[m.id].namn), m.n) : L(['{0} places in all', '{0} platser totalt'], m.n);
    case 'stamgaster': return m.n === 1 ? L(['Win your first regular', 'Få din första stamgäst']) : L(['{0} regulars', '{0} stamgäster'], m.n);
    case 'raser': return L(['{0} breeds in the dog book', '{0} raser i hundboken'], m.n);
    case 'perfekt': return m.n === 1 ? L(['A perfect day', 'En perfekt dag']) : L(['{0} perfect days', '{0} perfekta dagar'], m.n);
    case 'vanskap': return L(['A regular at friendship {0}', 'En stamgäst med vänskap {0}'], m.n);
    case 'forb': return L(['Make {0} improvements', 'Gör {0} förbättringar'], m.n);
  }
  return '';
}
export const malKlara = () => D.NIVAER[S.niva].mal.filter((m) => { const [a, b] = malVarde(m); return a >= b; }).length;
export const nivaKlar = () => S.niva < D.NIVAER.length - 1 && malKlara() >= D.NIVAER[S.niva].mal.length;
export const dagisNamn = () => L(D.NIVAER[S.niva].namn);
export function nastaNiva(tvinga = false){   // tvinga: bara testerna och butiksbilderna
  if(S.niva >= D.NIVAER.length - 1 || (!tvinga && !nivaKlar())) return;
  S.niva++;
  P.h('niva_upp', { niva: S.niva + 1 });
  ljud('niva'); fest(); ko('nyNiva', {}, true);
  const ny = D.STATIONORDNING.find((id) => D.STATIONER[id].niva === S.niva && !stationKlar(id));
  if(ny && C.W){ T.avtack = { id: ny, t: C.t }; const r = stationRekt(ny); if(r) visaPa(r.y + r.h / 2); }
  T.glad = 'niva';
  spara(); P.tillServern();
}

// ---------- kön för rutor som öppnas av sig själva (K9) ----------
// En ruta i taget, aldrig under guiden, aldrig mitt under dagen och aldrig ovanpå en annan ruta.
export function ko(typ, o = {}, forst = false){ if(T.ko.some((k) => k.typ === typ && JSON.stringify(k.o) === JSON.stringify(o))) return; if(forst) T.ko.unshift({ typ, o }); else T.ko.push({ typ, o }); }
let autoRutor = 0;
// Högst ett erbjudande per spelpass, alla sorter ihopräknade. T.erb = köpet som har passets plats. erbjTa(k) tar platsen om den
// är ledig och svarar om k får visas. Startpaketet går först medan det gäller. Butiken och bristrutan är svar på spelaren och räknas inte.
export const erbjFritt = (k) => (!T.erb || T.erb === k) && (k === 'valpkorg' || !startpaketAktivt());
export const erbjTa = (k) => { if(!erbjFritt(k)) return false; T.erb = k; return true; };
function koTick(){
  if(T.koVanta && C.t < T.koVanta) return;   // m9: belöningen får synas innan nästa ruta kommer
  // K26: betygsfrågan efter ett glatt ögonblick, men aldrig ovanpå en ruta och aldrig mitt under dagen
  if(T.glad && !C.modal && !T.ko.length && !T.dag && S.guide.klar && !T.avtack){ P.gladtOgonblick(T.glad, S.speldagar.length); T.glad = null; }
  if(T.avtack && C.t - T.avtack.t < 1.4) return;   // K18: avtäckningen får spelas klart innan nivårutan kommer
  if(C.modal || !T.ko.length || T.drag || T.dag?.fas === 'dag' || T.dag?.fas === 'kvall' || (!S.guide.klar && T.ko[0].typ !== 'nyNiva')) return;
  const k = T.ko.shift();
  if(['notis', 'erbjudande'].includes(k.typ)){ if(autoRutor >= 1) return; autoRutor++; }   // högst en egen ruta per start
  M.oppna(k.typ, k.o);
}

// ---------- s1: välkommen tillbaka efter minst 3 dagar borta ----------
// Gåvan (500 mynt och 3 godis) väntar i S.tillbaka tills den hämtas, så att den kommer en gång per frånvaro även om
// appen stängs innan rutan hunnit visas. Kollas vid start och när appen kommer tillbaka från bakgrunden.
export function kollaTillbaka(sedan){
  if(sedan && !S.tillbaka && S.guide.klar){ const dagar = Math.floor((Date.now() - sedan) / 864e5); if(dagar >= 3){ S.tillbaka = { dagar }; P.h('tillbaka', { dagar }); spara(); } }
  if(S.tillbaka && S.guide.klar) ko('tillbaka', {}, true);
}
// ---------- s4: övernattningen betalas nästa morgon ----------
// Rutan «Bella har sovit gott!» kommer när datumet har bytts (idag(), så att ?datum= går att prova), först i kön och
// bara på morgonen (koTick). Pengarna väntar i S.natt tills spelaren trycker Hämta.
function kollaNatt(){ if(S.natt && S.guide.klar && S.natt.datum !== dagStr(idag().getTime()) && C.modal?.typ !== 'natt' && !T.ko.some((k) => k.typ === 'natt')) ko('natt', {}, true); }
export function hamtaNatt(){ const n = S.natt; if(!n) return 0; const sum = n.lista.reduce((a, x) => a + x.mynt, 0); mynt(sum); S.natt = null; morgonCache = null;
  P.h('natt_betald', { n: n.lista.length, mynt: sum }); spara(); return sum; }
// ---------- s7: hundutställningen på lördagar ----------
// Varje lördag (idag(), så att ?datum= går att prova) kan spelaren anmäla en stamgäst. Resultatet räknas när hunden
// anmäls och sparas i S.utst, så att det inte går att försöka igen; rivalerna slumpas ur datumet (samma för alla den dagen).
// Belöningen väntar i S.utst tills spelaren trycker Hämta, också om appen stängs mitt i bedömningen.
export const idagStr = () => dagStr(idag().getTime());
export const utstIdag = () => S.guide.klar && stamgaster().length > 0 && idag().getDay() === D.UTST.veckodag;
export const utstGjord = () => S.utst?.datum === idagStr();
export function utstPoang(h){
  const k = h.klad, plagg = ['halsband', 'rosett', 'troja', 'luva', 'halsduk'].filter((t) => k[t]).length, f = ['halsband', 'rosett', 'troja'].map((t) => k[t]).filter(Boolean);
  const d = D.UTST.palsDagar, farsk = (dag) => dag != null && S.dag - dag <= d;
  return [Math.min(10, plagg * 3 + (f.length > new Set(f).size ? 1 : 0)), Math.min(10, (h.vanskap | 0) * 2), 4 + (farsk(h.badDag) ? 3 : 0) + (farsk(h.fonDag) ? 3 : 0)];
}
export function utstAnmal(id){
  const h = hund(id); if(!h?.stamgast || !utstIdag() || utstGjord()) return null;
  const U = D.UTST, r = window.ARK.rng(+idagStr().replace(/-/g, '') * 31 + S.niva), tagna = new Set(S.hundar.map((x) => x.namn));
  const namn = blanda(D.HUNDNAMN.filter((n) => !tagna.has(n))), fri = namn.length >= 3 ? namn : D.HUNDNAMN.slice(20);
  const f = () => (r() < 0.6 ? D.FARGORDNING[Math.floor(r() * D.FARGORDNING.length)] : null);
  const rivaler = [3, 0, -3].map((extra, i) => { const tot = Math.max(6, Math.min(29, Math.round(U.bas + U.perNiva * S.niva + (r() - 0.5) * U.spridning + extra)));
    const a = Math.min(10, Math.round(tot / 3 + (r() - 0.5) * 3)), b = Math.min(10, Math.max(0, Math.round((tot - a) / 2))), c = Math.min(10, Math.max(0, tot - a - b));
    return { namn: fri[i % fri.length], ras: D.RASORDNING[Math.floor(r() * D.RASORDNING.length)], v: r() < 0.5 ? 0 : 1, rosett: f(), halsband: f(), poang: [a, b, c] }; });
  const p = utstPoang(h), sum = (x) => x.reduce((a, b) => a + b, 0), plats = 1 + rivaler.filter((x) => sum(x.poang) > sum(p)).length, pr = U.pris[plats - 1];
  S.utst = { datum: idagStr(), id: h.id, namn: h.namn, poang: p, rivaler, plats, mynt: pr.mynt + pr.niva * S.niva, hamtad: false };
  P.h('utstallning', { plats, poang: sum(p) }); spara(); return S.utst;
}
export function utstHamta(){ const u = S.utst; if(!u || u.hamtad) return null; u.hamtad = true; mynt(u.mynt, 'gava');
  if(u.plats <= 3){ S.klader['rosett:utst'] = true; const h = hund(u.id); if(h) h.utstBast = Math.min(h.utstBast || 9, u.plats); }
  P.h('utstallning_hamtad', { plats: u.plats, mynt: u.mynt }); spara(); return u; }
// lördagsrutan en gång per lördag, och en belöning som inte hämtades kommer tillbaka i kön (också dagen efter)
function kollaUtst(){
  if(utstIdag() && !utstGjord() && S.utstSett !== idagStr()){ S.utstSett = idagStr(); ko('utstInfo'); spara(); }
  if(S.utst && !S.utst.hamtad && S.guide.klar && !/^utst/.test(C.modal?.typ || '') && !T.ko.some((k) => k.typ === 'utstBedom')) ko('utstBedom', { direkt: S.utst.datum !== idagStr() });
}
// ---------- s10: kvällspromenaden längs stranden ----------
// En gång om dagen (idag()), när dagiset har stängt minst en gång samma datum (S.dagKlar). Tre hundar följer med:
// stamgästerna med mest vänskap först, sedan de senaste gästerna. Mynten läggs till när spelaren trycker Hämta.
export const promenadRedo = () => S.guide.klar && S.hundar.length >= D.PROMENAD.hundar && S.dagKlar === idagStr() && S.promenad?.datum !== idagStr() && !T.dag;
export const promenadHundar = () => [...S.hundar].sort((a, b) => (b.stamgast ? 1 : 0) - (a.stamgast ? 1 : 0) || (b.vanskap | 0) - (a.vanskap | 0) || b.id - a.id).slice(0, D.PROMENAD.hundar);
export function promenadKlar(m, n){ if(S.promenad?.datum === idagStr()) return false; mynt(m, 'gava'); S.promenad = { datum: idagStr(), mynt: m, saker: n };
  P.h('promenad', { mynt: m, saker: n }); spara(); return true; }
// ---------- s11: inredningen av lobbyn ----------
// S.inred: valet i varje sort (tapet, golv, matta, lampa) och det som är köpt (agt). Det första valet i varje sort är gratis.
export const inred = () => S.inred || (S.inred = { tapet: 'standard', golv: 'standard', matta: 'standard', lampa: 'ingen', agt: {} });
export const inredOppen = () => S.guide.klar && S.niva >= D.INREDNING.niva;
export const inredAger = (kat, id) => { const v = D.INREDNING.kat[kat]?.val.find((q) => q.id === id); return !!v && (v.kop ? !!S.kop[v.kop] : !v.pris || !!inred().agt[kat + ':' + id]); };   // p7: julgranen ägs med Julkorgen
export function inredVal(kat, id){
  const v = D.INREDNING.kat[kat]?.val.find((q) => q.id === id); if(!v || !(inredOppen() || (kat === 'gran' && S.kop.julkorg))) return null; const r = inred();
  if(v.kop && !S.kop[v.kop]) return null;
  if(inredAger(kat, id)){ r[kat] = id; spara(); return 'valt'; }
  if(!betala(v.pris, 'inred_' + kat)) return null;
  r.agt[kat + ':' + id] = true; r[kat] = id; P.h('inredning', { kat, id, pris: v.pris }); spara(); return 'kopt';
}
// ---------- s12: godis och hälsningar till kompisar, utan server ----------
// En godiskod om dagen (js/halsning.js) som delas med telefonens delningsruta. Kompisen skriver in den och får en
// godisbit och ett kort med avsändarens bästa stamgäst. Avsändaren är kompiskoden från servern om den finns, annars ett
// tal ur installationens id. Samma kod (avsändare och dag) går bara att ta emot en gång.
export const godisKanSkicka = () => S.guide.klar && S.hundar.length > 0 && S.godisSkickad?.datum !== idagStr();
export const bastaStamgast = () => [...S.hundar].sort((a, b) => (b.stamgast ? 1 : 0) - (a.stamgast ? 1 : 0) || (b.vanskap | 0) - (a.vanskap | 0) || (b.besok | 0) - (a.besok | 0))[0] || null;
function minAvs(){ const k = P.vanner.kod(); if(k) return { kod: 1, avs: +k }; let h = 0; for(const c of P.vanner.id()) h = (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0; return { kod: 0, avs: h & 0xfffff }; }
export function godisKod(halsning){
  if(!godisKanSkicka()) return S.godisSkickad?.kod || null; const h = bastaStamgast(); if(!h) return null;
  const F = Object.keys(D.FARGER), fi = (f) => (f && F.indexOf(f) >= 0 && F.indexOf(f) < 15 ? F.indexOf(f) + 1 : 0), ni = D.HUNDNAMN.indexOf(h.namn), ri = Object.keys(D.RASER).indexOf(h.ras);
  const kod = H.koda({ dag: H.dagnr(idagStr()), ...minAvs(), niva: S.niva, namn: ni >= 0 ? ni : 127, ras: Math.max(0, ri), v: h.v | 0, vanskap: h.vanskap | 0,
    rosett: fi(h.klad.rosett), halsband: fi(h.klad.halsband), troja: fi(h.klad.troja), luva: h.klad.luva ? 1 : 0, halsduk: h.klad.halsduk ? 1 : 0, halsning: halsning | 0 });
  S.godisSkickad = { datum: idagStr(), kod, id: h.id }; P.h('godis_skickad', { halsning: halsning | 0 }); spara(); return kod;
}
export function godisTaEmot(text){
  const o = H.avkoda(text); if(!o) return { fel: 'kod' };
  const jag = minAvs(), sedan = ((H.dagnr(idagStr()) - o.dag) % 4096 + 4096) % 4096, idag = idagStr();
  if(o.kod === jag.kod && o.avs === jag.avs) return { fel: 'egen' };
  if(sedan > D.GODISKOD.dagar && sedan < 4095) return { fel: 'gammal' };   // 4095 = i morgon hos kompisen (tidszonen)
  const l = S.halsningar || (S.halsningar = []), nyck = `${o.kod}:${o.avs}:${o.dag}`;
  if(l.some((q) => q.nyck === nyck)) return { fel: 'anvand' };
  if(l.filter((q) => q.mottagen === idag).length >= D.GODISKOD.perDag) return { fel: 'max' };
  const kort = { ...o, nyck, mottagen: idag }; S.halsningar = [kort, ...l].slice(0, D.GODISKOD.spara); S.godisExtra = (S.godisExtra | 0) + 1;
  P.h('godis_mottagen', { halsning: o.halsning, niva: o.niva }); spara(); return { kort };
}
export function hamtaTillbaka(){ const t = S.tillbaka; if(!t) return false; mynt(500, 'gava'); S.godisExtra = (S.godisExtra | 0) + 3; S.tillbaka = null; P.h('tillbaka_gava', { dagar: t.dagar }); spara(); return true; }

// ---------- K14: engångstips med pil ----------
export function tips(id, txt, knId){ if(S.tips[id] || !S.guide.klar) return; S.tips[id] = true; T.tipsNu = { txt, knId, t: C.t }; spara(); }
function ritaTips(){
  const tp = T.tipsNu; if(!tp || C.modal) return;
  const k = tp.knId ? C.KN.filter((q) => (tp.knId instanceof RegExp ? tp.knId.test(q.id) : q.id === tp.knId)).pop() : null; if(tp.knId && !k) return;   // bara där knappen den pekar på finns
  if(tp.sedd == null) tp.sedd = C.t; const t0 = tp.sedd; if(C.t - t0 > 7){ T.tipsNu = null; return; }
  const w = Math.min(C.W - 32, 300), rad = radbryt(tp.txt, w - 24, 14), h = rad.length * 18 + 22;
  let y = k ? k.y - h - 22 : C.H / 2, x = k ? Math.max(16, Math.min(C.W - w - 16, k.x + k.w / 2 - w / 2)) : (C.W - w) / 2;
  if(k && y < C.st + 10) y = k.y + k.h + 18;
  const a = Math.min(1, (C.t - t0) / 0.2, (7 - (C.t - t0)) / 0.4); g.globalAlpha = Math.max(0, a);
  panel(jamn(x), jamn(y), jamn(w), jamn(h), 'papper'); stycke(tp.txt, x + 12, y + 24, w - 24, { storlek: 14, rad: 18 }); C.tipsRekt = { y: jamn(y), h: jamn(h) };
  if(k) bild(G.hand(Math.floor(C.t * 3) % 2), k.x + k.w / 2 - 16, (y < k.y ? k.y - 30 : k.y + k.h) + Math.round(Math.sin(C.t * 6) * 2) * 2);
  g.globalAlpha = 1;
}

// =====================================================================================================================
// DAGISET: lobbyn överst och stationerna i två kolumner
// =====================================================================================================================
const cam = { y: 0 };
const dagFas = () => T.dag?.fas || 'morgon';
export const topY = () => C.st + (dagFas() === 'morgon' ? 190 : 124);
const botY = () => C.H - C.sb - 96;
const LOBBY_H = 128, RAD_H = 106, ST_Y0 = 134;
const ox = () => jamn((C.W - 390) / 2);
function stationPos(i){ return { x: ox() + 4 + (i % 2) * 196, y: ST_Y0 + Math.floor(i / 2) * RAD_H, w: 184, h: 104 }; }
export function stationRekt(id){ const i = D.STATIONORDNING.indexOf(id); if(i < 0) return null; const p = stationPos(i); return { ...p, y: wy(p.y) }; }
const hojd = () => ST_Y0 + Math.ceil(D.STATIONORDNING.length / 2) * RAD_H + 4;
function klampa(){ const vh = botY() - topY(); cam.y = Math.max(0, Math.min(Math.max(0, hojd() - vh), cam.y)); }
const wy = (y) => jamn(y - cam.y + topY());   // världens y → skärmens y
// a5: kameran glider dit på 0,4 s (in och ut mjukt) i stället för att hoppa. Ett drag med fingret tar över direkt.
export function visaPa(y){ const vh = botY() - topY(), fran = cam.y; cam.y = y - topY() + cam.y - vh / 2; klampa(); const till = cam.y; cam.y = fran;
  T.kam = Math.abs(till - fran) > 2 ? { fran, till, t0: C.t } : null; }
function kamTick(){ const k = T.kam; if(!k) return; const a = Math.min(1, (C.t - k.t0) / 0.4), e = a < 0.5 ? 2 * a * a : 1 - (2 - 2 * a) ** 2 / 2;
  cam.y = k.fran + (k.till - k.fran) * e; if(a >= 1) T.kam = null; }
// lobbyns platser (fotpunkter i världen): högst fem hundar som behöver något, i en rad 58 punkter isär, så att
// tryckytorna (56 breda) aldrig ligger över varandra. Resten väntar ute («+3 väntar» vid dörren). En hund som är klar
// vilar vid väggen bakom raden (två rader om fem), utan tryckyta.
const LOBBY_N = 5, LOBBY_PLATS = [...Array(LOBBY_N)].map((_, i) => ({ x: 74 + i * 58, y: 110 }));
const VILA_PLATS = (i) => ({ x: 70 + (i % 5) * 44 + (Math.floor(i / 5) % 2 ? 22 : 0), y: Math.floor(i / 5) % 2 ? 94 : 80 });
const DORR = { x: 38, y: 76 };
const lobbyX = (x) => ox() + 8 + x;

function ritaDagis(dt){
  kamTick(); klampa();
  const t0 = topY(), t1 = botY();
  g.save(); g.beginPath(); g.rect(0, t0 - 6, C.W, t1 - t0 + 12); g.clip();
  // golvet
  const ty0 = Math.floor((cam.y - 8) / 32), ty1 = Math.ceil((cam.y + t1 - t0 + 8) / 32), tx1 = Math.ceil(C.W / 32) + 1;
  const ri = inred();   // s11: tapeten, golvet, mattan och lamporna spelaren har valt
  for(let ty = ty0; ty <= ty1; ty++) for(let tx = -1; tx <= tx1; tx++) bild(G.golv(tx, ty, ri.golv), (ox() % 32) + tx * 32, wy(ty * 32));
  // lobbyn och dörren
  const ly = wy(0);
  const tm = T.tema ? D.TEMAN[T.tema] : null, dl = dagFas() === 'kvall' || dagFas() === 'klar' ? 'kvall' : dagFas() === 'dag' ? 'oppen' : 'stangd';
  // p7: Julkorgens gran (guldglitter och fler klappar) står kvar efter julveckan tills spelaren tar bort den (Bygg → Inredning)
  const lyxGran = !!S.kop.julkorg && ri.gran === 'jul', gran = !!tm?.gran || lyxGran;
  bild(G.lobby(187, gran, ri.tapet, ri.golv, ri.matta), lobbyX(0), ly);
  if(ri.lampa && ri.lampa !== 'ingen') bild(G.lampor(187, ri.lampa, Math.floor(C.t * 1.5)), lobbyX(0), ly);
  // a10: på morgonen slås dörren upp i två bilder, och på kvällen tonas kvällshimlen in med ljuset (kvallAndel)
  const du = T.dorrT != null ? C.t - T.dorrT : 9, dd = dl === 'oppen' && du < 0.2 ? (du < 0.1 ? 'glipa' : 'halv') : dl, ka0 = kvallAndel();
  if(dd === 'kvall' && ka0 < 1){ bild(G.dorr('oppen', (tm?.sno || (tm?.regn ? 'regn' : false))), lobbyX(8), ly + 8); g.globalAlpha = ka0; bild(G.dorr('kvall', (tm?.sno || (tm?.regn ? 'regn' : false))), lobbyX(8), ly + 8); g.globalAlpha = 1; }
  else bild(G.dorr(dd, (tm?.sno || (tm?.regn ? 'regn' : false))), lobbyX(8), ly + 8);
  // s2: snön faller utanför den öppna dörren (en bildpunkt per flinga, inom dörröppningen)
  if(tm?.sno && (dd === 'oppen' || dd === 'kvall')){ g.fillStyle = '#fff8ec'; for(let i = 0; i < 12; i++){ const sp = 14 + (i % 4) * 5, yy = (C.t * sp + i * 23) % 40, xx = (i * 13 + Math.round(Math.sin(C.t * 1.3 + i) * 3)) % 36;
    g.fillRect(jamn(lobbyX(8) + 6 + xx), jamn(ly + 8 + yy), 2, 2); } }
  // s9: regnveckan – regnstrimmor som faller snett utanför den öppna dörren
  if(tm?.regn && (dd === 'oppen' || dd === 'kvall')){ for(let i = 0; i < 10; i++){ const sp = 70 + (i % 3) * 16, yy = (C.t * sp + i * 29) % 34, xx = (i * 11 + Math.floor(yy / 8) * 2) % 36;
    g.fillStyle = i & 1 ? '#eef6fc' : '#cfe0f0'; g.fillRect(jamn(lobbyX(8) + 6 + xx), jamn(ly + 8 + yy), 2, 6); } }
  // u1: hundar som inte får plats i raden väntar ute, och dörren säger hur många
  const ute = vantarUte();
  if(ute){ const a = '+' + ute, b = L(['waiting', 'väntar']), w = jamn(Math.max(bredd(a, 16), bredd(b, 11)) + 14), x = jamn(lobbyX(30) - w / 2);
    panel(x, ly + 22, w, 40, 'mork'); text(a, lobbyX(30), ly + 41, { just: 'center', storlek: 16, farg: FARG.guld }); text(b, lobbyX(30), ly + 55, { just: 'center', storlek: 11, farg: FARG.ljus }); }
  // stationerna
  D.STATIONORDNING.forEach((id, i) => ritaStation(id, stationPos(i)));
  // hundarna i lobbyn och på väg (sorterade på y), ägarna och skötaren
  const fig = [];
  T.ovanpa = [];
  if(T.dag) for(const gs of T.dag.gaster) if(gs.inne && !gs.ute && !gs.paStation && T.drag?.gid !== gs.id){
    if(!S.guide.klar && gs.hopp > 0) T.ovanpa.push(gs);   // m2: i guiden hoppar hunden ovanpå guidens mörka lager
    else fig.push({ y: gs.y, rita: () => ritaGast(gs, dt) }); }
  for(const a of T.agare) fig.push({ y: a.y, rita: () => ritaAgare(a) });
  // s2: julgranen står vid väggen där tavlorna hängde. Ett tryck på morgonen öppnar dagens julklapp.
  if(gran){ fig.push({ y: 86, rita: () => { const c = G.julgran(Math.floor(C.t * 2.5), lyxGran), gx = lobbyX(100), gy = wy(86); bildFot(c, gx, gy);
    if(tm?.gran && temaGavaKlar() && dagFas() === 'morgon' && S.guide.klar){ bild(G.prick(), gx + 18, gy - 80); kn('julgran', gx - 26, gy - 84, 52, 84, () => { ljud('oppna'); M.oppna('julklapp'); }); } } }); }
  if(harSkotare()) fig.push({ y: skotareNu().y, rita: () => ritaSkotare() });
  fig.sort((a, b) => a.y - b.y).forEach((f) => f.rita());
  if(dagFas() === 'morgon') ritaMorgonSkylt();
  // effekter i världen
  for(const f of T.fx){ if(f.skarm || f.typ === 'konf') continue; const a = 1 - f.t / (f.liv || 1.4), yy = wy(f.y) - f.t * 36; g.globalAlpha = Math.max(0, Math.min(1, a * 2));
    if(f.typ === 'mynt'){ bild(G.smaMynt(Math.floor(f.t * 10) % 4), f.x - 22, yy - 12); text('+' + tal(f.v), f.x - 4, yy, { storlek: 16, farg: FARG.guld, skugga: FARG.mork }); }
    if(f.typ === 'puff'){ const c = G.puff(Math.min(3, Math.floor(f.t * 6))); bild(c, f.x - c.width, wy(f.y) - c.height * 2); }
    if(f.typ === 'hjartaUpp'){ bild(G.hjartaLiten(), f.x - 7, wy(f.y) - f.t * 50); }
    if(f.typ === 'trick') text(f.txt, f.x, wy(f.y) - Math.min(f.t, 0.3) * 30, { just: 'center', storlek: 14, farg: FARG.guld, skugga: FARG.mork });   // s6: tricket står över hunden
    if(f.typ === 'stam'){ const hy = wy(f.y) - 92 - Math.min(1, f.t / 0.3) * 14, pop = f.t < 0.12 ? 0 : 1;   // a11: hjärtmärket över den nya stamgästen
      if(pop){ ikon('hjarta', f.x - 16, hy); for(let i = 0; i < 4; i++){ const v = f.t * 4 + i * Math.PI / 2; bild(G.mini('stjarna'), f.x - 9 + Math.round(Math.cos(v) * 15) * 2, hy + 7 + Math.round(Math.sin(v) * 11) * 2); } } else bild(G.mini('hjarta'), f.x - 9, hy + 8); }
    g.globalAlpha = 1; }
  // kvällsljus
  const ka = kvallAndel(); if(ka > 0){ g.fillStyle = `rgba(240,150,80,${(0.14 * ka).toFixed(3)})`; g.fillRect(0, t0, C.W, t1 - t0); }
  g.restore();
}
// m2/a1: det som är belöning eller det spelaren håller i ritas efter guidens nedtoning: den dragna hunden, hundar som
// hoppar av glädje i guiden, konfettin, glittret och hjärtan och mynt som flyger till räknarna
function ritaOvanpa(dt){
  if(T.ovanpa?.length){ const t0 = topY(), t1 = botY(); g.save(); g.beginPath(); g.rect(0, t0 - 6, C.W, t1 - t0 + 12); g.clip(); for(const gs of T.ovanpa) ritaGast(gs, dt); g.restore(); }
  // a9: hunden man drar lyfts en bit ovanför fingret (annars täcker fingret den på telefonen), med skuggan på golvet under
  if(T.drag){ const gs = gast(T.drag.gid); if(gs){ const b = [14, 18, 22][D.RASER[gs.hund.ras]?.storlek ?? 1], x = T.drag.x, y = T.drag.y, gung = Math.round(Math.sin(C.t * 9)) * 2;
    bild(G.hundSkugga(b), x - b, y - 2); bildFot(hundBild(gs.hund, { anim: 'walk', fi: Math.floor(C.t * 8) % 4, smutsig: gs.behov[0] === 'bad', luft: true }), x, y - DRAG_LYFT + gung); } }
  for(const f of T.fx){ if(f.typ === 'konf'){ f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 600 * dt; bild(G.konfetti(f.i), f.x, f.y); }
    if(f.typ === 'glitter'){ bild(G.mini('stjarna'), f.x - 9, f.y - 9 - f.t * 20); }
    if(f.typ === 'mynt' && f.skarm){ g.globalAlpha = Math.max(0, 1 - f.t / 1.4); text('+' + tal(f.v), f.x, f.y - f.t * 40, { just: 'center', storlek: 18, farg: FARG.guld, skugga: FARG.mork }); g.globalAlpha = 1; } }
  ritaFlyg(dt);
}
function ritaMorgonSkylt(){
  // morgonen: en lapp i lobbyn med vilka som kommer i dag
  const y = wy(10), w = 214, x = jamn(lobbyX(187 * 2 - 30) - w);
  const kommer = morgonGaster();
  panel(x, y, w, 54, 'papper');
  text(L(['Day {0} · {1}', 'Dag {0} · {1}'], S.dag, L(D.VECKODAG[new Date().getDay()])), x + 12, y + 22, { storlek: 14, max: w - 20 });
  text(kommer.stam.length ? L(['{0} and {1} more today', '{0} och {1} till i dag'], kommer.stam.slice(0, 2).map((h) => h.namn).join(', '), kommer.n - Math.min(2, kommer.stam.length)) : L(['{0} dogs are coming today', '{0} hundar kommer i dag'], kommer.n), x + 12, y + 42, { storlek: 12, farg: FARG.gra, max: w - 20 });
}
function ritaStation(id, p){
  const y = wy(p.y), x = p.x, d = D.STATIONER[id], nu = Date.now();
  if(y > C.H || y + p.h < topY() - 10) return;
  const byggd = stationKlar(id), b = S.bygger[id];
  const vald = T.val != null ? gast(T.val) : T.drag ? gast(T.drag.gid) : null, passar = vald && vald.behov[0] && D.BEHOV[vald.behov[0]].station === id;
  if(byggd){
    const n = platser(id), fi = Math.floor(C.t * 5) % 4;
    bild(G.station(id, n, fi), x, y);
    const pl = G.platser(id, n), hundar = T.dag ? T.dag.gaster.filter((q) => q.paStation === id) : [];
    // s3: leksaken ligger på sin plats tills en hund leker med den
    if(id === 'rast') pl.forEach(([px, py], i) => { if(hundar.some((q) => q.plats === i && !q.malW)) return; const c = G.leksak(rastLeksak(i), 0), lx = Math.min(px + 8, 89 - c.width); bild(G.hundSkugga(c.width - 2), x + (lx + 1) * 2, y + (py - 2) * 2); bild(c, x + lx * 2, y + (py - c.height + 1) * 2); });
    for(const q of hundar){ const [px, py] = pl[q.plats] || pl[0]; ritaPaStation(q, id, x + px * 2, y + py * 2, x, y); }
    // s4: på morgonen sover övernattningsgästerna kvar i sina korgar tills ägaren har betalat
    if(id === 'sov' && S.natt && !T.dag) S.natt.lista.forEach((nh, i) => { const h = hund(nh.id), [px, py] = pl[i % pl.length]; if(h) bildFot(hundBild(h, { anim: 'sova', fi: Math.floor(C.t * 1.5 + i) % 2 }), x + px * 2, y + py * 2); });
    bild(G.stationFram(id, n, fi), x, y);
    if(id === 'sov' && S.natt && !T.dag) S.natt.lista.forEach((nh, i) => { const [px, py] = pl[i % pl.length], f = Math.floor(C.t * 6 + i) % 4; bild(G.zzz(f), x + px * 2 + 10, y + py * 2 - 50 - f * 2); });
    // stationens yta först, hundarnas «hjälp till»-ytor efter, så att de ligger överst (u2, a4)
    kn('st_' + id, x, y, p.w, p.h, () => tryckStation(id));
    for(const q of hundar){ const [px, py] = pl[q.plats] || pl[0]; ritaStationOvan(q, id, x + px * 2, y + py * 2); }
    if(b && b.klar > nu) ritaBygger(x, y, b);
    etikettSt(L(d.namn), x + 8, y + 18, passar && ledig(id) >= 0);
    const fs = forbStjarnor(id); if(fs){ const c = G.forbSkylt(fs); bild(c, x + p.w - 4 - c.width * 2, y + 4); }   // en stjärna för vart femte förbättringssteg
    if(T.felSt?.id === id && C.t - T.felSt.t < 0.4 && Math.floor((C.t - T.felSt.t) * 10) % 2 === 0){ g.fillStyle = 'rgba(232,96,76,0.35)'; g.fillRect(x, y, p.w, p.h); }
    if(passar){ g.strokeStyle = Math.sin(C.t * 8) > 0 ? '#f6d050' : '#a8d65a'; g.lineWidth = 4; g.strokeRect(x + 2, y + 2, p.w - 4, p.h - 4); }
  } else if(b && b.klar > nu){ bild(G.stationTom(id), x, y); ritaBygger(x, y, b); etikettSt(L(d.namn), x + 8, y + 18);
    kn('st_' + id, x, y, p.w, p.h, () => { ljud('klick'); toast(L(['{0} is being built.', '{0} byggs.'], L(d.namn)), 'bygg'); });
  } else if(T.avtack?.id === id && C.t - T.avtack.t < 1.4){   // K18: låset faller och stationen avtäcks
    const a = C.t - T.avtack.t; bild(G.stationTom(id), x, y); if(a < 0.5){ g.globalAlpha = 1 - a / 0.5; bild(G.stationLast(id), x, y); g.globalAlpha = 1; }
    ikon('las', x + p.w / 2 - 16, y + p.h / 2 - 16 + Math.round(a * a * 180), 2);
    if(!T.avtack.lj){ T.avtack.lj = true; ljud('pling'); } if(a > 0.5 && !T.avtack.p){ T.avtack.p = true; fx({ typ: 'puff', x: x + p.w / 2, y: p.y + p.h - 8 }); }
  } else if(stationOppen(id)){ bild(G.stationTom(id), x, y); etikettSt(L(d.namn), x + 8, y + 18);
    const pt = tal(d.pris[0]); const pw = bredd(pt, 13) + 40; panel(jamn(x + p.w / 2 - pw / 2), y + p.h - 34, jamn(pw), 26, 'mork'); ikon('mynt', x + p.w / 2 - pw / 2 + 2, y + p.h - 37); text(pt, x + p.w / 2 - pw / 2 + 34, y + p.h - 16, { storlek: 13, farg: FARG.ljus });
    kn('st_' + id, x, y, p.w, p.h, () => { ljud('oppna'); M.oppna('bygg', { id }); });
  } else { bild(G.stationLast(id), x, y); etikettSt(L(['{0} · level {1}', '{0} · nivå {1}'], L(d.namn), d.niva + 1), x + 8, y + 18, false, true);
    kn('st_' + id, x, y, p.w, p.h, () => { ljud('nej'); M.oppna('lastStation', { id }); });
  }
}
function etikettSt(s, x, y, glow = false, gra = false){ const w = Math.min(168, bredd(s, 12) + 14); bild(G.etikett(jamn(w) / 2, glow ? 'passar' : gra ? 'last' : ''), jamn(x - 4), jamn(y - 14)); text(s, x + 3, y, { storlek: 12, farg: gra ? '#d8c8ac' : FARG.ljus, max: 160 }); }
function ritaBygger(x, y, b){ bild(G.byggplats(92, 52, Math.floor(C.t * 4) % 4), x, y); const kv = tid((b.klar - Date.now()) / 1000), w = bredd(kv, 13) + 44;
  panel(jamn(x + 92 - w / 2), y + 60, jamn(w), 28, 'mork'); ikon('klocka', x + 92 - w / 2 + 4, y + 58); text(kv, x + 92 - w / 2 + 38, y + 79, { storlek: 13, farg: FARG.ljus }); }

// ---------- en gäst ----------
const DRAG_LYFT = 34;   // a9: så högt över fingret hunden man drar ritas (punkter)
const HOPP = 0.6;   // a3: så länge hunden hoppar av glädje efter ett rum (sekunder)
const BADLYFT = [20, 12, 4];   // punkter (jämnt antal) som hunden lyfts i karet: liten, mellan, stor
const ANIM_ST = { mat: 'ata', rast: 'leka', bad: 'sitt', sov: 'sova', fon: 'sitt', agility: 'springa', pool: 'simma', vet: 'sitt' };
function ritaGast(gs, dt){
  const sx = gs.x, sy = wy(gs.y);
  const gar = gs.mal && Math.hypot(gs.mal.x - gs.x, gs.mal.y - gs.y) > 2, vilar = gs.vila >= 0 && !gs.behov.length;
  if(gs.natt && gs.hamtas && !gar){ ritaSovNatt(gs.hund, sx, sy, gs.id); return; }   // s4: sover i sin korg över natten
  let anim = gs.hopp > 0 ? 'glad' : gar ? 'walk' : gs.glad > 0 ? 'glad' : gs.skaka > 0 ? 'skaka' : gs.behov.length ? 'sitt' : vilar && T.dag?.fas === 'dag' ? 'sova' : 'idle';
  let fi = Math.floor(C.t * (gs.hopp > 0 ? 12 : anim === 'walk' || anim === 'glad' || anim === 'skaka' ? 8 : 3) + gs.id) % (anim === 'sitt' ? 2 : 4);
  // s6: tricket för ägaren – sitt, ge tass (tassen upp och ner) eller rulla runt (mage, rygg, sprattel, rygg, mage)
  const tt = gs.trick ? C.t - gs.trickT : 9; if(tt < TRICK_TID && !gar && !(gs.hopp > 0)){ anim = gs.trick; fi = gs.trick === 'rulla' ? [0, 1, 2, 1, 3][Math.min(4, Math.floor(tt / TRICK_TID * 5))] : Math.floor(tt * 3) % 2; }
  if(T.val === gs.id) bild(G.ring(30), sx - 30, sy - 6);
  // a3: efter ett rum hoppar hunden två gånger på stället och viftar fort, med ett hjärta ovanför, innan den går tillbaka
  if(gs.hopp > 0){ const u = 1 - gs.hopp / HOPP, upp = Math.round(Math.abs(Math.sin(u * Math.PI * 2)) * 5) * 2, b = [14, 18, 22][D.RASER[gs.hund.ras]?.storlek ?? 1];
    bild(G.hundSkugga(b), sx - b, sy - 4); bildFot(hundBild(gs.hund, { anim, fi, luft: true }), sx, sy - upp, gs.dir < 0);
    bild(G.bubbla('hjarta'), sx + 4, sy - 70 - upp); return; }
  bildFot(hundBild(gs.hund, { anim, fi, smutsig: gs.behov.includes('bad'), vat: gs.skaka > 0 }), sx, sy, gs.dir < 0);
  if(gs.skaka > 0){ const c = G.droppar(Math.floor(C.t * 10) % 4); bild(c, sx - c.width, sy - 46); }
  // behovet i en bubbla, och humöret som en liten stapel
  if(!gar && gs.behov.length && !gs.ute){ const arg = gs.humor < 40, sk = arg ? Math.round(Math.sin(C.t * 30) * 1) * 2 : 0, bx = sx + 4 + sk, by = sy - 70 + Math.round(Math.sin(C.t * 4 + gs.id) * 1) * 2;
    bild(G.bubbla(gs.behov[0] === 'lek' ? 'lek_' + gs.hund.leksak : gs.behov[0], arg), bx, by);   // s3: den som vill leka visar sin favoritleksak
    if(gs.behov.length > 1) bild(G.bubblaFler(gs.behov.length - 1), bx + 24, by - 6); }   // m13: «+1» = vill en sak till efter det här
  else if(!gar && !gs.behov.length && Math.sin(C.t * 0.8 + gs.id * 2) > 0.9) bild(G.bubbla('hjarta'), sx + 4, sy - 70);
  if(vilar) return;   // vilar vid väggen: inget namn, ingen stapel och ingen tryckyta
  if(gs.inne && !gs.ute && T.dag?.fas === 'dag' && gs.behov.length) matare(sx - 22, sy + 2, 44, 6, gs.humor / 100, gs.humor > 60 ? 'gron' : gs.humor > 35 ? 'gul' : 'rod');
  text(gs.hund.namn, sx, sy + 20, { just: 'center', storlek: 11, farg: FARG.ljus, skugga: FARG.mork, max: 54 });
  // 56 breda ytor 58 punkter isär: grannarnas ytor nuddar aldrig varandra (u1)
  if(T.dag?.fas === 'dag' && !gar && gs.behov.length) kn('hund_' + gs.hund.namn, sx - 28, sy - 56, 56, 72, () => valjGast(gs), { gid: gs.id });
}
function ritaSovNatt(h, x, y, n){ bildFot(hundBild(h, { anim: 'sova', fi: Math.floor(C.t * 1.5 + n) % 2 }), x, y); const f = Math.floor(C.t * 6 + n) % 4; bild(G.zzz(f), x + 10, y - 50 - f * 2); }
// a14: agilitybanan – hunden springer ett varv: längs framkanten till vänster, upp till tunnelns bortre ände, genom
// tunneln (döljs där), ut genom öppningen, över det röda hindret och ner igen. Punkterna i stationens bildpunkter.
const AGILITY = [[78, 46], [12, 46], [3, 26], [40, 24], [66, 24], [78, 32]], AG_FART = 70, AG_TUNNEL = [6, 34], AG_HINDER = [41, 65, 12];
const AG_LANGD = AGILITY.map((p, i) => { const n = AGILITY[(i + 1) % AGILITY.length]; return Math.hypot(n[0] - p[0], n[1] - p[1]); }), AG_TOT = AG_LANGD.reduce((a, b) => a + b, 0);
function agilityLage(d){ d = ((d % AG_TOT) + AG_TOT) % AG_TOT; let i = 0; while(d > AG_LANGD[i]){ d -= AG_LANGD[i]; i++; }
  const a = AGILITY[i], b = AGILITY[(i + 1) % AGILITY.length], u = d / AG_LANGD[i], x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u;
  const hopp = i === 3 && x > AG_HINDER[0] && x < AG_HINDER[1] ? Math.sin(Math.PI * (x - AG_HINDER[0]) / (AG_HINDER[1] - AG_HINDER[0])) * AG_HINDER[2] : 0;
  return { x, y, h: hopp, dir: b[0] < a[0] ? -1 : 1, tunnel: i === 2 }; }
function agilityStart(px, py){ let bast = 0, bd = 1e9; for(let d = 0; d < AG_TOT; d += 2){ const p = agilityLage(d), e = Math.hypot(p.x - px, p.y - py); if(e < bd){ bd = e; bast = d; } } return bast; }
function ritaPaStation(q, id, px, py, ox = 0, oy = 0){
  const framme = !q.mal || Math.hypot(q.mal.x - q.sx, q.mal.y - q.sy) <= 2;
  let anim = framme ? ANIM_ST[id] : 'walk', fi = Math.floor(C.t * 6 + q.id) % (anim === 'ata' || anim === 'sitt' || anim === 'sova' || anim === 'simma' ? 2 : 4);
  let x = px, y = py;
  if(!framme){ x = q.sx; y = q.sy; q.agT = null; }
  else if(id === 'agility'){
    if(q.agT == null){ q.agT = C.t; q.ag0 = agilityStart((px - ox) / 2, (py - oy) / 2); }
    const a = agilityLage(q.ag0 + (C.t - q.agT) * AG_FART), gx = jamn(ox + a.x * 2), gy = jamn(oy + a.y * 2), upp = Math.round(a.h) * 2;
    q.dir = a.dir; x = gx; y = gy - upp; fi = upp ? 2 : Math.floor(C.t * 10 + q.id) % 4;
    g.save();
    if(a.tunnel){ g.beginPath(); g.rect(0, 0, C.W, C.H); g.rect(ox + AG_TUNNEL[1] * 2, oy, -(AG_TUNNEL[1] - AG_TUNNEL[0]) * 2, 27 * 2); g.clip('evenodd'); }   // inne i tunneln syns hunden inte
    if(upp){ const b = [14, 18, 22][D.RASER[q.hund.ras]?.storlek ?? 1]; bild(G.hundSkugga(b), gx - b, gy - 4); }
    bildFot(hundBild(q.hund, { anim, fi, luft: !!upp }), x, y, q.dir < 0); g.restore();
    q.ritadX = x; q.ritadY = gy; return; }
  else if(id === 'pool'){ const s = Math.sin(C.t * 2 + q.id); x = px + s * 14; q.dir = Math.cos(C.t * 2 + q.id) >= 0 ? 1 : -1; }
  if(framme && q.skaka > 0){ anim = 'skaka'; fi = Math.floor(C.t * 10) % 4; }
  // m4/a2: i badkaret lyfts hunden (små hundar mest) så att huvud och rygg syns över skummet, och efter badet
  // kliver den ur och skakar sig på golvet bakom karet, där dropparna syns
  if(framme && id === 'bad'){ if(q.skaka > 0) y = py - 34; else y = py - BADLYFT[D.RASER[q.hund.ras]?.storlek ?? 1]; }
  bildFot(hundBild(q.hund, { anim, fi, vat: id === 'bad' || id === 'pool' || q.skaka > 0, smutsig: id === 'bad' && q.kvar > D.STATIONER.bad.tid * 0.5 }), x, y, q.dir < 0);
  q.ritadX = x; q.ritadY = y;
}
function ritaStationOvan(q, id, px, py){
  const framme = !q.mal || Math.hypot(q.mal.x - q.sx, q.mal.y - q.sy) <= 2; if(!framme) return;
  const x = q.ritadX ?? px, y = q.ritadY ?? py, f4 = Math.floor(C.t * 6) % 4;
  if(id === 'bad' && !(q.skaka > 0)){ const c = G.skum(f4); bild(c, px - c.width, py - 30); }   // skummet ligger kvar i vattnet
  if(q.skaka > 0){ const c = G.droppar(Math.floor(C.t * 10) % 4); bild(c, x - c.width, y - 46); }
  if(id === 'sov'){ const c = G.zzz(f4); bild(c, x + 10, y - 50 - (f4 * 2)); }
  if(id === 'rast'){ const c = G.leksak(rastLeksak(q.plats), f4); bild(c, x + 26, y - 14 - Math.abs(Math.sin(C.t * 6)) * 20);
    if(q.ratLek) bild(G.mini('hjarta'), x - 9, y - 84 + Math.round(Math.sin(C.t * 5)) * 2); }   // s3: favoritleksaken
  if(id === 'fon'){ const c = G.luft(f4); bild(c, x - 44, y - 34); }
  // hur länge till: en liten stapel ovanför
  const d = D.STATIONER[id].tid; matare(x - 22, y - 62, 44, 6, 1 - q.kvar / d, 'gul');
  // med en vald eller dragen hund går trycket till stationen (dit hunden ska), annars hjälper det hunden på platsen
  if(T.val == null && !T.drag && T.dag?.fas === 'dag') kn('hjalp_' + q.id, x - 30, y - 56, 60, 60, () => hjalpTill(q, x, y));
}
function ritaAgare(a){
  const fi = Math.floor(C.t * 7 + a.v) % 4, anim = a.vinka > 0 ? 'vinka' : 'walk';
  bildFot(G.agare(a.v, anim, anim === 'vinka' ? Math.floor(C.t * 4) % 2 : fi), a.x, wy(a.y), a.dir < 0);
}
export const harSkotare = () => !!(S.kop.skotare || S.kop.tassbo);
// m22/a6: Hundskötaren står vid disken. Hon går fram till en hund som är hungrig eller vill leka, följer med den till
// rummet i hundens takt och går sedan tillbaka till disken. Läget är skärmens x och världens y, som hundarna i lobbyn.
const SKOTARE_HEM = { x: 350, y: 112 };
const skotareNu = () => T.sk || { fas: 'hemma', x: lobbyX(SKOTARE_HEM.x), y: SKOTARE_HEM.y, dir: 1 };
function ritaSkotare(){
  const k = skotareNu(), gar = k.fas !== 'hemma';
  bildFot(G.skotare(gar ? 'walk' : 'stå', gar ? Math.floor(C.t * 7) % 4 : 0), k.x, wy(k.y), k.dir < 0);
}
function skotareTick(dt){
  if(!harSkotare()) return;
  const d = T.dag, k = T.sk || (T.sk = skotareNu());
  const ga = (mx, my, fart) => { const dx = mx - k.x, dy = my - k.y, l = Math.hypot(dx, dy), f = fart * dt; if(Math.abs(dx) > 1) k.dir = dx < 0 ? -1 : 1;
    if(l <= f){ k.x = mx; k.y = my; return true; } k.x += dx / l * f; k.y += dy / l * f; return false; };
  const dagNu = d && d.fas === 'dag' && !d.guide, q = k.gid != null ? gast(k.gid) : null;
  if(k.fas === 'hemma'){
    if(!dagNu) return; T.skotareT -= dt; if(T.skotareT > 0) return; T.skotareT = 0;
    const v = d.gaster.find((g) => g.inne && !g.ute && !g.paStation && g.behov.length && (g.behov[0] === 'mat' || g.behov[0] === 'lek') && !(g.mal && Math.hypot(g.mal.x - g.x, g.mal.y - g.y) > 2)
      && ledig(D.BEHOV[g.behov[0]].station) >= 0 && T.val !== g.id && T.drag?.gid !== g.id);
    if(v && Math.random() < dt * 0.6){ k.fas = 'hamta'; k.gid = v.id; }
    return; }
  if(k.fas === 'hamta'){
    // hunden har redan fått hjälp av spelaren, eller rummet blev fullt: tillbaka till disken
    if(!dagNu || !q || q.paStation || !q.behov.length || T.val === q.id || T.drag?.gid === q.id || ledig(D.BEHOV[q.behov[0]].station) < 0){ k.fas = 'hem'; return; }
    if(ga(q.x + 28, q.y - 2, 170)){ k.dir = -1; if(skicka(q, D.BEHOV[q.behov[0]].station, true)){ q.ledd = true; k.fas = 'folj'; } else k.fas = 'hem'; }
    return; }
  if(k.fas === 'folj'){
    // hon går bakom hunden tills den är framme i rummet
    if(!q || !q.paStation || !q.malW){ k.fas = 'hem'; return; }
    ga(q.sx - q.dir * 30, q.sy + cam.y - topY() - 2, 220); return; }
  if(k.fas === 'hem' && ga(lobbyX(SKOTARE_HEM.x), SKOTARE_HEM.y, 170)){ k.fas = 'hemma'; k.gid = null; k.dir = 1; T.skotareT = 1.5; }
}

// =====================================================================================================================
// DAGEN: morgon → dag → kväll
// =====================================================================================================================
// Hur många som kommer i dag: växer med dagarna och nivån
export function antalGaster(){ if(!S.guide.klar && S.dag === 1) return 3; const tak = [3, 4, 5, 6, 6, 7, 8, 8, 9, 10][S.niva]; return Math.min(tak, 3 + Math.floor((S.dag - 1) / 2)); }
let morgonCache = null;
function morgonGaster(){
  if(morgonCache && morgonCache.dag === S.dag && morgonCache.wd === new Date().getDay()) return morgonCache;
  const wd = new Date().getDay(), n = antalGaster(), sover = (h) => !!S.natt?.lista.some((x) => x.id === h.id);   // s4: den som sover över väntar på sin ägare
  let stam = blanda(stamgaster().filter((h) => h.veckodag === wd && !sover(h))); const ovr = blanda(stamgaster().filter((h) => h.veckodag !== wd && !sover(h) && Math.random() < 0.3));
  // m12: alla stamgäster som har sin veckodag kommer (dagen blir större om det behövs), och minst en ny hund
  let n2 = Math.max(n, stam.length + 1);
  // regler 2: dagen blir högst två hundar större, och har fler sin veckodag turas de om (den som inte varit här på längst går först)
  if(S.regler === 2 && n2 > n + D.REGLER2.extraGaster){ n2 = n + D.REGLER2.extraGaster; stam = stam.sort((a, b) => (a.sist | 0) - (b.sist | 0)).slice(0, n2 - 1); }
  morgonCache = { dag: S.dag, wd, n: n2, stam: [...stam, ...ovr.slice(0, Math.max(0, n2 - 1 - stam.length))] };
  return morgonCache;
}
function behovFor(i){
  const finns = D.STATIONORDNING.filter((id) => stationKlar(id) && id !== 'fon').map((id) => D.STATIONER[id].behov);
  const vikt = { mat: 4, lek: 4, bad: 3, sov: 3, spring: 2, sim: 2, vet: 1 }, tv = T.tema ? D.TEMAN[T.tema].vikt : null;
  if(tv) for(const b in tv) vikt[b] += tv[b];   // s9: temaveckan ändrar vad hundarna behöver (strand: fler simmare, regn: fler leriga)
  const k = Math.min(finns.length, 1 + (Math.random() < 0.45 + S.niva * 0.05 ? 1 : 0) + (S.niva >= 3 && Math.random() < 0.25 ? 1 : 0));
  const ut = []; let pool = finns.slice();
  while(ut.length < k && pool.length){ const tot = pool.reduce((a, b) => a + vikt[b], 0); let x = Math.random() * tot; let val = pool[0];
    for(const b of pool){ x -= vikt[b]; if(x <= 0){ val = b; break; } } ut.push(val); pool = pool.filter((b) => b !== val); }
  if(ut.includes('bad') && stationKlar('fon')) ut.splice(ut.indexOf('bad') + 1, 0, 'fon');
  void i; return ut;
}
export function oppnaDagen(){
  if(T.dag && T.dag.fas !== 'morgon') return;
  const guide = !S.guide.klar && S.dag === 1;
  let lista;
  if(guide){ lista = [['Bella', 'tax', 0, ['mat']], ['Otto', 'golden', 0, ['lek']], ['Kasper', 'mops', 0, ['bad']]].map(([namn, ras, v, beh]) => ({ h: S.hundar.find((q) => q.namn === namn) || nyHund({ namn, ras, v }), beh })); }
  else { const m = morgonGaster(); lista = [...m.stam, ...[...Array(m.n - m.stam.length)].map(() => nyHund())].map((h, i) => ({ h, beh: behovFor(i) })); }
  const n = lista.length, sek = D.DAG.sek;
  T.dag = { fas: 'dag', t: 0, guide, fart: 1, res: null, vantade3: false, gaster: blanda(lista).map((o, i) => ({ id: i + 1, hund: o.h, behov: o.beh.slice(), antal: o.beh.length, humor: D.HUMOR.start,
    kommer: guide ? [0, 9999, 9999][['Bella', 'Otto', 'Kasper'].indexOf(o.h.namn)] ?? 0 : 1.5 + i * (sek * 0.5) / n, inne: false, ute: false, x: lobbyX(DORR.x), y: DORR.y, mal: null, dir: 1, glad: 0, skaka: 0, badad: false, lobbyPlats: -1, vila: -1, paStation: null })) };
  if(guide) T.dag.gaster.sort((a, b) => a.kommer - b.kommer);
  morgonCache = null; T.val = null; T.agare = []; T.sk = null;
  ljud('dorr'); musik('dag'); cam.y = 0; T.kam = null; T.dorrT = C.t; P.h('dag_start', { dag: S.dag, n });
  spara();
}
const gast = (id) => T.dag?.gaster.find((q) => q.id === id);
// En plats i raden räknas som tagen även medan hunden är på en station och har fler behov kvar (den kommer tillbaka dit).
function ledigLobby(){ const tagna = new Set(T.dag.gaster.filter((q) => q.inne && !q.ute && q.lobbyPlats >= 0).map((q) => q.lobbyPlats)); for(let i = 0; i < LOBBY_N; i++) if(!tagna.has(i)) return i; return -1; }
function ledigVila(){ const tagna = new Set(T.dag.gaster.filter((q) => q.inne && !q.ute && q.vila >= 0).map((q) => q.vila)); for(let i = 0; i < 20; i++) if(!tagna.has(i)) return i; return 0; }
function tillLobby(gs){
  if(gs.behov.length && T.dag?.fas === 'dag'){ if(gs.lobbyPlats < 0) gs.lobbyPlats = ledigLobby();
    if(gs.lobbyPlats >= 0){ gs.vila = -1; const p = LOBBY_PLATS[gs.lobbyPlats]; gs.mal = { x: lobbyX(p.x), y: p.y }; return; } }
  // klar för dagen (eller kväll): vila vid väggen
  gs.lobbyPlats = -1; if(!(gs.vila >= 0)) gs.vila = ledigVila(); const p = VILA_PLATS(gs.vila); gs.mal = { x: lobbyX(p.x), y: p.y };
}
// a7/a10: hur långt kvällen har kommit (0 dag … 1 kväll), mjukt över 1 s, och klockan som rullar fram till 17
const RULL = 1.0;
function kvallAndel(){ const d = T.dag; if(!d || d.fas === 'dag') return 0; if(d.fas !== 'kvall' || !d.rull) return 1; const a = Math.min(1, (C.t - d.rull.t0) / RULL); return a * a * (3 - 2 * a); }
const klockT = () => { const d = T.dag; return d.fas === 'kvall' && d.rull ? d.rull.fran + (d.t - d.rull.fran) * kvallAndel() : d.t; };
const vantarUte = () => (T.dag?.fas === 'dag' ? T.dag.gaster.filter((q) => !q.inne && q.vantarUte).length : 0);
// s3: leksaken på rastgårdens plats i i dag, och en ledig plats med hundens egen leksak om det finns
export const rastLeksak = (i) => D.LEKORDNING[(i + S.dag) % D.LEKORDNING.length];
function ledigLek(lek){ const n = platser('rast'), tagna = new Set(T.dag ? T.dag.gaster.filter((q) => q.paStation === 'rast').map((q) => q.plats) : []); for(let i = 0; i < n; i++) if(!tagna.has(i) && rastLeksak(i) === lek) return i; return ledig('rast'); }
export function ledig(id){ const n = platser(id), tagna = new Set(T.dag ? T.dag.gaster.filter((q) => q.paStation === id).map((q) => q.plats) : []); for(let i = 0; i < n; i++) if(!tagna.has(i)) return i; return -1; }

// Skicka en hund till en station (från drag, tryck eller Hundskötaren)
export function skicka(gs, id, avSkotare = false){
  if(!gs || !T.dag || T.dag.fas !== 'dag' || !gs.behov.length || gs.paStation) return false;
  const beh = gs.behov[0], ratt = D.BEHOV[beh].station;
  if(!stationKlar(id)){ ljud('nej'); T.skak = C.t; return false; }
  if(ratt !== id){ ljud('nej'); T.skak = C.t; gs.fel = C.t; T.felSt = { id, t: C.t };
    toast(L(['{0} doesn\'t need that – {1}!', '{0} behöver inte det – {1}!'], gs.hund.namn, L(D.BEHOV[beh].namn).toLowerCase()), 'st_' + ratt); return false; }
  const pl = id === 'rast' ? ledigLek(gs.hund.leksak) : ledig(id); if(pl < 0){ ljud('nej'); if(!avSkotare) P.h('station_full', { st: id }); toast(L(['{0} is full. Wait a moment or build more places.', '{0} är full. Vänta lite eller bygg fler platser.'], L(D.STATIONER[id].namn)), 'st_' + id); return false; }
  const r = stationRekt(id), [px, py] = G.platser(id, platser(id))[pl];
  gs.paStation = id; gs.plats = pl; gs.kvar = D.STATIONER[id].tid; gs.ratLek = id === 'rast' && rastLeksak(pl) === gs.hund.leksak; if(gs.behov.length <= 1) gs.lobbyPlats = -1;   // fler behov: platsen i raden väntar på hunden
  // hunden går från där den står (eller från fingret) till platsen, i skärmkoordinater inne i stationen
  const fran = T.drag?.gid === gs.id ? { x: T.drag.x, y: T.drag.y } : { x: gs.x, y: wy(gs.y) };
  gs.sx = fran.x; gs.sy = fran.y; gs.mal = { x: r.x + px * 2, y: r.y + py * 2 }; gs.malW = true; gs.dir = gs.mal.x >= gs.sx ? 1 : -1;
  fx({ typ: 'puff', x: gs.mal.x, y: gs.mal.y + cam.y - topY() });
  try { navigator.vibrate?.(10); } catch { /* ok */ }
  T.val = null; ljud(id === 'bad' ? 'plask' : id === 'mat' ? 'mums' : id === 'rast' ? 'boll' : 'tassar');
  P.h('skickad', { st: id, av: avSkotare ? 'skotare' : 'spelare' });
  guideHandling('skicka', gs);
  return true;
}
function valjGast(gs){ if(T.dag?.fas !== 'dag') return; ljud('voff'); T.val = T.val === gs.id ? null : gs.id; guideHandling('valj', gs); }
function tryckStation(id){
  const gs = T.val != null ? gast(T.val) : null;
  if(gs){ skicka(gs, id); return; }
  // m1: i guiden skakar ett tryck på det upplysta rummet bara ramen, och handen visar draget från början igen
  if(!S.guide.klar && T.dag?.guide){ ljud('nej'); T.skak = C.t; T.handT = C.t; return; }
  // u2: mitt under dagen öppnas ingen ruta (klockan hade gått vidare bakom den), bara en lapp
  if(T.dag?.fas === 'dag'){ ljud('klick'); toast(L(['{0}: tap a waiting dog, then the room.', '{0}: tryck på en hund som väntar och sedan på rummet.'], L(D.STATIONER[id].namn)), 'st_' + id); return; }
  ljud('klick'); M.oppna('stationInfo', { id });
}
// Tryck på en hund som är på en station: hjälp till, så går det lite fortare (K20: puff och ljud)
function hjalpTill(q, x, y){ if(q.kvar > 0.6){ q.kvar -= 0.6; fx({ typ: 'glitter', skarm: true, x, y: y - 30, liv: 0.6 }); ljud('pip'); try { navigator.vibrate?.(8); } catch { /* ok */ } } }
export function geGodis(){
  if(T.dag?.fas !== 'dag'){ ljud('nej'); toast(L(['Treats are for the dogs during the day.', 'Godis delas ut till hundarna under dagen.']), 'godis'); return; }
  const gs = T.val != null ? gast(T.val) : null;
  if(!gs){ ljud('klick'); toast(L(['Tap a waiting dog first, then Treat.', 'Tryck först på en hund som väntar, sedan på Godis.']), 'godis'); return; }
  if(godisKvar() <= 0){ ljud('nej'); M.oppna('godisSlut'); return; }
  if(S.godis.dag !== dagStr()) S.godis = { dag: dagStr(), n: 0 };
  if(S.godis.n < D.GODIS.perDag) S.godis.n++; else S.godisExtra--;
  gs.humor = Math.min(100, gs.humor + D.GODIS.humor); gs.glad = 1; ljud('mums'); T.val = null; raknaUppdrag('godis');
  fx({ typ: 'hjartaUpp', x: gs.x, y: gs.y - 50, liv: 1.2 }); P.h('godis'); spara();
}

function dagTick(dt){
  const d = T.dag; if(!d || C.modal) return;   // m18: dagen står still medan en ruta är öppen (Paus, Bygg, Butik …)
  skotareTick(dt);   // m22: Hundskötaren går med hunden till rummet och tillbaka
  if(d.fas === 'dag'){
    const guideVantar = d.guide && S.guide.steg < GS.VANTA;
    const vantande = d.gaster.filter((q) => q.inne && !q.ute && !q.paStation && q.behov.length && !(q.mal && Math.hypot(q.mal.x - q.x, q.mal.y - q.y) > 2));
    const allaInne = d.gaster.every((q) => q.inne), nastaKommer = Math.min(...d.gaster.filter((q) => !q.inne).map((q) => q.kommer), 1e9);
    // K13: ingen väntan utan att det spolas fram – är ingen hund i lobbyn som behöver något går klockan fortare
    d.fart = !guideVantar && !vantande.length && !T.drag ? (allaInne ? 4 : 3) : 1;
    if(!guideVantar) d.t += dt * d.fart;
    for(const q of d.gaster) if(!q.inne && d.t >= q.kommer){ if(ledigLobby() < 0){ q.vantarUte = true; continue; }   // raden är full: väntar ute
      q.vantarUte = false; q.inne = true; q.x = lobbyX(DORR.x); q.y = DORR.y; tillLobby(q); ljud('dorr'); if(Math.random() < 0.6) setTimeout(() => ljud('voff'), 250);
      if(q.hund.stamgast) toast(L(['{0} is here! A regular.', '{0} är här! En stamgäst.'], q.hund.namn), 'hjarta'); }
    if(guideVantar && d.guide) for(const q of d.gaster){ if(!q.inne && ((q.hund.namn === 'Otto' && S.guide.steg >= GS.OTTO) || (q.hund.namn === 'Kasper' && S.guide.steg >= GS.KASPER))) q.kommer = 0; }
    if(guideVantar) for(const q of d.gaster) if(!q.inne && q.kommer === 0){ q.inne = true; tillLobby(q); ljud('dorr'); }
    // humöret sjunker medan hunden väntar (mindre de första dagarna, inte alls i guiden)
    const tak = d.guide ? 0 : S.dag <= 2 ? 0.5 : 1;
    for(const q of vantande){ q.humor = Math.max(0, q.humor - D.HUMOR.vantan * dt * tak); if(q.humor < 40 && Math.random() < dt * 0.05) ljud('gnall'); }
    if(vantande.length >= 3 && S.guide.klar) d.vantade3 = true;
    // s3: första gången en hund vill leka efter guiden: favoritleksaken finns i rastgården
    if(!d.guide && S.guide.klar && !S.tips.leksak && !T.tipsNu && stationKlar('rast') && vantande.some((q) => q.behov[0] === 'lek')) tips('leksak', L(['Every dog has a favourite toy (see its bubble). If that toy is free in the play yard, you get an extra heart!', 'Varje hund har en favoritleksak (se bubblan). Ligger den ledig i rastgården blir det ett extra hjärta!']), 'st_rast');
    // stationerna
    for(const q of d.gaster) if(q.paStation){
      if(q.mal && q.malW){ const dx = q.mal.x - q.sx, dy = q.mal.y - q.sy, l = Math.hypot(dx, dy), f = (q.ledd ? 120 : 260) * dt; if(l <= f){ q.sx = q.mal.x; q.sy = q.mal.y; q.malW = false; q.ledd = false;
          // u2: första gången en hund står på en station visar en hand och en lapp att man kan hjälpa till
          if(!d.guide) tips('hjalp', L(['Tap the dog so it finishes faster!', 'Tryck på hunden så blir den klar fortare!']), /^hjalp_/); } else { q.sx += dx / l * f; q.sy += dy / l * f; } continue; }
      if(q.skaka > 0){ q.skaka -= dt; if(q.skaka <= 0) stationKlar2(q); continue; }
      q.kvar -= dt * (d.fart > 1 ? 2.5 : 1);
      if(q.kvar <= 0){ if(q.paStation === 'bad' || q.paStation === 'pool'){ q.skaka = 0.7; ljud('skak'); } else stationKlar2(q); }
    }
    // gång i lobbyn
    for(const q of d.gaster) if(q.hopp > 0) q.hopp -= dt;
    for(const q of d.gaster) if(q.inne && !q.paStation && q.mal && !(q.hopp > 0)){ const dx = q.mal.x - q.x, dy = q.mal.y - q.y, l = Math.hypot(dx, dy), f = 150 * dt; if(l > 0.5){ q.dir = dx < 0 ? -1 : dx > 0 ? 1 : q.dir; if(l <= f){ q.x = q.mal.x; q.y = q.mal.y; } else { q.x += dx / l * f; q.y += dy / l * f; } } }
    for(const q of d.gaster){ if(q.glad > 0) q.glad -= dt; if(q.skaka > 0 && !q.paStation) q.skaka -= dt; }
    // kvällen: klockan är 18, eller alla har kommit och är nöjda
    const allaNojda = allaInne && d.gaster.every((q) => !q.behov.length && !q.paStation);
    if(d.t >= D.DAG.sek || (allaNojda && !guideVantar)) startaKvall();
  } else if(d.fas === 'kvall') kvallTick(dt);
}
function stationKlar2(q){
  const id = q.paStation, beh = q.behov.shift(), d = T.dag;
  // a1: hunden hoppar till av glädje (hopp) innan den går tillbaka
  q.humor = Math.min(100, q.humor + D.HUMOR.fylld); q.glad = 0.9; q.hopp = HOPP; if(beh === 'bad'){ q.badad = true; S.tot.bad++; S.du.st.bad++; q.hund.badDag = S.dag; }
  if(beh === 'fon') q.hund.fonDag = S.dag;   // s7: badad och fönad päls ger poäng på utställningen
  S.hjartan++; S.du.st.hjartan++; d.hjartan = (d.hjartan || 0) + 1;
  const r = stationRekt(id), [px, py] = G.platser(id, platser(id))[q.plats] || [46, 44];
  flyg(r.x + px * 2, r.y + py * 2 - 40, 'hjarta', 0, 1); ljud('hjarta');
  // s3: lekte hunden med sin favoritleksak blir det ett hjärta till, och besöket räknas dubbelt för vänskapen i kväll
  if(q.ratLek){ q.ratLek = false; q.favorit = true; S.hjartan++; S.du.st.hjartan++; d.hjartan++; flyg(r.x + px * 2 + 16, r.y + py * 2 - 44, 'hjarta', 0.15, 1); P.h('favoritleksak', { leksak: q.hund.leksak }); }
  // tillbaka till lobbyn: från skärmens station-koordinat till världens
  q.paStation = null; q.x = q.ritadX ?? r.x + px * 2; q.y = (q.ritadY ?? r.y + py * 2) + cam.y - topY(); q.ritadX = q.ritadY = null; tillLobby(q);
  if(!q.behov.length){ ljud('voff'); }
  guideHandling('klar', q);
}
function startaKvall(){
  // a7: klockan rullar fram till 17 på 1 s medan ljuset blir orange (kvallAndel), och ägarna kommer när den är framme
  const d = T.dag; d.fas = 'kvall'; d.rull = { fran: d.t, t0: C.t }; d.t = Math.max(d.t, D.DAG.sek * (17 - D.DAG.oppnar) / (D.DAG.stanger - D.DAG.oppnar)); d.kvallT = 1.1; T.val = null; T.drag = null;
  // de som är kvar på en station blir klara med det de håller på med
  for(const q of d.gaster){ if(q.paStation) stationKlar2(q); if(!q.inne){ q.inne = true; q.vantarUte = false; q.x = lobbyX(DORR.x); q.y = DORR.y; tillLobby(q); } }
  // s4: en eller två nöjda stamgäster sover kvar i sovrummet över natten (högst en natt i taget)
  if(S.guide.klar && !S.natt && stationKlar('sov')){ const l = blanda(d.gaster.filter((q) => q.hund.stamgast && !q.behov.length)), n = Math.min(l.length, platser('sov'), D.NATT.max, Math.random() < 0.5 ? 2 : 1);
    l.slice(0, n).forEach((q, i) => { q.natt = true; q.nattPlats = i; }); if(n) P.h('natt_start', { n }); }
  musik('kvall'); ljud('ringklocka');
  d.res = { dag: S.dag, mynt: 0, hjartan: d.hjartan || 0, rader: [], vantade3: d.vantade3 };
  guideHandling('kvall');
}
// Ägarna kommer en i taget genom dörren, hunden springer fram, de går ut och myntet flyger till räknaren
function kvallTick(dt){
  const d = T.dag, fart = d.snabb ? 3 : 1;
  d.kvallT -= dt * fart;
  for(const q of d.gaster) if(q.hopp > 0) q.hopp -= dt * fart;
  for(const q of d.gaster) if(q.mal && !q.ute && !(q.hopp > 0)){ const dx = q.mal.x - q.x, dy = q.mal.y - q.y, l = Math.hypot(dx, dy), f = 160 * dt * fart; if(l > 0.5){ q.dir = dx < 0 ? -1 : 1; if(l <= f){ q.x = q.mal.x; q.y = q.mal.y; } else { q.x += dx / l * f; q.y += dy / l * f; } } }
  if(d.kvallT <= 0){ const q = d.gaster.find((v) => !v.hamtas && !v.ute && !v.natt) || d.gaster.find((v) => !v.hamtas && v.natt);
    // s4: den som sover över betalas i morgon och går till sin korg i sovrummet i stället för att hämtas
    if(q?.natt){ q.hamtas = true; betalaHund(q); const p = stationPos(D.STATIONORDNING.indexOf('sov')), pl = G.platser('sov', platser('sov')), [px, py] = pl[q.nattPlats % pl.length];
      q.mal = { x: p.x + px * 2, y: p.y + py * 2 }; ljud('voff'); d.kvallT = 0.8; }
    else if(q){ q.hamtas = true; const v = q.hund.id % 8; T.agare.push({ gid: q.id, v, x: lobbyX(DORR.x), y: DORR.y + 4, dir: 1, fas: 'in', vinka: 0 }); ljud('dorr'); d.kvallT = 1.0; } }
  for(const a of T.agare){ const q = gast(a.gid); if(!q) continue;
    if(a.fas === 'in'){ const mx = q.x - 26, my = q.y; const dx = mx - a.x, dy = my - a.y, l = Math.hypot(dx, dy), f = 140 * dt * fart; a.dir = dx < 0 ? -1 : 1;
      if(l <= f){ a.x = mx; a.y = my; a.fas = 'mote'; a.vinka = 0.5; q.glad = 0.6; ljud('voff'); const rd = betalaHund(q); if(q.nyStam) a.vinka = 1.0;
        // s6: en stamgäst som kan tricks visar ett för ägaren (det nya om den just lärt sig ett), och ägaren väntar tills det är klart
        const tr = tricks(q.hund); if(tr.length){ q.trick = rd.nyTrick || slump(tr); q.trickT = C.t; q.glad = 0; a.vinka = TRICK_TID + 0.2; fx({ typ: 'trick', x: q.x + 40, y: q.y - 30, txt: L(D.TRICKS[q.trick]) + '!', liv: 1.6 }); setTimeout(() => ljud('voff'), 300); } } else { a.x += dx / l * f; a.y += dy / l * f; } }
    else if(a.fas === 'mote'){ a.vinka -= dt * fart; if(a.vinka <= 0){ a.fas = 'ut'; q.mal = { x: lobbyX(DORR.x) + 10, y: DORR.y + 2 }; } }
    else if(a.fas === 'ut'){ const mx = lobbyX(DORR.x), my = DORR.y + 4; const dx = mx - a.x, dy = my - a.y, l = Math.hypot(dx, dy), f = 140 * dt * fart; a.dir = dx < 0 ? -1 : 1;
      if(l <= f){ a.klar = true; q.ute = true; } else { a.x += dx / l * f; a.y += dy / l * f; } } }
  T.agare = T.agare.filter((a) => !a.klar);
  if(d.gaster.every((q) => q.ute || (q.natt && q.hamtas && !(q.mal && Math.hypot(q.mal.x - q.x, q.mal.y - q.y) > 2))) && !T.agare.length && !d.slut){ d.slut = true; setTimeout(avslutaDag, 500); }
}
export function betalning(q){
  const b = D.BETALNING, h = q.hund;
  let m = (b.bas + b.perBehov * (q.antal - q.behov.length)) * (0.5 + q.humor / 100);
  if(q.badad) m *= b.badad * ((S.kop.spa || S.kop.tassbo) ? 2 : 1);
  if(kladd(h)) m *= 1 + b.klad;
  m *= 1 + b.vanskap * (h.vanskap | 0);
  m *= 1 + b.trick * tricks(h).length;   // s6: lite extra dricks för hundar som kan tricks
  m *= 1 + D.FORB.bonus * forbAntal();
  if(S.kop.tassbo) m *= 2;
  return Math.round(m);
}
function betalaHund(q){
  const d = T.dag, h = q.hund, natt = !!q.natt, m = natt ? Math.round(betalning(q) * (1 + D.NATT.tillagg)) : betalning(q), rad = { hund: h.id, namn: h.namn, mynt: m, humor: Math.round(q.humor), nyStam: false, vanUpp: false, kvar: q.behov.length, glad: false };
  // s4: övernattningen betalas när spelaren öppnar nästa morgon (S.natt), inte nu
  if(natt){ rad.natt = true; if(!S.natt) S.natt = { datum: dagStr(idag().getTime()), lista: [] }; S.natt.lista.push({ id: h.id, namn: h.namn, mynt: m }); }
  else { mynt(m); d.res.mynt += m; flyg(q.x, wy(q.y) - 30, 'mynt', 0, 3); fx({ typ: 'mynt', x: q.x, y: q.y - 50, v: m, liv: 1.4 }); }
  h.besok++; h.sist = S.dag; S.tot.hundar++; S.du.st.hundar++;
  if(!S.raser[h.ras]) S.raser[h.ras] = {}; if(!S.raser[h.ras][h.v]){ S.raser[h.ras][h.v] = true; rad.nyRas = true; }
  const glad = q.humor >= D.HUMOR.gladGrans && !q.behov.length;
  if(glad){ rad.glad = true; S.hjartan++; S.du.st.hjartan++; d.res.hjartan++; raknaUppdrag('glada'); passTassar(D.PASS.tassar.glad); flyg(q.x, wy(q.y) - 40, 'hjarta', 0.2, 1); }
  if(h.stamgast){ if(glad){ h.glada = (h.glada | 0) + (q.favorit ? 2 : 1); const ny = VANSKAP.filter((v) => h.glada >= v).length; if(ny > (h.vanskap | 0)){ h.vanskap = ny; rad.vanUpp = ny; P.h('vanskap_upp', { niva: ny }); if(D.TRICKVANSKAP.includes(ny)){ rad.nyTrick = tricks(h).slice(-1)[0]; P.h('trick', { trick: rad.nyTrick }); } if(ny >= 3 && !S.garderobErbjuden && !S.kop.garderob && !S.kop.tassbo) S.garderobErbjuden = h.id; } } }
  // m12: dagens nya stamgäster får var sin veckodag (i morgon, i övermorgon …), så att de inte krockar
  else if(q.humor >= D.STAMGAST.humor && !q.behov.length){ h.stamgast = true; h.veckodag = (new Date().getDay() + 1 + d.res.rader.filter((r) => r.nyStam).length) % 7; h.glada = q.favorit ? 2 : 1; h.vanskap = 1; rad.nyStam = true; P.h('ny_stamgast', { ras: h.ras, antal: stamgaster().length });
    // a11: fest för en ny stamgäst – hunden hoppar, ett hjärtmärke med gnistor stiger upp, konfetti och ett glatt skall
    q.hopp = HOPP * 1.5; q.nyStam = true; fx({ typ: 'stam', x: q.x, y: q.y, liv: 1.8 }); ljud('pling'); ljud('voff'); setTimeout(() => ljud('voff'), 220);
    for(let i = 0; i < 18; i++) T.fx.push({ typ: 'konf', x: q.x, y: wy(q.y) - 40, vx: (Math.random() - 0.5) * 220, vy: -Math.random() * 260 - 60, i, t: 0, liv: 1.6 }); }
  d.res.rader.push(rad); return rad;
}
function avslutaDag(){
  const d = T.dag, res = d.res, n = d.gaster.length;
  const snitt = d.gaster.reduce((a, q) => a + q.humor, 0) / Math.max(1, n);
  res.betyg = Math.round(Math.max(1, Math.min(5, snitt / 20)) * 10) / 10; S.betyg = res.betyg;
  res.perfekt = d.gaster.every((q) => !q.behov.length && q.humor >= D.HUMOR.gladGrans);
  if(res.perfekt){ res.betyg = 5; S.betyg = 5; }   // u6: en perfekt dag är fem stjärnor, också i betyget överst
  if(res.perfekt){ S.tot.perfekt++; T.glad = 'perfekt';
    const v = P.gcVecka(); if(S.pv?.v !== v) S.pv = { v, n: 0 }; S.pv.n++; }   // s5: perfekta dagar den här veckan (Game Center-topplistan)
  else if(res.betyg >= 4.5) T.glad = 'glad_dag';
  if(!S.forstaVinst && res.betyg >= 3.5){ S.forstaVinst = true; P.h('forsta_vinst'); }
  S.tot.dagar++; S.dagKlar = idagStr(); P.h('dag_klar', { dag: S.dag, betyg: res.betyg, mynt: res.mynt, n });
  if(res.betyg >= 4 && kollaErbjudande()) res.erbjud = true;
  S.dag++; d.fas = 'klar'; spara(); P.tillServern();
  M.oppna('kvall', res);
}
// Efter kvällsrutan: ny morgon
export function nyMorgon(){
  T.dag = null; T.agare = []; T.sk = null; C.modal = null; musik('morgon'); cam.y = 0; T.kam = null; spara();
  if(!S.guide.klar && S.guide.steg === GS.KVALL) guideSteg(GS.BYGG);
  if(godisKanSkicka() && stamgaster().length && S.tips.stam && S.tot.dagar >= 3) tips('godis', L(['New under Friends: send a friend a treat once a day, with a greeting from your best regular.', 'Nytt under Kompisar: skicka en godisbit till en kompis en gång om dagen, med en hälsning från din bästa stamgäst.']), 'sidVanner');   // s12
  if(inredOppen() && S.tips.stam) tips('inred', L(['New in Build: Decor. Wallpaper, floors, rugs and lamps for your lobby.', 'Nytt i Bygg: Inredning. Tapeter, golv, mattor och lampor till lobbyn.']), 'navBygg');   // s11
  if(promenadRedo() && S.tips.stam) tips('promenad', L(['Three dogs are waiting for the evening walk on the beach!', 'Tre hundar väntar på kvällspromenaden längs stranden!']), 'sidPromenad');   // s10
  if(S.guide.klar && !forbAntal() && S.tips.stam && forbLista().some((f) => f.n < f.tak && S.mynt >= f.pris)) tips('forb', L(['Improve your rooms for coins under Build. Every step makes the owners pay more!', 'Förbättra rummen för mynt under Bygg. Varje steg gör att ägarna betalar mer!']), 'navBygg');
  // K23: startpaketet en gång efter en bra dag, från pass 3, aldrig efter en dålig dag
  if(S.guide.klar && stamgaster().length && !S.tips.stam) tips('stam', L(['Happy dogs become regulars and come back on their own weekday. See them in Dogs.', 'Glada hundar blir stamgäster och kommer tillbaka på sin egen veckodag. Se dem under Hundar.']), 'navHundar');
}
export function avbrytDag(){ if(T.dag?.fas === 'dag'){ P.h('dag_avbruten', { dag: S.dag, t: Math.round(T.dag.t) }); C.modal = null; startaKvall(); } }

// =====================================================================================================================
// SKYLTEN ÖVERST, SNABBRADEN OCH BOTTENLISTEN
// =====================================================================================================================
function ritaHud(){
  const x = 6, y = C.st + 4, w = C.W - 12, h = 76;
  { const th = Math.ceil((topY() - 6) / 2); bild(G.tak(Math.ceil(C.W / 2), th), 0, (topY() - 6) - th * 2); }
  kn('hudBand', 0, 0, C.W, topY() - 6, () => {});
  bild(G.skylt(jamn(w / 2), h / 2), x, y);
  const dagNu = dagFas() === 'dag';
  if(dagNu){   // K8: under dagen sitter Paus uppe till vänster och stoppar klockan
    knapp('paus', x + 10, y + 8, 96, 36, L(['Pause', 'Paus']), () => { ljud('oppna'); M.oppna('paus'); spara(); }, { farg: 'brun', storlek: 14, ikon: 'klocka' });
    text(L(['Level {0}/10', 'Nivå {0}/10'], S.niva + 1), x + 116, y + 32, { storlek: 13, farg: '#f2e0b8', max: w - 116 - 150 });
  } else {
    text(L(['Level {0}/10', 'Nivå {0}/10'], S.niva + 1), x + 16, y + 28, { storlek: 13, farg: '#f2e0b8' });
    text(dagisNamn(), x + 16, y + 50, { storlek: 16, farg: FARG.ljus, skugga: FARG.mork, max: w * 0.42 });
  }
  const sh = T.studsH && C.t - T.studsH < 0.25 ? -2 : 0;
  const hx = dagNu ? x + 116 : x + 14, hy = dagNu ? y + 38 : y + 50;
  ikon('hjarta', hx, hy + sh); text(tal(S.hjartan), hx + 36, hy + 20 + sh, { storlek: 14, farg: FARG.ljus, skugga: FARG.mork });
  T.hudHjarta = { x: hx + 16, y: hy + 14 };
  // u5: stjärnan är gästernas betyg från senaste dagen, och det står vid siffran
  if(S.betyg){ ikon('stjarna', hx + 90, hy); const bw = text(S.betyg.toFixed(1).replace('.', L(['.', ','])), hx + 126, hy + 20, { storlek: 14, farg: FARG.guld, skugga: FARG.mork });
    text(L(['rating', 'i betyg']), hx + 130 + bw, hy + 20, { storlek: 12, farg: '#f2e0b8', max: Math.max(30, (dagNu ? C.W - 14 : x + w - 108) - (hx + 130 + bw)) }); }
  const studs = T.studs && C.t - T.studs < 0.25 ? -2 : 0, mtxt = tal(S.mynt), mw = bredd(mtxt, 17);
  const mx = x + w - 112 - mw;
  ikon('mynt', mx, y + 8 + studs); text(mtxt, mx + 36, y + 32 + studs, { storlek: 17, farg: FARG.ljus, skugga: FARG.mork });
  T.hudMynt = { x: mx + 16, y: y + 24 };
  kn('hudMynt', mx - 4, y + 4, mw + 44, 38, () => { ljud('oppna'); M.oppna('butik', { plats: 'mynt' }); });
  // K8: menyn (alla inställningar) uppe till höger, utom under dagen då Paus har den
  if(!dagNu) knapp('meny', x + w - 104, y + 38, 96, 34, L(['Menu', 'Meny']), () => { ljud('oppna'); M.oppna('meny'); }, { farg: 'brun', storlek: 14, ikon: 'meny' });
  const gy = y + h + 4;
  if(dagFas() === 'morgon'){
    // målraden: nästa mål med stapel (K10)
    const mal = D.NIVAER[S.niva].mal.find((m) => { const [a, b] = malVarde(m); return a < b; });
    panel(x, gy, jamn(w), 34, 'gron');
    if(nivaKlar()){ const pul = Math.sin(C.t * 6) > 0; ikon('stjarna', x + 4, gy + 1); text(L(['All goals done! Tap for the next level', 'Alla mål klara! Tryck för nästa nivå']), x + 40, gy + 23, { storlek: 14, farg: pul ? '#fff4a8' : FARG.ljus, skugga: '#28582e', max: w - 50 }); }
    else if(mal){ const [a, b] = malVarde(mal), st = `${tal(Math.min(a, b))}/${tal(b)}`, sw = bredd(st, 13), mx2 = jamn(x + w - 10 - sw - 10 - 50);   // u5: stapeln till vänster om siffrorna
      ikon('pil', x + 4, gy + 1); text(L(['Next: {0}', 'Nästa: {0}'], malText(mal)), x + 40, gy + 23, { storlek: 14, farg: FARG.ljus, max: mx2 - 8 - (x + 40) });
      matare(mx2, gy + 12, 50, 10, a / b, 'gul'); text(st, x + w - 10, gy + 23, { just: 'right', storlek: 13, farg: FARG.ljus }); }
    else { ikon('stjarna', x + 4, gy + 1); text(L(['Tassbo Grand is complete!', 'Tassbo Grand är klart!']), x + 40, gy + 23, { storlek: 14, farg: FARG.ljus }); }
    kn('malrad', x, gy, w, 34, () => { ljud('oppna'); if(nivaKlar()) nastaNiva(); else M.oppna('mal'); });
    // snabbraden
    const ry = gy + 42, d = 40, lista = [
      ['sidGava', 'gava', L(['Gift', 'Gåva']), gavaKlar(), () => M.oppna('gava')],
      ['sidUppdrag', 'uppdrag', L(['Tasks', 'Uppdrag']), uppdragKlart() > 0, () => M.oppna('uppdrag')],
      ['sidMal', 'stjarna', L(['Goals', 'Mål']), nivaKlar(), () => M.oppna('mal')],
      // s12: prick när dagens godisbit inte är skickad (för den som har kompisar eller har fått en kod)
      ['sidVanner', 'kompisar', L(['Friends', 'Kompisar']), godisKanSkicka() && !!(S.halsningar?.length || P.vanner.cachad()?.vanner?.length), () => M.oppna('kompisar')],
    ];
    // s2: under ett tema (julveckan) en egen knapp för dagens temagåva, direkt efter Gåva
    if(T.tema) lista.splice(1, 0, ['sidTema', D.TEMAN[T.tema].ikon, L(D.TEMAN[T.tema].gava), temaGavaKlar() || passRedo(), () => M.oppna('julklapp')]);
    // p8: utanför temaveckan har säsongspasset samma plats (under temaveckan nås det från temagåvan)
    else if(passNu() && S.guide.klar) lista.splice(1, 0, ['sidPass', 'pass', L(['Pass', 'Pass']), passRedo(), () => M.oppna('pass')]);
    // u5: knappen heter efter det den säljer, och tiden som är kvar står i en röd lapp på ikonen (ingen prick)
    if(startpaketAktivt() && !T.erbKnapp && erbjTa('valpkorg')){ T.erbKnapp = true; P.h('erbjudande_visat', { kop: 'valpkorg', plats: 'knapp' }); }   // p1: knappen syns (en gång per speltillfälle)
    // s7: hundutställningen på lördagar (prick tills hunden är anmäld)
    if(utstIdag() || (S.utst && !S.utst.hamtad)) lista.push(['sidUtst', 'pokal', L(['Dog show', 'Utställning']), !utstGjord(), () => M.oppna(S.utst && (utstGjord() || !S.utst.hamtad) ? 'utstBedom' : 'utst')]);
    // s10: kvällspromenaden när dagiset har stängt för dagen (prick tills den är gjord)
    if(promenadRedo()) lista.push(['sidPromenad', 'koppel', L(['Walk', 'Promenad']), true, () => M.oppna('promenad')]);
    if(startpaketAktivt() && T.erb === 'valpkorg') lista.push(['sidErbjudande', 'kop_valpkorg', L(D.KOP.valpkorg.namn), false, () => M.oppna('erbjudande'), tidKort((S.startpaket.visad + 72 * 3600e3 - Date.now()) / 1000)]);
    // fler än sex knappar: Mål går bort ur raden (målraden ovanför öppnar samma sak)
    if(lista.length > 6) lista.splice(lista.findIndex(([id]) => id === 'sidMal'), 1);
    const gap = (C.W - lista.length * d) / (lista.length + 1);
    lista.forEach(([id, ik, et, prick, fn, lapp], i) => { const bx = Math.round(gap + i * (d + gap)); rundKnapp(id, bx, ry, d, 'vit', ik, et, () => { ljud('oppna'); fn(); }, { prick, etikettStorlek: lista.length > 5 ? 11 : 13, etikettMax: Math.floor(i === lista.length - 1 ? Math.min(2 * (C.W - 4 - bx - d / 2), d + 2 * gap - 8) : d + gap - 2) });
      if(lapp){ const lw = jamn(bredd(lapp, 11) + 10), lx = jamn(Math.min(C.W - lw - 2, bx + d - lw / 2 + 4)); g.fillStyle = FARG.mork; g.fillRect(lx - 2, ry - 8, lw + 4, 20); g.fillStyle = FARG.rod; g.fillRect(lx, ry - 6, lw, 16);
        text(lapp, lx + lw / 2, ry + 6, { just: 'center', storlek: 11, farg: FARG.ljus }); } });
  } else {
    // klockan under dagen: 07–18 med stapel, och hur många som är nöjda
    const d = T.dag, kt = klockT(), tim = D.DAG.oppnar + (D.DAG.stanger - D.DAG.oppnar) * Math.min(1, kt / D.DAG.sek);
    panel(x, gy, jamn(w), 34, 'gron');
    ikon(kvallAndel() < 0.5 ? 'sol' : 'kvall', x + 4, gy + 1);
    text(`${pad(Math.floor(tim))}:${pad(Math.floor((tim % 1) * 6) * 10)}`, x + 40, gy + 23, { storlek: 15, farg: FARG.ljus });
    matare(x + 96, gy + 12, w - 230, 10, Math.min(1, kt / D.DAG.sek), 'gul');
    const nojda = d.gaster.filter((q) => q.inne && !q.behov.length).length;
    text(L(['{0}/{1} happy', '{0}/{1} nöjda'], nojda, d.gaster.length), x + w - 10, gy + 23, { just: 'right', storlek: 13, farg: FARG.ljus });
    if(d.fart > 1 && d.fas === 'dag') text('▶▶', x + 96 + (w - 230) / 2, gy + 10, { just: 'center', storlek: 12, farg: FARG.guld });
  }
}
const tidKort = (s) => { const h = Math.floor(s / 3600); return h >= 1 ? L(['{0} h', '{0} h'], h) : L(['{0} min', '{0} min'], Math.max(1, Math.floor(s / 60))); };
export const startpaketAktivt = () => S.startpaket.visad && !S.kop.valpkorg && !S.kop.tassbo && Date.now() < S.startpaket.visad + 72 * 3600e3;
function ritaBricka(){
  const h = 92 + C.sb, y = C.H - h;
  bild(G.bricka(Math.ceil(C.W / 2), Math.ceil(h / 2)), 0, y);
  kn('brickaBand', 0, y, C.W, h, () => {});   // tryck mellan knapparna går inte igenom till dagiset
  const d = 52, gap = (C.W - 5 * d) / 6, fas = dagFas();
  const mitt = fas === 'morgon' ? ['navOppna', 'dorr', 'gul', L(['Open', 'Öppna']), () => oppnaDagen()]
    : fas === 'dag' ? ['navGodis', 'godis', 'gul', L(['Treat {0}', 'Godis {0}'], godisKvar()), () => geGodis()]
    : ['navSnabb', 'skjut', 'gul', L(['Faster', 'Snabbare']), () => { if(T.dag) T.dag.snabb = !T.dag.snabb; }];
  const nav = [['navHundar', 'hund', 'brun', L(['Dogs', 'Hundar']), () => M.oppna('hundbok')], ['navBygg', 'bygg', 'gron', L(['Build', 'Bygg']), () => M.oppna('bygg')],
    mitt, ['navGarderob', 'garderob', 'bla', L(['Wardrobe', 'Garderob']), () => M.oppna('garderob')], ['navButik', 'butik', 'rod', L(['Shop', 'Butik']), () => M.oppna('butik', { plats: 'nav' })]];
  nav.forEach(([id, ik, f, et, fn], i) => { const stor = i === 2, dd = stor ? 60 : d, xx = Math.round(gap + i * (d + gap)) - (stor ? 4 : 0);
    rundKnapp(id, xx, y + (stor ? 2 : 8), dd, f, ik, et, () => { ljud('oppna'); fn(); },
      // u5: prick bara där något nytt väntar (Öppna har ingen, och erbjudandet har sin egen knapp i stället för Butik)
      { prick: (id === 'navBygg' && kanBygga() && fas !== 'dag') || (id === 'navHundar' && garderobNy()) }); });
}
const garderobNy = () => !!S.garderobErbjuden && !S.tips.garderobSedd && S.guide.klar && S.sessioner >= 2 && !S.kop.garderob && !S.kop.tassbo;
export const kanBygga = () => D.STATIONORDNING.some((id) => stationOppen(id) && !byggerNu(id) && nastaPris(id) != null && S.mynt >= nastaPris(id)) || forbLista().some((f) => f.n < f.tak && S.mynt >= f.pris);

// =====================================================================================================================
// GUIDEN: spelaren gör varje steg (1c, K14, K15)
// =====================================================================================================================
// 0 dra Bella till matskålen · 1 Otto till rastgården · 2 Kasper till badkaret · 3 vänta på kvällen ·
// 4 hämta betalningen · 5 bygg en matskål till · 6 hämta dagens gåva
const GS = { BELLA: 0, OTTO: 1, KASPER: 2, VANTA: 3, KVALL: 4, BYGG: 5, GAVA: 6 };
export function guideStart(){
  S.guide = { steg: GS.BELLA, klar: false }; S.dag = 1; T.dag = null; T.agare = []; C.modal = null; cam.y = 0; T.kam = null;
  if(S.mynt < 150) S.mynt = 150;
  P.h('guide_steg_0'); spara(); oppnaDagen();
}
function guideAvsluta(hoppa = false){
  S.guide.klar = true;
  if(!S.introKlar){ S.introKlar = true; P.h('intro_klar', { hoppade: hoppa ? 1 : 0 }); }
  spara();
  if(P.kanFraga()){ ko('notis'); T.koVanta = C.t + 1.5; }   // m9: notisfrågan 1,5 s efter gåvan, så att mynten hinner fram
  setTimeout(() => tips('oppna', L(['Tap Open to start a new day. More dogs come every day!', 'Tryck på Öppna för att starta en ny dag. Fler hundar kommer varje dag!']), 'navOppna'), 1200);
}
export function guideHoppa(){ ljud('klick'); if(T.dag?.guide && T.dag.fas === 'dag'){ T.dag.guide = false; } guideAvsluta(true); }
function guideSteg(n){ S.guide.steg = n; P.h('guide_steg_' + n); spara(); }
function guideHandling(typ, gs){
  if(S.guide.klar) return;
  const n = S.guide.steg, namn = gs?.hund?.namn;
  if(typ === 'skicka' && n === GS.BELLA && namn === 'Bella') guideSteg(GS.OTTO);
  else if(typ === 'skicka' && n === GS.OTTO && namn === 'Otto') guideSteg(GS.KASPER);
  else if(typ === 'skicka' && n === GS.KASPER && namn === 'Kasper') guideSteg(GS.VANTA);
  else if(typ === 'kvall' && n <= GS.VANTA) guideSteg(GS.KVALL);
  else if(typ === 'bygg' && n === GS.BYGG) guideSteg(GS.GAVA);
}
// Vad guiden pekar på just nu: { id: RegExp för tryckytan, text, drag?, liten? }
function guideMal(){
  if(S.guide.klar) return null;
  const n = S.guide.steg;
  if(C.modal && !['kvall', 'gava', 'bygg'].includes(C.modal.typ)) return null;
  const peka = (hundNamn, st, txt) => { const gs = T.dag?.gaster.find((q) => q.hund.namn === hundNamn);
    if(!gs || !gs.inne || (gs.mal && Math.hypot(gs.mal.x - gs.x, gs.mal.y - gs.y) > 2)) return { text: txt, ingen: true };
    return T.val === gs.id || T.drag?.gid === gs.id ? { id: new RegExp('^st_' + st + '$'), text: txt, drag: true } : { id: new RegExp('^hund_' + hundNamn + '$'), text: txt, drag: true, mal2: 'st_' + st }; };
  if(n === GS.BELLA) return peka('Bella', 'mat', L(['Welcome to {0}, your dog daycare in the old stable! Bella is hungry. Drag her to the food bowls, or tap her and then the bowls.', 'Välkommen till {0}, ditt hunddagis i det gamla stallet! Bella är hungrig. Dra henne till matskålarna, eller tryck på henne och sedan på skålarna.'], D.DAGISNAMN));
  if(n === GS.OTTO) return peka('Otto', 'rast', L(['Otto wants to play. Drag him to the play yard.', 'Otto vill leka. Dra honom till rastgården.']));
  if(n === GS.KASPER) return peka('Kasper', 'bad', L(['Kasper is muddy! Drag him to the bathtub.', 'Kasper är lerig! Dra honom till badkaret.']));
  if(n === GS.VANTA) return { text: L(['Lovely! Each dog shows what it needs in a bubble. When all are happy, evening comes.', 'Fint! Varje hund visar vad den behöver i en bubbla. När alla är nöjda blir det kväll.']), ingen: true, liten: true };
  if(n === GS.KVALL){ if(C.modal?.typ === 'kvall') return { id: /^kvallHamta$/, hal: 'ruta', text: L(['Happy dogs pay more, and the owners left a tip. Collect it!', 'Glada hundar betalar mer, och ägarna lämnade dricks. Hämta den!']), liten: true };
    return { text: L(['The owners are coming to pick up their dogs…', 'Ägarna kommer och hämtar sina hundar…']), ingen: true, liten: true }; }
  if(n === GS.BYGG){ if(C.modal?.typ === 'bygg') return { id: /^bygg_mat_k$/, text: L(['A second food bowl lets two dogs eat at once. Build it!', 'En matskål till låter två hundar äta samtidigt. Bygg den!']), liten: true };
    return { id: /^navBygg$/, text: L(['More dogs come every day. Tap Build!', 'Fler hundar kommer varje dag. Tryck på Bygg!']) }; }
  if(n === GS.GAVA){ if(!gavaKlar()){ guideAvsluta(); return null; }
    if(C.modal?.typ === 'gava') return { id: /^gavaTa$/, text: L(['Tap Collect.', 'Tryck på Hämta.']), liten: true };
    if(C.modal) return null;
    return { id: /^sidGava$/, text: L(['A gift waits for you every day. Tap Gift!', 'En gåva väntar på dig varje dag. Tryck på Gåva!']) }; }
  return null;
}
function ritaGuide(){
  const m = guideMal(); if(!m) return;
  const mal = m.id ? C.KN.filter((k) => m.id.test(k.id)).pop() : null;
  const mal2 = m.mal2 ? C.KN.filter((k) => k.id === m.mal2).pop() : null;
  const skak = T.skak && C.t - T.skak < 0.35 ? Math.round(Math.sin((C.t - T.skak) * 50) * 3) * 2 : 0;
  if(!m.ingen){
    g.fillStyle = 'rgba(42,28,30,0.55)';
    if(mal){ const pad = 6, x = mal.x - pad + skak, y = mal.y - pad, w = mal.w + pad * 2, h = mal.h + pad * 2;
      // m7: i kvällsrutan lyses hela rutan upp (stjärnorna, hundarna och lönen), och ramen pulserar runt knappen
      const hal = m.hal ? C.KN.filter((k) => k.id === m.hal).pop() : null;
      g.beginPath(); g.rect(0, 0, C.W, C.H); if(hal) g.rect(hal.x + hal.w, hal.y, -hal.w, hal.h); else g.rect(x + w, y, -w, h);
      if(mal2){ g.rect(mal2.x + mal2.w + 4 + skak, mal2.y - 4, -mal2.w - 8, mal2.h + 8); }
      g.fill('evenodd');
      g.strokeStyle = skak ? '#e8604c' : Math.sin(C.t * 8) > 0 ? '#f6d050' : '#fff8ec'; g.lineWidth = 4; g.strokeRect(x, y, w, h);
      if(mal2){ g.strokeStyle = skak ? '#e8604c' : '#a8d65a'; g.strokeRect(mal2.x - 4 + skak, mal2.y - 4, mal2.w + 8, mal2.h + 8);
        // handen visar draget: från hunden till stationen
        const k = ((C.t - (T.handT || 0)) * 0.7) % 1, e = k * k * (3 - 2 * k), hx = mal.x + mal.w / 2 + (mal2.x + mal2.w / 2 - mal.x - mal.w / 2) * e, hy = mal.y + mal.h / 2 + (mal2.y + mal2.h / 2 - mal.y - mal.h / 2) * e;
        g.globalAlpha = k > 0.85 ? (1 - k) / 0.15 : 1; bild(G.hand(k < 0.1 ? 1 : 0), hx - 8, hy - 4); g.globalAlpha = 1; }
      else { const hc = G.hand(Math.floor(C.t * 3) % 2); bild(hc, x + w / 2 - 8, y + h + 2 + Math.round(Math.sin(C.t * 6) * 2) * 2); }
    } else g.fillRect(0, 0, C.W, C.H);
  }
  // textrutan (K5): på motsatt sida om målet, aldrig över det
  const tw = C.W - 32, st = 15, rad = radbryt(m.text, tw - 92, st), bh = Math.max(m.liten ? 96 : 112, rad.length * 20 + 70);
  const golv = C.H - C.sb - 104;
  const mitt = mal ? (mal2 ? Math.max(mal.y + mal.h, mal2.y + mal2.h) : mal.y + mal.h / 2) : 0;
  let by = !mal ? (m.ingen ? golv - bh : C.H * 0.4) : (mitt > C.H / 2 ? Math.max(C.st + 8, Math.min(mal.y, mal2 ? mal2.y : 1e4) - bh - 30) : Math.min(golv - bh, mitt + 44));
  if(mal2 && by + bh > Math.min(mal.y, mal2.y) && by < Math.max(mal.y + mal.h, mal2.y + mal2.h)) by = golv - bh + 96;   // aldrig över hunden eller stationen
  // u3: när målet ligger i kvällsrutan eller gåvorutan lägger sig guiden ovanför rutan (eller under den om det inte
  // finns plats), så att hundarnas betalning och dag 1–7 syns medan guiden pratar om dem
  const ruta = C.modal && ['kvall', 'gava'].includes(C.modal.typ) ? C.KN.find((k) => k.id === 'ruta') : null;
  if(ruta){ by = C.st + 8; if(by + bh > ruta.y - 4 && ruta.y + ruta.h + 8 + bh <= C.H - C.sb) by = ruta.y + ruta.h + 8; }
  const bx = 16; by = jamn(by);
  panel(bx, by, jamn(tw), jamn(bh), 'papper');
  bild(G.agarePortratt(), bx + 10, by + 12);
  stycke(m.text, bx + 70, by + 28, tw - 92, { storlek: st, rad: 20 });
  // K7: «Hoppa över» är en riktig knapp i bubblans hörn
  knapp('ghoppa', bx + tw - 132, by + bh - 50, 120, 40, L(['Skip guide', 'Hoppa över']), guideHoppa, { farg: 'vit', storlek: 13 });
}
function guideTillater(k){
  const m = guideMal(); if(!m) return true;
  if(k && (k.id === 'ghoppa' || k.id === 'uttoning')) return true;   // a8: tryck under en ruta som tonas ut gör inget
  if(m.ingen) return !k || !/^nav|^sid|^malrad|^meny|^paus|^hudMynt/.test(k.id);   // medan hundarna jobbar går det att trycka på dem
  if(m.drag && k && (k.id.startsWith('hund_') || k.id.startsWith('st_'))) return m.id.test(k.id) || (m.mal2 && k.id === m.mal2);
  return !!(k && m.id && m.id.test(k.id));
}

// ---------- tryck och drag ----------
let ned = null;
cv.addEventListener('pointerdown', (e) => {
  ljudStart(); const x = e.clientX, y = e.clientY, k = traff(x, y);
  ned = { x, y, x0: x, y0: y, k, drag: false, camY: cam.y };
  if(C.modal && M.skrollStart?.(x, y)) ned.skroll = true;
  C.tryck = k && !ned.skroll ? k : null;
});
cv.addEventListener('pointermove', (e) => {
  if(!ned) return; const x = e.clientX, y = e.clientY;
  if(!ned.drag && Math.hypot(x - ned.x0, y - ned.y0) > 9){ ned.drag = true; C.tryck = null;
    // dra en hund: bara en hund som väntar i lobbyn
    if(!C.modal && ned.k?.gid != null && T.dag?.fas === 'dag'){ const m = guideMal(); if(!m || guideTillater(ned.k)){ T.drag = { gid: ned.k.gid, x, y }; T.val = null; ljud('voff'); } } }
  if(!ned.drag) return;
  if(T.drag){ T.drag.x = x; T.drag.y = y;
    // nära kanten rullar dagiset med
    if(y > botY() - 30) { T.kam = null; cam.y += 6; klampa(); } else if(y < topY() + 30){ T.kam = null; cam.y -= 6; klampa(); } return; }
  if(ned.skroll) M.skroll?.(y - ned.y0);
  else if(!C.modal){ T.kam = null; cam.y = ned.camY - (y - ned.y0); klampa(); }
  ned.x = x; ned.y = y;
});
const slapp = (e) => {
  if(!ned) return; const x = e.clientX, y = e.clientY, v = ned; ned = null; C.tryck = null;
  if(T.drag){ const gs = gast(T.drag.gid); const k = traff(x, y); let ok = false;
    if(gs && k && k.id.startsWith('st_')){ const id = k.id.slice(3); if(guideTillater(k)) ok = skicka(gs, id); else { ljud('nej'); T.skak = C.t; } }
    if(!ok && gs){ gs.x = x; gs.y = y + 26 + cam.y - topY(); tillLobby(gs); }
    T.drag = null; return; }
  if(v.skroll){ M.skrollSlut?.(); if(v.drag) return; }
  if(v.drag) return;
  const k = traff(x, y);
  if(!guideTillater(k)){ ljud('nej'); T.skak = C.t; return; }
  if(k){ k.fn(x, y); return; }
  if(C.modal) M.utanfor?.(x, y);
  else if(T.val != null){ T.val = null; ljud('klick'); }
};
cv.addEventListener('pointerup', slapp);
cv.addEventListener('pointercancel', () => { if(T.drag){ const gs = gast(T.drag.gid); if(gs) tillLobby(gs); } ned = null; C.tryck = null; T.drag = null; });
cv.addEventListener('wheel', (e) => { if(C.modal) M.skroll?.(-e.deltaY, true); else { T.kam = null; cam.y += e.deltaY; klampa(); } }, { passive: true });

// ---------- erbjudandet (K23) ----------
function kollaErbjudande(){
  if(S.kop.valpkorg || S.kop.tassbo || S.startpaket.visad || S.sessioner < 3 || !S.guide.klar || !erbjTa('valpkorg')) return false;
  S.startpaket.visad = Date.now(); spara(); return true;   // erbjudande_visat skickas när kvällsrutan ritar raden (p1)
}

// ---------- köpen ----------
function geSovplats(){ if(!S.st.sov) S.st.sov = { n: 1 }; else if(S.st.sov.n < D.STATIONER.sov.max) S.st.sov.n++; else mynt(1000, 'kop'); }
function geSpa(){ for(const id of ['fon', 'pool']) if(!S.st[id]) S.st[id] = { n: 1 }; }
function geAllaKlader(){ for(const t of D.KLADORDNING) for(const f of D.FARGORDNING) S.klader[t + ':' + f] = true; }
const KOPGE = {
  ge(k){ const d = D.KOP[k]; if(!d) return false;
    if(d.once) S.kop[k] = true;
    if(k === 'tassbo'){ mynt(30000, 'kop'); geSpa(); geAllaKlader(); S.kop.skotare = true; S.kop.spa = true; S.kop.garderob = true; }
    if(k === 'spa') geSpa();
    if(k === 'garderob') geAllaKlader();
    if(k === 'valpkorg'){ mynt(2000, 'kop'); geSovplats(); S.klader['halsband:rosa'] = true; const b = S.hundar.find((h) => h.namn === 'Bella'); if(b) b.klad.halsband = 'rosa'; }
    if(k === 'kakburk') mynt(5000, 'kop');
    // p7: Julkorgen – guldtomteluvan och polkagrishalsduken i Garderobens julflik, granen i lobbyn (går att ta bort i Inredning)
    if(k === 'sasongspass') passKop();
    if(k === 'julkorg'){ mynt(2000, 'kop'); S.klader['luva:guld'] = true; S.klader['halsduk:polka'] = true; inred().gran = 'jul';
      toast(L(['New in the Wardrobe: the golden Santa hat and the candy cane scarf!', 'Nytt i Garderoben: guldtomteluvan och polkagrishalsduken!']), 'garderob'); }
    if(k === 'godis'){ mynt(1500, 'kop'); S.godisExtra = (S.godisExtra | 0) + 10; }
    spara(); fest(); ljud('kop'); flyg(C.W / 2, C.H / 2, 'mynt', 0, 8); return true; },
  harTx: (id) => S.tx.includes(id), sparaTx: (id) => { S.tx = [...S.tx.slice(-80), id]; spara(); }, agt: (k) => !!S.kop[k],
};
P.kopKopplingar(KOPGE);

// ---------- huvudloopen ----------
let sist = performance.now(), sparTid = 0;
function loop(nu){
  const dt = Math.min(0.1, (nu - sist) / 1000); sist = nu; C.t += dt;
  dagen(); const ms = Date.now();
  if(C.t - (T.temaT ?? -9) > 1){ T.temaT = C.t; temaTick(); kollaNatt(); kollaUtst(); }
  if(!document.hidden){ byggTick(ms); dagTick(dt); }
  for(const f of T.fx) f.t += dt; T.fx = T.fx.filter((f) => f.t < (f.liv || 1.4));
  sparTid += dt; if(sparTid > 5){ sparTid = 0; spara(); }
  g.setTransform(C.dpr, 0, 0, C.dpr, 0, 0); g.imageSmoothingEnabled = false;
  C.KN.length = 0; C.tipsRekt = null;
  ritaDagis(dt); ritaHud(); ritaBricka();
  M.ritaUt();   // a8: rutan som just stängdes tonas ut
  if(C.modal) M.rita(dt);
  ritaTips();
  ritaGuide();
  ritaOvanpa(dt);
  ritaToast(dt);
  koTick();
  requestAnimationFrame(loop);
}

// ---------- start ----------
storlekar();
S.sessioner++; dagen(); temaTick();
P.startaStats(befintlig);
M.init({ spara, flyg, fest, mynt, betala, byggStart, nyHund, hund, malVarde, malText, malKlara, nivaKlar, nastaNiva, dagisNamn, uppdragVarde,
  guideStart, guideHoppa, startpaketAktivt, stationKlar, stationOppen, platser, totalPlatser, byggerNu, nastaPris, nastaTid, stamgaster, maxVanskap,
  vanskapSumma, antalRaser, tricks, dagStr, ko, tips, nyMorgon, avbrytDag, oppnaDagen, betalning, godisKvar, hundBild, portratt, kladd, hex, antalGaster, harSkotare,
  temaGavaKlar, temaGava, hamtaTemaGava, temaDag, temaDagar, raknaUppdrag, hamtaTillbaka, hamtaNatt,
  idagStr, utstIdag, utstGjord, utstPoang, utstAnmal, utstHamta, promenadHundar, promenadKlar, inred, inredOppen, inredAger, inredVal,
  forbLista, forbAntal, forbattra, erbjTa, erbjFritt, godisKanSkicka, bastaStamgast, godisKod, godisTaEmot, sasong, passNu, passNiva, passKan, passRedo, passKanKopas, passHamta, passTassar, julkorgTid });
P.startaButik(() => {});
P.startaNotiser({ lage: () => { const imorgon = (new Date().getDay() + 1) % 7, st = stamgaster().find((h) => h.veckodag === imorgon);
  const b = Object.entries(S.bygger).sort((x, y) => x[1].klar - y[1].klar)[0];
  const nt = S.natt?.lista.map((x) => x.namn) || [];   // s4: morgonnotisen säger att övernattningsgästen har sovit gott
  return { stam: st ? st.namn : null, natt: nt.length > 1 ? L(['{0} and {1}', '{0} och {1}'], nt[0], nt[1]) : nt[0] || null, n: antalGaster(), promenad: promenadRedo(), bygg: b ? { namn: L(D.STATIONER[b[0]].namn), t: b[1].klar } : null }; },
  serverInfo: () => ({ stjarnor: S.niva + 1, svit: S.gava.svit | 0, idag: S.du?.st.hundar | 0 }), oppnad: () => {} });
P.startaUppdatering();
// s5 (1.0.1): Game Center – tyst inloggning när guiden och notisfrågan är klara, sedan topplistor och prestationer ur
// sparfilen. Id:na (utan puppyhotel.) står i app/gamecenter.json. Gör ingenting på webben eller i 1.0 (inget plugin).
P.startaGC(() => ({
  redo: S.guide.klar && C.modal?.typ !== 'notis' && !T.ko.some((k) => k.typ === 'notis'),
  mal: { forsta_dagen: [S.tot.dagar, 1], forsta_stamgasten: [stamgaster().length, 1], forsta_perfekta: [S.tot.perfekt, 1], perfekt_10: [S.tot.perfekt, 10],
    hundar_100: [S.tot.hundar, 100], bad_100: [S.tot.bad, 100], hundhotellet: [S.niva + 1, 5], hundboken: [antalRaser(), D.RASORDNING.length],
    vanner_5: [S.hundar.filter((h) => h.stamgast && (h.vanskap | 0) >= 5).length, 5], tassbo_grand: [S.niva + 1, D.NIVAER.length] },
  lb: { hundar: S.tot.hundar, perfekt_vecka: S.pv?.v === P.gcVecka() ? S.pv.n : 0 },
}));
if(!S.guide.klar) guideStart(); else kollaTillbaka(bortaSedan);
// p2: kommer appen tillbaka efter minst 30 min i bakgrunden räknas det som ett nytt speltillfälle (sessioner, egna rutor, erbjudandeknappen)
function aterkomst(sedan){
  if(!sedan) return false; kollaTillbaka(sedan);
  const min = Math.round((Date.now() - sedan) / 60000); if(min < 30) return false;
  S.sessioner++; autoRutor = 0; T.erbKnapp = false; T.erb = null; T.erbSkot = false; spara(); P.h('ny_session', { min, n: S.sessioner }); return true;
}
document.addEventListener('visibilitychange', () => { if(document.hidden){ T.dold = Date.now(); spara(); } else { dagen(); aterkomst(T.dold); T.dold = 0; } });
musik(T.dag ? 'dag' : 'morgon');
document.fonts?.load?.('16px Pix').catch(() => {});
requestAnimationFrame(loop);

// för testerna och skärmbilderna
window.SPEL = { forbattra, forbLista, erbjTa, S: () => S, T, C, kn: () => C.KN.map(({ id, x, y, w, h }) => ({ id, x, y, w, h })),
  guideMal: () => { const m = guideMal(); if(!m) return null; const k = m.id ? C.KN.filter((q) => m.id.test(q.id)).pop() : null; return { text: m.text, drag: !!m.drag, ingen: !!m.ingen, mal: k ? { id: k.id, x: k.x, y: k.y, w: k.w, h: k.h } : null, mal2: m.mal2 || null }; },
  cam, nastaNiva, guideStart, kollaTillbaka, aterkomst, datum: (d) => { testDatum = d || null; T.temaT = -9; temaTick(); return T.tema; }, oppna: (...a) => M.oppna(...a), oppnaDagen, skicka: (namn, id) => { const gs = T.dag?.gaster.find((q) => q.hund.namn === namn) || T.dag?.gaster.find((q) => q.id === namn); return skicka(gs, id); },
  utstAnmal, utstPoang, utstIdag, promenadRedo, passTassar, passNu, geKop: (k) => KOPGE.ge(k), inredVal, godisKod, godisTaEmot, godisKanSkicka, halsning: H,
  spara, notiser: () => P.notisPlan(), rastLeksak, nyHund, rasordning: () => D.RASORDNING.slice(), betalning: (id) => betalning(T.dag.gaster.find((q) => q.id === id)), tricks: (id) => tricks(hund(id)), mynt: (n) => mynt(n), startaKvall: () => startaKvall(), gaster: () => (T.dag?.gaster || []).map((q) => ({ id: q.id, namn: q.hund.namn, behov: q.behov.slice(), inne: q.inne, st: q.paStation, humor: Math.round(q.humor), vantarUte: !!q.vantarUte, kvar: q.kvar })) };
