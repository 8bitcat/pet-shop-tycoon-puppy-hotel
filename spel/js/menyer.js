// Menyerna och rutorna i Pet Shop Tycoon: Puppy Hotel. Två former: arket som glider upp nerifrån (listor med skroll)
// och den lilla rutan mitt på skärmen (belöningar, frågor). Allt i dagisets formspråk: papperslappar med trälist,
// runda och rundade knappar med läpp. Tryckytornas id används av guiden och testerna.
import * as G from './grafik.js';
import { L, LANG, LANGS, setLang, langName } from './i18n.js';
import * as D from './data.js';
import { C, FARG, kn, text, bredd, stycke, ikon, bild, bildFot, panel, rundKnapp, knapp, matare, toast, tal, tid, radbryt } from './ui.js';
import * as P from './plattform.js';
import { VERSION, APP_STORE_ID } from './config.js';
import { installning, harMusik, satt as sattLjud } from './ljud.js';

let F = {};
export function init(f){ F = f; }
const S = () => C.S;
const ljud = (n) => C.ljud(n);

export function oppna(typ, o = {}){
  C.modal = { sk: 0, skMax: 0, ...o, typ };
  if(typ === 'butik') P.butik(o.plats || 'meny');   // p1: butik_oppnad med fältet plats (stats8.butik), så att köpen får samma plats
  if(typ === 'garderob') P.h('garderob_oppnad');
  if(typ === 'kompisar') P.vanner.lista().then((l) => { if(C.modal?.typ === 'kompisar') C.modal.lista = l; }).catch(() => {});
}
export function stang(){ ljud('stang'); C.modal = null; }
// K23: inga köpknappar under första passet
const kopTillat = () => S().guide.klar && S().sessioner >= 2;
// p1: erbjudande_visat när raden eller rutan faktiskt syns (en gång per öppnad ruta), inte när spelaren trycker
const visat = (m, kop, plats) => { if(!m) return; m.visat = m.visat || {}; if(m.visat[kop]) return; m.visat[kop] = true; P.h('erbjudande_visat', { kop, plats }); };
async function kopa(k, plats){
  ljud('klick'); const r = await P.kop(k, plats);
  if(r === 'web') toast(L(['Purchases work in the iPhone app.', 'Köp fungerar i iPhone-appen.']), 'butik');
  else if(r === 'fel') toast(L(['The purchase did not go through.', 'Köpet gick inte igenom.']), 'butik');
  else if(r === 'vantar') toast(L(['Waiting for approval…', 'Väntar på godkännande…']), 'klocka');
  else if(r === 'agt') toast(L(['You already own it.', 'Det har du redan.']), 'ok');
  return r;
}
// priset i pengar syns där mynt används (Kakburken = 5 000 mynt), när köp är tillåtna
function myntPris(x, y, w){ if(!kopTillat()) return 0; text(L(['{0} coins = {1}', '{0} mynt = {1}'], tal(5000), P.prisText('kakburk')), x + w, y, { just: 'right', storlek: 12, farg: FARG.gra, max: w }); return 14; }
// Kläderna: gratis från start, upplåsta med vänskap (summan av alla stamgästers vänskap) eller med Garderoben
export const harKlad = (typ, f) => { const s = S(), n = D.kladLas(typ, f); if(D.TEMAKLAD[typ + ':' + f]) return !!s.klader[typ + ':' + f];   // temakläder: bara de man fått
  return !!(s.klader[typ + ':' + f] || s.kop.garderob || s.kop.tassbo || (n != null && F.vanskapSumma() >= n)); };
// s2: temaflikarna i Garderoben – ett tema som spelaren har fått kläder från (de blir kvar efter veckan)
const temaFlikar = () => [...D.TEMAORDNING, 'utst'].filter((id) => temaPlagg(id).some(([t, f]) => S().klader[t + ':' + f]));   // s7: utställningsrosetten sist
// s9: bilden för ett temaplagg (tomteluvan och julhalsduken har egna ikoner, temarosetterna och -halsbanden ritas i sin färg)
// och temats egna texter (uppdrag, gåva, Garderoben)
// p7/p8: Julkorgens guldtomteluva och polkagrishalsduk och säsongspassets tröjor och halsdukar ritas i sina färger
const kladBild = (t, f) => t === 'luva' ? (f === 'tomte' ? 'tomteluva' : G.kladIkon('luva', f)) : t === 'halsduk' ? (f === 'jul' ? 'julhalsduk' : G.kladIkon('halsduk', f)) : G.kladIkon(t, F.hex(f));
const kladIk = (t, f, x, y) => { const b = kladBild(t, f); if(typeof b === 'string') ikon(b, x, y); else bild(b, x, y); };
// s7: utställningsrosetten ligger i temafliken i Garderoben (som ett eget «tema») när en hund vunnit den
const temaDef = (id) => D.TEMAN[id] || (id === 'utst' ? D.UTST : null);
const temaTexter = (id) => (temaDef(id) || D.TEMAN.jul).texter;
// temats plagg: de som är gratis under veckan (klader) och de som kommer med ett köp (extra: Julkorgen p7, säsongspasset p8)
const temaPlagg = (id) => [...temaDef(id).klader, ...(temaDef(id).extra || [])];
// p7: Julkorgen säljs under julveckan, när App Store har köpet och köp är tillåtna (K23)
const saljJulkorg = () => F.julkorgTid() && kopTillat() && P.finns('julkorg') && !S().kop.julkorg;
// p7: en rad som säljer Julkorgen (temarutan, julklappen)
const julkorgRad = (m, x, y, w, plats) => { visat(m, 'julkorg', plats); rad(x, y, w, 62, 'kop_julkorg', L(D.KOP.julkorg.namn), L(['Golden Santa hat, scarf, tree, 2,000 coins', 'Guldtomteluva, halsduk, gran, 2 000 mynt']), P.prisText('julkorg'), async () => { if(await kopa('julkorg', plats) === 'ok') C.modal = null; }, { id: 'julkorg_' + plats, farg: 'gul', markerad: true, bryt: true }); };
// s12: hunden på ett hälsningskort (ur godiskoden) och vem det kom från (kompisens namn om koden finns i kompislistan)
const kortHund = (k) => { const F2 = Object.keys(D.FARGER), f = (i) => F2[i - 1] || null;
  return { namn: D.HUNDNAMN[k.namn] || L(['A regular', 'En stamgäst']), ras: Object.keys(D.RASER)[k.ras] || 'golden', v: k.v, vanskap: k.vanskap, klad: { rosett: f(k.rosett), halsband: f(k.halsband), troja: f(k.troja), luva: k.luva ? 'tomte' : null, halsduk: k.halsduk ? 'jul' : null } }; };
const kortFran = (k) => { if(!k.kod) return L(['A friend', 'En kompis']); const kod = String(k.avs).padStart(6, '0'), f = (P.vanner.cachad()?.vanner || []).find((q) => q.kod === kod);
  return f?.namn || L(['Friend {0}', 'Kompis {0}'], kod.replace(/(\d{3})(\d{3})/, '$1 $2')); };

// ---------- skroll i arken ----------
let skrollRegion = null;
export function skrollStart(x, y){ const r = skrollRegion; if(!r || !C.modal || x < r.x || y < r.y || x > r.x + r.w || y > r.y + r.h) return false; C.modal.sk0 = C.modal.sk; return true; }
export function skroll(dy, hjul = false){ const m = C.modal; if(!m) return; if(hjul){ m.sk = Math.max(0, Math.min(m.skMax, m.sk - dy)); return; } m.sk = Math.max(0, Math.min(m.skMax, (m.sk0 ?? m.sk) - dy)); }
export function skrollSlut(){ if(C.modal) C.modal.sk0 = null; }
export function utanfor(){ if(C.modal && !C.modal.las) stang(); }

// Arket: titel, ✕, flikar och en lista rader {h, rita(x, y, w)}
function ark(titel, ikonNamn, rader, o = {}){
  const m = C.modal, W = C.W, top = Math.max(C.st + 40, Math.round(C.H * (o.hog ? 0.1 : 0.2) / 2) * 2), h = C.H - top - 4;
  C.g.fillStyle = 'rgba(42,28,30,0.45)'; C.g.fillRect(0, 0, W, C.H);
  kn('bakgrund', 0, 0, W, top, () => stang());
  panel(6, top, Math.round((W - 12) / 2) * 2, Math.round(h / 2) * 2, 'papper');
  kn('ark', 6, top, W - 12, h, () => {});
  ikon(ikonNamn, 18, top + 10); text(titel, 56, top + 34, { storlek: 20, max: W - 130 });
  rundKnapp('stang', W - 60, top + 6, 44, 'vit', 'stang', '', () => stang());   // K7: ✕ uppe till höger, 44 pt
  let y0 = top + 58;
  if(o.flikar){ const fw = Math.floor((W - 36) / o.flikar.length);
    o.flikar.forEach(([id, namn], i) => { const akt = (m.flik || o.flikar[0][0]) === id; bild(G.flik(Math.round(fw / 2) - 1, 20, akt), 18 + i * fw, y0); text(namn, 18 + i * fw + fw / 2, y0 + 26, { just: 'center', storlek: 14, farg: akt ? FARG.text : FARG.gra, max: fw - 8 });
      kn('flik_' + id, 18 + i * fw, y0, fw, 40, () => { ljud('klick'); m.flik = id; m.sk = 0; }); });
    y0 += 46; }
  if(o.huvud){ y0 += o.huvud(18, y0, W - 36); }
  const regH = top + h - y0 - (o.fot ? o.fotH || 56 : 10) - C.sb * 0.6;
  skrollRegion = { x: 6, y: y0, w: W - 12, h: regH };
  const tot = rader.reduce((a, r) => a + r.h, 0); m.skMax = Math.max(0, tot - regH + 8);
  const g = C.g; g.save(); g.beginPath(); g.rect(6, y0, W - 12, regH); g.clip();
  let y = y0 - Math.round(m.sk / 2) * 2; const kn0 = C.KN.length;
  for(const r of rader){ if(y + r.h > y0 - 4 && y < y0 + regH + 4) r.rita(18, y, W - 36); y += r.h; }
  g.restore();
  // K6: en lista som fortsätter under kanten tonas ut och säger hur många rader som är kvar
  if(m.skMax > 0 && m.sk < m.skMax - 4){ const yb = y0 + regH; let kvar = 0, yy = y0 - m.sk; for(const r of rader){ if(yy + r.h / 2 > yb) kvar++; yy += r.h; }
    for(let i = 0; i < 3; i++){ g.fillStyle = `rgba(255,244,220,${0.35 + i * 0.3})`; g.fillRect(8, yb - 36 + i * 12, W - 16, 12); }
    if(kvar > 0){ const t = L(['{0} more', '{0} till'], kvar), tw = bredd(t, 13), px = Math.round((W / 2 - tw / 2 - 16) / 2) * 2; g.fillStyle = FARG.gra; for(let i = 0; i < 4; i++) g.fillRect(px + i * 2, yb - 16 + i * 2, 14 - i * 4, 2);
      text(t, W / 2 + 6, yb - 6, { just: 'center', storlek: 13, farg: FARG.gra }); } }
  for(let i = C.KN.length - 1; i >= kn0; i--){ const k = C.KN[i]; if(k.y + k.h / 2 < y0 || k.y + k.h / 2 > y0 + regH) C.KN.splice(i, 1); }
  if(o.fot) o.fot(18, top + h - (o.fotH || 56) - C.sb * 0.6, W - 36);
}
// Rutan mitt på skärmen
function ruta(titel, ikonNamn, rita, h, o = {}){
  const W = Math.min(C.W - 28, 362), x = Math.round((C.W - W) / 4) * 2, y = Math.max(C.st + 8, Math.round((C.H - h) / 4) * 2);
  C.g.fillStyle = 'rgba(42,28,30,0.55)'; C.g.fillRect(0, 0, C.W, C.H);
  kn('bakgrund', 0, 0, C.W, C.H, () => { if(!o.las) stang(); });
  panel(x, y, Math.round(W / 2) * 2, Math.round(h / 2) * 2, 'papper'); kn('ruta', x, y, W, h, () => {});
  if(ikonNamn) ikon(ikonNamn, x + 12, y + 10);
  text(titel, x + (ikonNamn ? 50 : 16), y + 34, { storlek: 20, max: W - (o.las ? 64 : 110) });
  if(!o.las) rundKnapp('stang', x + W - 54, y + 6, 44, 'vit', 'stang', '', () => stang());
  rita(x + 16, y + 58, W - 32, y + h);
}
// En listrad med ikon/bild, rubrik, underrad och en knapp till höger
function rad(x, y, w, h, ik, rubrik, under, knappText, fn, o = {}){
  if(o.bakgrund !== false){ C.g.fillStyle = o.markerad ? 'rgba(246,208,80,0.28)' : 'rgba(156,122,72,0.12)'; C.g.fillRect(x, y + 2, w, h - 4); }
  if(typeof ik === 'string') ikon(ik, x + 6, y + h / 2 - 16); else if(ik) bild(ik, x + 4, y + h / 2 - ik.height);
  const kw = knappText ? Math.max(84, Math.min(150, bredd(knappText, 14) + (o.knappIkon ? 56 : 24))) : 0, tx = x + (ik ? (typeof ik === 'string' ? 46 : ik.width * 2 + 12) : 10);
  // o.bryt: en lång underrad bryts på två rader i stället för att klippas (u6, u7)
  const um = x + w - tx - kw - 8, ur = under && o.bryt ? radbryt(under, um, 13).slice(0, 2) : null, tva = !!(ur && ur.length > 1);
  text(rubrik, tx, y + (under ? h / 2 - 3 - (tva ? 8 : 0) : h / 2 + 6), { storlek: 16, max: um, farg: o.av ? FARG.gra : FARG.text });
  if(tva) ur.forEach((r, i) => text(r, tx, y + h / 2 + 8 + i * 14, { storlek: 13, farg: o.underFarg || FARG.gra, max: um }));
  else if(under) text(under, tx, y + h / 2 + 15, { storlek: 13, farg: o.underFarg || FARG.gra, max: um });
  const bock = knappText === '✓';
  if(knappText) knapp(o.id ? o.id + '_k' : 'radk', x + w - kw, y + h / 2 - 21, kw, 42, bock ? '' : knappText, fn, { farg: o.farg || 'gron', av: o.knappAv, storlek: 14, ikon: bock ? 'ok' : o.knappIkon, nar: o.nar });
  else if(o.id) kn(o.id, x, y + 2, w, h - 4, fn || (() => {}));
}
const R = (h, rita) => ({ h, rita });
const hjartRad = (n, x, y) => { for(let i = 0; i < D.STAMGAST.maxVanskap; i++){ C.g.globalAlpha = i < n ? 1 : 0.25; bild(G.mini('hjarta'), x + i * 18, y); } C.g.globalAlpha = 1; };
const rasNamn = (h) => L(D.RASER[h.ras].namn);

export function rita(dt){
  const m = C.modal; if(!m) return;
  const f = TYPER[m.typ]; if(!f){ C.modal = null; return; }
  // K16: rutan glider upp och tonas in på 0,2 s
  if(m.t0 == null) m.t0 = C.t; const a = Math.min(1, (C.t - m.t0) / 0.2), e = 1 - (1 - a) * (1 - a);
  if(a < 1){ C.g.save(); C.g.globalAlpha = 0.35 + 0.65 * e; C.g.translate(0, Math.round((1 - e) * 12) * 2); f(m, dt); C.g.restore(); } else f(m, dt);
}

// a8/K16: en ruta som stängs (eller byts mot en annan) tonas ut och glider ner på 0,2 s, som när den öppnas. Under
// uttoningen är den bara en bild: dess knappar tas bort och en yta över hela skärmen tar emot trycken, så att inget
// går igenom till dagiset. Rutans egen kod ritar den med C.modal satt till den gamla rutan och får inte ändra den nya.
let sistM = null, utM = null;
export function ritaUt(){
  if(sistM && C.modal !== sistM && sistM.t0 != null) utM = { m: sistM, t0: C.t };
  sistM = C.modal;
  if(!utM) return;
  const a = (C.t - utM.t0) / 0.2, f = TYPER[utM.m.typ]; if(a >= 1 || !f){ utM = null; return; }
  const nu = C.modal, kn0 = C.KN.length, e = a * a, sr = skrollRegion;
  C.g.save(); C.g.globalAlpha = 1 - e; C.g.translate(0, Math.round(e * 6) * 2); C.modal = utM.m;
  try { f(utM.m, 0); } finally { C.modal = nu; C.g.restore(); C.KN.length = kn0; skrollRegion = sr; }
  kn('uttoning', 0, 0, C.W, C.H, () => {});
}
export const tonarUt = () => !!utM;

const TYPER = {
  // ---------- hundboken: stamgästerna och raserna ----------
  hundbok(m){
    const s = S(), flik = m.flik || 'stam', rader = [];
    if(flik === 'stam'){
      const l = F.stamgaster().sort((a, b) => (b.vanskap | 0) - (a.vanskap | 0));
      // K22: Garderoben visas där den behövs – när en stamgäst har nått vänskap 3
      if(m.garderobRad == null) m.garderobRad = !!s.garderobErbjuden && kopTillat() && !s.kop.garderob && !s.kop.tassbo && s.sessioner % 3 === 0 && F.erbjTa('garderob');   // vart tredje pass, så att platsen räcker till de andra erbjudandena
      if(m.garderobRad && !s.kop.garderob && !s.kop.tassbo) rader.push(R(78, (x, y, w) => { const h = F.hund(s.garderobErbjuden); s.tips.garderobSedd = true; visat(m, 'garderob', 'hundbok');   // pricken på Hundar släcks
        rad(x, y, w, 78, 'kop_garderob', L(D.KOP.garderob.namn), L(['{0} loves you! Dress up every regular.', '{0} älskar dig! Klä upp alla stamgäster.'], h ? h.namn : ''), P.prisText('garderob'), () => kopa('garderob', 'hundbok'), { id: 'bokGarderob', farg: 'gul', markerad: true, bryt: true }); }));
      if(!l.length) rader.push(R(110, (x, y, w) => stycke(L(['No regulars yet. A dog that goes home happy becomes a regular and comes back on its own weekday.', 'Inga stamgäster än. En hund som går hem glad blir stamgäst och kommer tillbaka på sin egen veckodag.']), x, y + 22, w, { storlek: 14, farg: FARG.gra, rad: 18 })));
      for(const h of l) rader.push(R(104, (x, y, w) => {
        rad(x, y, w, 84, F.portratt(h), h.namn, `${rasNamn(h)} · ${L(D.VECKODAG[h.veckodag] || D.VECKODAG[0])}`, L(['Dress up', 'Klä upp']), () => oppna('garderob', { id: h.id }), { id: 'bok_' + h.id, farg: 'bla' });
        hjartRad(h.vanskap | 0, x + 62, y + 62);
        // s6: tricken stamgästen kan, bredvid hjärtana
        const tr = F.tricks(h); if(tr.length) text(L(['Tricks: {0}', 'Trick: {0}'], tr.map((t) => L(D.TRICKS[t])).join(', ')), x + 62 + D.STAMGAST.maxVanskap * 18 + 6, y + 75, { storlek: 12, farg: FARG.gron, max: w - 74 - D.STAMGAST.maxVanskap * 18 });
        // s3: favoritleksaken på kortet (raden under hjärtana)
        C.g.fillStyle = 'rgba(156,122,72,0.12)'; C.g.fillRect(x, y + 82, w, 20);
        const lk = G.leksak(h.leksak, 0); bild(lk, x + 62, y + 92 - lk.height); text(L(D.LEKSAKER[h.leksak] || D.LEKSAKER.boll), x + 66 + lk.width * 2, y + 96, { storlek: 12, farg: FARG.gra, max: w - 76 - lk.width * 2 }); }));
    } else {
      const alla = D.RASORDNING.flatMap((r) => [0, 1].map((v) => [r, v])), kol = 3;
      rader.push(R(52, (x, y, w) => { text(L(['{0} of {1} dogs met', '{0} av {1} hundar träffade'], alla.filter(([r, v]) => s.raser[r]?.[v]).length, alla.length), x, y + 22, { storlek: 15, farg: FARG.gron });
        stycke(L(['New breeds arrive as your daycare grows.', 'Nya raser kommer när dagiset växer.']), x, y + 42, w, { storlek: 12, farg: FARG.gra }); }));
      for(let i = 0; i < alla.length; i += kol) rader.push(R(108, (x, y, w) => { const cw = (w - (kol - 1) * 8) / kol;
        for(let j = 0; j < kol && i + j < alla.length; j++){ const [r, v] = alla[i + j], har = s.raser[r]?.[v], d = D.RASER[r], cx = x + j * (cw + 8);
          C.g.fillStyle = har ? 'rgba(168,214,90,0.25)' : 'rgba(156,122,72,0.13)'; C.g.fillRect(cx, y + 2, cw, 102);
          const p = G.rasPortratt({ ras: r, v, okand: !har }); bild(p, cx + cw / 2 - p.width, y + 8);   // a13: rasens eget porträtt
          text(har ? L(d.namn) : d.niva > s.niva ? L(['Level {0}', 'Nivå {0}'], d.niva + 1) : '???', cx + cw / 2, y + 84, { just: 'center', storlek: 12, max: cw - 6, farg: har ? FARG.text : FARG.gra });
          if(har) text(L(d.v[v]), cx + cw / 2, y + 100, { just: 'center', storlek: 10, max: cw - 6, farg: FARG.gra }); } }));
    }
    ark(L(['Dog book', 'Hundboken']), 'hund', rader, { flikar: [['stam', L(['Regulars', 'Stamgäster'])], ['raser', L(['Breeds', 'Raser'])]], hog: true });
  },
  // ---------- garderoben: klä en stamgäst ----------
  garderob(m){
    const s = S(), l = F.stamgaster();
    if(!l.length){ ruta(L(['Wardrobe', 'Garderob']), 'garderob', (x, y, w) => { stycke(L(['Bows, collars and sweaters are for your regulars. Make a dog happy and it comes back!', 'Rosetter, halsband och tröjor är till stamgästerna. Gör en hund glad så kommer den tillbaka!']), x, y + 12, w, { storlek: 15, rad: 19 });
      knapp('garderobOk', x, y + 110, w, 44, L(['OK', 'Okej']), () => stang(), { farg: 'gron' }); }, 230); return; }
    const h = F.hund(m.id) || l[0]; m.id = h.id;
    const typ = m.del || 'rosett';
    const huvud = (x, y, w) => {
      C.g.fillStyle = 'rgba(246,208,80,0.25)'; C.g.fillRect(x, y + 4, w, 128);
      // u7: hunden som en stor byst (ritad med fler bildpunkter, inte förstorad), så att rosett, halsband och tröja syns
      const c = G.hundByst({ ras: h.ras, v: h.v, halsband: F.hex(h.klad.halsband), rosett: F.hex(h.klad.rosett), troja: F.hex(h.klad.troja), luva: h.klad.luva || 0, halsduk: h.klad.halsduk || 0, tunga: Math.floor(C.t * 1.6) % 2 }); bild(c, x + 16, y + 128 - c.height * 2);
      text(h.namn, x + 140, y + 36, { storlek: 18, max: w - 150 }); text(rasNamn(h), x + 140, y + 56, { storlek: 13, farg: FARG.gra, max: w - 150 });
      text(L(['Dressed-up dogs pay +15 %', 'Uppklädda hundar betalar +15 %']), x + 140, y + 76, { storlek: 12, farg: FARG.gron, max: w - 150 });
      if(l.length > 1) knapp('garByt', x + 140, y + 88, 120, 32, L(['Next dog', 'Nästa hund']), () => { const i = l.indexOf(h); m.id = l[(i + 1) % l.length].id; ljud('voff'); }, { farg: 'brun', storlek: 13 });
      return 140; };
    // s9: en enda temaflik (annars blir flikarna för smala när man har kläder från flera teman), med veckans tema först
    const tf = temaFlikar(), tsel = typ.startsWith('tema_') && tf.includes(typ.slice(5)) ? typ.slice(5) : tf.includes(C.T.tema) ? C.T.tema : tf[tf.length - 1];
    const flikar = [...D.KLADORDNING.map((d) => [d, L(D.KLADER[d])]), ...(tf.length ? [['tema_' + tsel, tf.length > 1 ? L(['Themes', 'Teman']) : L(temaDef(tsel).kort)]] : [])];
    const rader = [R(56, (x, y, w) => { const bw = Math.floor(w / flikar.length); flikar.forEach(([d, namn], i) => knapp('del_' + d, x + i * bw, y + 6, bw - 6, 44, namn, () => { m.del = d; ljud('klick'); }, { farg: d === typ ? 'gul' : 'vit', storlek: 13 })); })];
    // s2: temafliken – temats kläder (tomteluvan, julhalsduken) som stora rutor med bild och namn (s7: och utställningsrosetten)
    if(typ.startsWith('tema_')){ const ord = [tsel, ...tf.filter((id) => id !== tsel)].filter((id) => temaDef(id)), tid0 = tsel;
      const l2 = ord.flatMap((id) => temaPlagg(id).map(([t, f], j) => [t, f, id, j < temaDef(id).klader.length])).filter(([t, f]) => harKlad(t, f));
      for(let i = 0; i < l2.length; i += 2) rader.push(R(112, (x, y, w) => { const cw = Math.floor(w / 2);
        l2.slice(i, i + 2).forEach(([t, f, id, bas], j) => { const cx = x + j * cw, vald = h.klad[t] === f;
          C.g.fillStyle = vald ? 'rgba(246,208,80,0.45)' : 'rgba(156,122,72,0.12)'; C.g.fillRect(cx + 2, y + 4, cw - 4, 104);
          kladIk(t, f, cx + cw / 2 - 16, y + 30);
          text(L(D.TEMAKLAD[t + ':' + f]), cx + cw / 2, y + 96, { just: 'center', storlek: 13, max: cw - 10 });
          kn('tklad_' + t + (id === tid0 && bas ? '' : '_' + f), cx, y + 4, cw, 104, () => { ljud('klick'); h.klad[t] = vald ? null : f; if(!vald){ ljud('voff'); if(id === C.T.tema) F.raknaUppdrag('temaklad'); P.h('klader', { typ: t, farg: f }); } F.spara(); }); }); }));
      const kvar = ord.length > 1 ? [L(['Theme clothes stay in the Wardrobe after their week.', 'Temakläderna blir kvar i Garderoben efter sin vecka.']), ...(ord.includes('utst') ? [L(D.UTST.texter.kvar)] : [])].join(' ') : L(temaTexter(tid0).kvar);
      rader.push(R(16 + radbryt(kvar, C.W - 36, 12).length * 15, (x, y, w) => stycke(kvar, x, y + 20, w, { storlek: 12, farg: FARG.gra, rad: 15 })));
      ark(L(['Wardrobe', 'Garderob']), 'garderob', rader, { huvud, hog: true }); return; }
    const kol = 5; for(let i = 0; i < D.FARGORDNING.length; i += kol) rader.push(R(80, (x, y, w) => { const cw = Math.floor(w / kol);
      for(let j = 0; j < kol && i + j < D.FARGORDNING.length; j++){ const f = D.FARGORDNING[i + j], d = D.FARGER[f], har = harKlad(typ, f), cx = x + j * cw, vald = h.klad[typ] === f, las = D.kladLas(typ, f);
        C.g.fillStyle = vald ? 'rgba(246,208,80,0.45)' : 'rgba(156,122,72,0.12)'; C.g.fillRect(cx + 2, y + 2, cw - 4, 74);
        kladIk(typ, f, cx + cw / 2 - (har ? 16 : 26), y + (har ? 8 : 5));
        if(!har) ikon('las', cx + cw / 2 - 4, y + 12);
        if(!har && las != null){ bild(G.mini('hjarta'), cx + cw / 2 - 22, y + 46); text(String(las), cx + cw / 2 + 2, y + 60, { storlek: 11, farg: FARG.gra }); }
        else text(har ? L(d.namn) : L(['Shop', 'Butik']), cx + cw / 2, y + 60, { just: 'center', storlek: 11, farg: har ? FARG.text : FARG.gra, max: cw - 6 });
        kn('farg_' + f, cx, y, cw, 78, () => { if(!har){ ljud('nej');
            if(las != null) toast(L(['Unlocks at {0} friendship hearts in all.', 'Låses upp vid {0} vänskapshjärtan totalt.'], las), 'hjarta');
            else if(kopTillat()) oppna('butik', { markera: 'garderob', plats: 'garderob' });
            else toast(L(['Comes with the Wardrobe.', 'Följer med Garderoben.']), 'garderob'); return; }
          ljud('klick'); h.klad[typ] = vald ? null : f; if(!vald){ ljud('voff'); P.h('klader', { typ, farg: f }); } F.spara(); }); } }));
    rader.push(R(46, (x, y, w) => stycke(L(['You have {0} friendship hearts. More hearts unlock more colours.', 'Du har {0} vänskapshjärtan. Fler hjärtan låser upp fler färger.'], F.vanskapSumma()), x, y + 20, w, { storlek: 12, farg: FARG.gra })));
    ark(L(['Wardrobe', 'Garderob']), 'garderob', rader, { huvud, hog: true });
  },
  // ---------- K8: pausen under dagen ----------
  paus(){
    const inst = installning();
    ruta(L(['Paused', 'Paus']), 'meny', (x, y, w) => {
      text(L(['The clock stands still.', 'Klockan står still.']), x, y + 8, { storlek: 13, farg: FARG.gra });
      const h2 = w / 2 - 4, x2 = x + w / 2 + 4;
      knapp('pausFortsatt', x, y + 22, w, 48, L(['Continue', 'Fortsätt']), () => stang(), { farg: 'gron' });
      knapp('pausLjud', x, y + 78, harMusik ? h2 : w, 42, L(['Sounds: {0}', 'Ljud: {0}'], inst.effekter ? L(['on', 'på']) : L(['off', 'av'])), () => { sattLjud('effekter', !inst.effekter); }, { farg: 'vit', storlek: 13, ikon: 'ljud' });
      if(harMusik) knapp('pausMusik', x2, y + 78, h2, 42, L(['Music: {0}', 'Musik: {0}'], inst.musik ? L(['on', 'på']) : L(['off', 'av'])), () => { sattLjud('musik', !inst.musik); }, { farg: 'vit', storlek: 13, ikon: 'musik' });
      knapp('pausSprak', x, y + 128, h2, 42, L(['Language', 'Språk']), () => oppna('sprak'), { farg: 'vit', storlek: 13, ikon: 'sprak' });
      knapp('pausGuide', x2, y + 128, h2, 42, L(['Guide', 'Guide']), () => { C.modal = null; F.guideStart(); }, { farg: 'vit', storlek: 13, ikon: 'guide' });
      knapp('pausMeny', x, y + 178, h2, 42, L(['Menu', 'Meny']), () => oppna('meny'), { farg: 'vit', storlek: 13, ikon: 'meny' });
      knapp('pausAvbryt', x2, y + 178, h2, 42, L(['Close for today', 'Stäng för i dag']), () => F.avbrytDag(), { farg: 'brun', storlek: 13, ikon: 'kvall' }); }, 300);
  },
  // ---------- kvällen: dagens resultat ----------
  kvall(m){
    const s = S(), rader = m.rader || [], dt = C.t - (m.t0 || C.t);
    // hundskötaren: en kväll per pass, vart tredje pass (spavingen och garderoben har de andra passen)
    if(m.skot == null){ m.skot = !m.erbjud && m.vantade3 && kopTillat() && !F.harSkotare() && S().sessioner % 3 === 2 && !C.T.erbSkot && F.erbjTa('skotare'); if(m.skot) C.T.erbSkot = true; }
    const visaErbjud = m.erbjud && F.startpaketAktivt(), visaSkotare = m.skot && !visaErbjud && !F.harSkotare();
    // u6: raderna är 50 höga så att porträtten (48) inte ligger över varandra, och höjden räknas exakt (inget tomt papper)
    const RH = 50, hh = 244 + Math.min(4, rader.length) * RH + (visaSkotare || visaErbjud ? 64 : 0) + (m.perfekt ? 20 : 0);
    if(m.dricks == null) m.dricks = Math.max(10, Math.round(m.mynt * 0.08 * Math.max(0.5, (m.betyg || 3) - 2)));
    ruta(L(['Day {0} done!', 'Dag {0} klar!'], m.dag), 'kvall', (x, y, w) => {
      // K17/K18: stjärnorna tänds en i taget, sedan listan
      const st = m.perfekt ? 5 : Math.round(m.betyg || 0);   // u6: en perfekt dag ger fem stjärnor
      for(let i = 0; i < 5; i++){ const tand = dt > 0.2 + i * 0.18 && i < st; if(dt > 0.2 + i * 0.18 && !m['lj' + i] && i < st){ m['lj' + i] = true; ljud('pling'); }
        C.g.globalAlpha = tand ? 1 : 0.25; ikon('stjarna', x + w / 2 - 90 + i * 38, y); C.g.globalAlpha = 1; }
      if(m.perfekt){ text(L(['A perfect day! Every dog went home happy.', 'En perfekt dag! Alla hundar gick hem glada.']), x + w / 2, y + 52, { just: 'center', storlek: 13, farg: FARG.gron, max: w }); if(!m.fest){ m.fest = true; F.fest(C.W / 2, y + 20); } }
      let yy = y + (m.perfekt ? 74 : 54);
      rader.slice(0, 4).forEach((r) => { const h = F.hund(r.hund); if(h) bild(F.portratt(h), x, yy - 6);
        // a11: en ny stamgästs namn glöder (en guldplatta som pulserar, med en gnista i hörnet)
        if(r.nyStam){ const nw = Math.min(w - 150, bredd(r.namn, 14)), pu = (Math.sin(C.t * 5) + 1) / 2; C.g.fillStyle = `rgba(246,208,80,${(0.25 + 0.35 * pu).toFixed(2)})`; C.g.fillRect(x + 48, yy + 1, Math.round((nw + 10) / 2) * 2, 20);
          if(pu > 0.5) bild(G.mini('stjarna'), x + 50 + nw, yy - 6); }
        text(r.namn, x + 52, yy + 16, { storlek: 14, max: w - 150 });
        // m21: «Glad» bara när hunden fick ett hjärta, annars «Nöjd»
        text(r.nyStam ? L(['New regular!', 'Ny stamgäst!']) : r.natt ? L(['Sleeps over · pays tomorrow', 'Sover över · betalar i morgon']) : r.nyTrick ? L(['New trick: {0}!', 'Nytt trick: {0}!'], L(D.TRICKS[r.nyTrick])) : r.vanUpp ? L(['Friendship {0}', 'Vänskap {0}'], r.vanUpp) : r.kvar ? L(['Went home waiting', 'Gick hem och väntade']) : r.glad === false ? L(['Satisfied', 'Nöjd']) : L(['Happy', 'Glad']), x + 52, yy + 32, { storlek: 11, farg: r.natt ? FARG.bla : r.nyStam || r.vanUpp ? FARG.gron : r.kvar ? FARG.rod : FARG.gra, max: w - 150 });
        text('+' + tal(r.mynt), x + w - 4, yy + 24, { just: 'right', storlek: 15, farg: r.natt ? FARG.gra : FARG.text }); yy += RH; });
      if(rader.length > 4) { text(L(['… and {0} more dogs', '… och {0} hundar till'], rader.length - 4), x + 52, yy + 12, { storlek: 12, farg: FARG.gra }); }
      yy += 26;
      ikon('mynt', x, yy - 4); text(L(['Paid today: {0}', 'Betalt i dag: {0}'], tal(m.mynt)), x + 40, yy + 18, { storlek: 16 });
      ikon('hjarta', x + w / 2 + 20, yy - 4); text('+' + tal(m.hjartan), x + w / 2 + 60, yy + 18, { storlek: 16 });
      yy += 40;
      // K23: startpaketet en gång efter en bra dag, i resultatet och inte som egen ruta på startskärmen
      if(visaErbjud){ rad(x, yy, w, 60, 'kop_valpkorg', L(D.KOP.valpkorg.namn), L(['Thank-you offer · {0}', 'Tackerbjudande · {0}'], tid((S().startpaket.visad + 72 * 3600e3 - Date.now()) / 1000)), P.prisText('valpkorg'), () => kopa('valpkorg', 'kvall'), { id: 'kvallErbjud', farg: 'gul', markerad: true, bryt: true }); yy += 64; }
      if(visaErbjud) visat(m, 'valpkorg', 'kvall'); if(visaSkotare) visat(m, 'skotare', 'kvall');
      if(visaSkotare){ rad(x, yy, w, 60, 'kop_skotare', L(D.KOP.skotare.namn), L(['Three dogs waited at once today.', 'Tre hundar väntade samtidigt i dag.']), P.prisText('skotare'), () => kopa('skotare', 'kvall'), { id: 'kvallSkotare', farg: 'gul', markerad: true, bryt: true }); yy += 64; }
      // dricksen hämtas med en knapp och flyger till räknaren
      knapp('kvallHamta', x, yy, w, 50, m.tagen ? L(['Good night!', 'God natt!']) : L(['Collect tips +{0}', 'Hämta dricks +{0}'], tal(m.dricks)), () => {
        if(!m.tagen){ m.tagen = true; F.mynt(m.dricks); F.flyg(x + w / 2, yy, 'mynt', 0, 6); ljud('gava'); F.spara(); setTimeout(() => { if(C.modal === m) F.nyMorgon(); }, 900); return; }
        F.nyMorgon(); }, { farg: 'gul', ikon: m.tagen ? 'sol' : 'mynt' });
      void s; }, hh, { las: true });
  },
  // ---------- stationerna ----------
  stationInfo(m){ const d = D.STATIONER[m.id];
    ruta(L(d.namn), 'st_' + m.id, (x, y, w) => { const c = G.station(m.id, F.platser(m.id), Math.floor(C.t * 5) % 4); bild(c, x + w / 2 - c.width, y + 4);
      stycke(L(d.text), x, y + 128, w, { storlek: 14, rad: 18 });
      text(L(['{0} of {1} places', '{0} av {1} platser'], F.platser(m.id), d.max), x, y + 196, { storlek: 13, farg: FARG.gra });
      const pris = F.nastaPris(m.id);
      if(pris != null && !F.byggerNu(m.id)) knapp('stInfoBygg', x, y + 210, w, 46, L(['One more place · {0}', 'En plats till · {0}'], tal(pris)), () => { if(F.byggStart(m.id)) C.modal = null; }, { farg: 'gul', ikon: 'mynt', av: S().mynt < pris, nar: () => F.betala(pris, 'bygg_' + m.id) });
      else knapp('stInfoOk', x, y + 210, w, 46, L(['OK', 'Okej']), () => stang(), { farg: 'gron' }); }, 330); },
  lastStation(m){ const d = D.STATIONER[m.id], spa = m.id === 'fon' || m.id === 'pool';
    const visaSpa = spa && kopTillat() && !S().kop.spa && !S().kop.tassbo && F.erbjTa('spa');
    ruta(L(d.namn), 'las', (x, y, w) => { stycke(L(d.text), x, y + 10, w, { storlek: 14, rad: 18 });
      stycke(L(['Opens at level {0}. Reach the goals to grow your daycare.', 'Öppnar på nivå {0}. Klara målen så växer dagiset.'], d.niva + 1), x, y + 70, w, { storlek: 13, farg: FARG.gra });
      knapp('lastMal', x, y + 118, w, 44, L(['See goals', 'Se målen']), () => oppna('mal'), { farg: 'gron', ikon: 'stjarna' });
      // K22: Spa-avdelningen visas där bristen syns
      if(visaSpa){ visat(m, 'spa', 'station');
        knapp('lastSpa', x, y + 170, w, 48, L(['{0} · {1}', '{0} · {1}'], L(D.KOP.spa.namn), P.prisText('spa')), async () => { if(await kopa('spa', 'station') === 'ok') C.modal = null; }, { farg: 'gul', ikon: 'kop_spa' }); } }, visaSpa ? 300 : 246); },
  bygg(m){
    const s = S(), rader = [];
    // s11: fliken Inredning (tapet, golv, matta, lampor) från nivå 4
    // p7: med Julkorgen finns fliken även före nivå 4, då bara med granen
    const flikar = s.guide.klar ? [['st', L(['Stations', 'Stationer'])], ['forb', L(['Improve', 'Förbättra'])], ...(F.inredOppen() || s.kop.julkorg ? [['inred', L(['Decor', 'Inredning'])]] : [])] : null;
    const huvud = kopTillat() ? (x, y, w) => 6 + myntPris(x, y + 12, w) : null;
    // förbättringarna: lobbyn och varje byggd station i små steg
    if(flikar && m.flik === 'forb'){
      for(const f of F.forbLista()){ const klar = f.n >= f.max, vantar = !klar && f.n >= f.tak;
        const under = L(['Step {0} of {1}', 'Steg {0} av {1}'], f.n, f.max) + (vantar ? ' · ' + L(['more at level {0}', 'fler på nivå {0}'], Math.max(s.niva + 1, D.STATIONER[f.id]?.niva | 0) + 1) : '');
        rader.push(R(80, (x, y, w) => { rad(x, y, w, 80, f.ikon, L(f.namn), under, klar ? '✓' : vantar ? null : tal(f.pris), () => { if(!klar) F.forbattra(f.id); }, { id: 'forb_' + f.id, farg: klar ? 'gra' : 'gul', knappIkon: klar ? null : 'mynt', knappAv: !klar && s.mynt < f.pris, bryt: true,
          nar: () => { const saknas = Math.ceil(f.pris - s.mynt); P.h('pengar_racker_inte', { saknas, varfor: 'forb_' + f.id }); oppna('brist', { saknas }); } });
          matare(x + 46, y + 66, w - 170, 8, f.n / f.max, 'gron'); })); }
      ark(L(['Build', 'Bygg']), 'bygg', rader, { hog: true, flikar, huvud: (x, y, w) => { const h1 = stycke(L(['Every step makes every dog pay 1 % more. Now: +{0} %. Five steps give a star on the sign.', 'Varje steg gör att alla hundar betalar 1 % mer. Nu: +{0} %. Fem steg ger en stjärna på skylten.'], F.forbAntal()), x, y + 14, w, { storlek: 13, farg: FARG.gra }); return h1 + 10 + myntPris(x, y + 14 + h1, w); } });
      return; }
    if(flikar && m.flik === 'inred'){ const r = F.inred();
      rader.push(R(40, (x, y, w) => stycke(L(['Make the lobby your own. Everything you buy stays, and you can switch back any time.', 'Gör lobbyn till din egen. Det du köper blir kvar, och du kan byta tillbaka när du vill.']), x, y + 16, w, { storlek: 12, farg: FARG.gra })));
      for(const kat of [...(F.inredOppen() ? D.INREDNING.ordning : []), ...(s.kop.julkorg ? ['gran'] : [])]){ const k = D.INREDNING.kat[kat];   // p7: granen sist
        rader.push(R(34, (x, y) => text(L(k.namn), x + 4, y + 26, { storlek: 16, farg: FARG.text })));
        for(const v of k.val){ const ager = F.inredAger(kat, v.id), vald = (r[kat] || k.val[0].id) === v.id;
          rader.push(R(60, (x, y, w) => rad(x, y, w, 58, G.inredProv(kat, v.id), L(v.namn), vald ? L(['In use', 'Används']) : ager ? L(['Yours', 'Din']) : '', vald ? '✓' : ager ? L(['Use', 'Använd']) : tal(v.pris),
            () => { if(vald) return; const res = F.inredVal(kat, v.id); if(res){ ljud(res === 'kopt' ? 'kop' : 'klick'); if(res === 'kopt'){ F.fest(C.W / 2, C.H / 3); toast(L(['New in the lobby: {0}!', 'Nytt i lobbyn: {0}!'], L(v.namn)), 'bygg'); } } },
            { id: 'inred_' + kat + '_' + v.id, markerad: vald, farg: ager ? 'gron' : 'gul', knappIkon: ager ? null : 'mynt', knappAv: !ager && s.mynt < v.pris,
              nar: () => { const saknas = Math.ceil(v.pris - s.mynt); P.h('pengar_racker_inte', { saknas, varfor: 'inred_' + kat }); oppna('brist', { saknas }); } }))); } }
      ark(L(['Build', 'Bygg']), 'bygg', rader, { hog: true, flikar, huvud });
      return; }
    rader.push(R(40, (x, y, w) => stycke(L(['More places = more dogs at once. More stations = new needs and better pay.', 'Fler platser = fler hundar samtidigt. Fler stationer = nya behov och bättre betalt.']), x, y + 16, w, { storlek: 12, farg: FARG.gra })));
    for(const id of D.STATIONORDNING){ const d = D.STATIONER[id], las = !F.stationOppen(id), n = F.platser(id), pris = F.nastaPris(id), bygger = F.byggerNu(id);
      rader.push(R(96, (x, y, w) => { C.g.fillStyle = m.id === id ? 'rgba(246,208,80,0.28)' : 'rgba(156,122,72,0.12)'; C.g.fillRect(x, y + 2, w, 92);
        const under = las ? L(['Opens at level {0}', 'Öppnar på nivå {0}'], d.niva + 1) : bygger ? L(['Building… {0}', 'Byggs… {0}'], tid((s.bygger[id].klar - Date.now()) / 1000))
          : pris == null ? L(['All {0} places built', 'Alla {0} platser byggda'], d.max) : n ? L(['{0}/{1} places · next {2}', '{0}/{1} platser · nästa {2}'], n, d.max, F.nastaTid(id) ? tid(F.nastaTid(id)) : L(['now', 'direkt'])) : L(['Build time {0}', 'Byggtid {0}'], F.nastaTid(id) ? tid(F.nastaTid(id)) : L(['now', 'direkt']));
        rad(x, y, w, 64, las ? 'las' : 'st_' + id, L(d.namn), under, !las && !bygger && pris != null ? tal(pris) : null,
          () => { if(F.byggStart(id)){ C.modal = null; toast(n ? L(['One more place at {0}!', 'En plats till vid {0}!'], L(d.namn)) : L(['Building {0}!', 'Bygger {0}!'], L(d.namn)), 'bygg'); } },
          // m20: ett grått pris förklarar sig: rutan «Det saknas X mynt» i stället för bara ett nej-ljud
          { id: 'bygg_' + id, knappIkon: 'mynt', farg: 'gul', knappAv: pris != null && s.mynt < pris, av: las, bakgrund: false,
            nar: () => { const saknas = Math.ceil(pris - s.mynt); P.h('pengar_racker_inte', { saknas, varfor: 'bygg_' + id }); oppna('brist', { saknas }); } });
        stycke(L(d.text), x + 46, y + 74, w - 56, { storlek: 11, farg: FARG.gra, rad: 13 }); })); }
    if(m.spaRad == null) m.spaRad = kopTillat() && !s.kop.spa && !s.kop.tassbo && s.sessioner % 3 === 1 && F.erbjTa('spa');
    if(m.spaRad && !s.kop.spa && !s.kop.tassbo) rader.push(R(78, (x, y, w) => { visat(m, 'spa', 'bygg'); rad(x, y, w, 78, 'kop_spa', L(D.KOP.spa.namn), L(['Grooming table and pool right away', 'Trimbord och pool direkt']), P.prisText('spa'), () => kopa('spa', 'bygg'), { id: 'byggSpa', farg: 'gul' }); }));
    ark(L(['Build', 'Bygg']), 'bygg', rader, { hog: true, flikar, huvud });
    if(m.id && !m.skrollad){ m.skrollad = true; const i = D.STATIONORDNING.indexOf(m.id); m.sk = Math.min(m.skMax, Math.max(0, 40 + i * 96 - 60)); }
  },
  // ---------- godiset ----------
  godisSlut(m){ const salj = kopTillat() && F.erbjTa('godis');
    ruta(L(['Out of treats', 'Slut på godis']), 'godis', (x, y, w) => {
      stycke(L(['You get {0} free treats every day. A treat makes a waiting dog happy right away.', 'Du får {0} godisbitar gratis varje dag. Godis gör en väntande hund glad direkt.'], D.GODIS.perDag), x, y + 10, w, { storlek: 14, rad: 18 });
      if(salj){ visat(m, 'godis', 'godis'); knapp('godisKop', x, y + 96, w, 48, L(['{0} · {1}', '{0} · {1}'], L(D.KOP.godis.namn), P.prisText('godis')), async () => { if(await kopa('godis', 'godis') === 'ok') C.modal = null; }, { farg: 'gul', ikon: 'kop_godis' }); }
      knapp('godisOk', x, y + (salj ? 152 : 96), w, 40, L(['OK', 'Okej']), () => stang(), { farg: 'vit', storlek: 14 }); }, salj ? 270 : 214);
  },
  // ---------- butiken (K24) ----------
  butik(m){
    const s = S(), rader = [];
    const visas = (k) => { const d = D.KOP[k]; if(!P.finns(k)) return false; if(d.pass) return F.passKanKopas(); return !d.tema || s.kop[k] || (k === 'julkorg' ? F.julkorgTid() : C.T.tema === d.tema); };   // p8: passet när guldraden kan låsas upp   // p7: nya köp bara när App Store har dem, temaköp under sin vecka
    const ordning = (F.startpaketAktivt() ? ['valpkorg', ...D.KOPORDNING.filter((k) => k !== 'valpkorg')] : D.KOPORDNING.filter((k) => k !== 'valpkorg' || s.kop.valpkorg)).filter(visas);
    for(const k of ordning){ const d = D.KOP[k], ager = d.once && (s.kop[k] || (s.kop.tassbo && ['skotare', 'spa', 'garderob'].includes(k)));
      const rh = Math.max(76, (d.marke ? 60 : 46) + radbryt(L(d.text), C.W - 36 - 168, 12).length * 14);
      rader.push(R(rh, (x, y, w) => { C.g.fillStyle = m.markera === k ? 'rgba(246,208,80,0.35)' : 'rgba(156,122,72,0.12)'; C.g.fillRect(x, y + 2, w, rh - 4);
        ikon('kop_' + k, x + 6, y + 10); text(L(d.namn), x + 46, y + 26, { storlek: 16, max: w - 166 });
        if(d.marke){ const mt = L(d.marke), mw = bredd(mt, 12) + 12; C.g.fillStyle = FARG.rod; C.g.fillRect(x + 46, y + 32, mw, 18); text(mt, x + 52, y + 46, { storlek: 12, farg: FARG.ljus }); }
        stycke(L(d.text), x + 46, y + (d.marke ? 64 : 48), w - 166, { storlek: 12, farg: FARG.gra, rad: 14 });
        knapp('kop_' + k, x + w - 112, y + 14, 112, 44, ager ? '' : P.prisText(k), () => { if(ager){ ljud('nej'); return; } kopa(k, 'butik'); }, { farg: ager ? 'gra' : k === 'tassbo' ? 'gul' : 'gron', storlek: 15, ikon: ager ? 'ok' : null }); })); }
    // p6: fotraden säger att Kakburken och Godispåsen går att köpa flera gånger (de andra är engångsköp)
    const fotT = ordning.includes('sasongspass') ? L(['One-time purchases, except the Biscuit Jar and the Bag of Treats, which you can buy again, and the Season Pass, which lasts one season. Every station can also be built with coins.', 'Engångsköp, utom Kakburken och Godispåsen som går att köpa flera gånger och Säsongspasset som gäller en säsong. Alla stationer går också att bygga för mynt.'])
      : L(['One-time purchases, except the Biscuit Jar and the Bag of Treats, which you can buy again. Every station can also be built with coins.', 'Engångsköp, utom Kakburken och Godispåsen som går att köpa flera gånger. Alla stationer går också att bygga för mynt.']);
    const fotR = radbryt(fotT, C.W - 36, 11).length;
    ark(L(['Shop', 'Butik']), 'butik', rader, { hog: true, fotH: 66 + fotR * 14, fot: (x, y, w) => {
      knapp('aterstall', x, y + 2, w, 40, L(['Restore purchases', 'Återställ köp']), async () => { const n = await P.aterstall(); toast(typeof n === 'number' ? L(['{0} purchases restored', '{0} köp återställda'], n) : L(['Restore works in the iPhone app.', 'Återställning fungerar i iPhone-appen.']), 'aterstall'); }, { farg: 'vit', storlek: 14 });
      stycke(fotT, x + w / 2, y + 60, w, { just: 'center', storlek: 11, rad: 14, farg: FARG.gra }); } });
  },
  // ---------- K22: för lite mynt ----------
  brist(m){
    // p3 (bygger på m20): rutan visar det köp som räcker. Spa-avdelningen när det gäller trimbordet eller poolen,
    // Godispåsen upp till 1 500 mynt, Kakburken upp till 5 000, annars Tassbo allt-i-ett (30 000), annars inget köp
    const s = S(), st = /^bygg_(fon|pool)$/.exec(m.varfor || '')?.[1];
    const kop = !kopTillat() ? null : st && !s.st[st] && !s.kop.spa && !s.kop.tassbo ? 'spa' : m.saknas <= 1500 ? 'godis' : m.saknas <= 5000 ? 'kakburk' : m.saknas <= 30000 && !s.kop.tassbo ? 'tassbo' : null;
    const W = Math.min(C.W - 28, 362) - 32, info = kop ? radbryt(L(D.KOP[kop].text), W, 13).length * 16 + 8 : 0;
    ruta(L(['Not enough coins', 'Inte tillräckligt med mynt']), 'mynt', (x, y, w) => {
      stycke(L(['You need {0} more coins. Every dog pays in the evening – happy dogs pay more.', 'Det saknas {0} mynt. Varje hund betalar på kvällen – glada hundar betalar mer.'], tal(m.saknas)), x, y + 10, w, { storlek: 15, rad: 19 });
      const dag = !C.T.dag;
      knapp('bristDag', x, y + 84, w, 46, dag ? L(['Open a new day', 'Öppna en ny dag']) : L(['Back to the dogs', 'Tillbaka till hundarna']), () => { C.modal = null; if(dag) F.oppnaDagen(); }, { farg: 'gron', ikon: 'dorr' });
      if(kop){ visat(m, kop, 'brist');
        knapp('bristKop', x, y + 138, w, 46, L(['{0} · {1}', '{0} · {1}'], L(D.KOP[kop].namn), P.prisText(kop)), async () => { if(await kopa(kop, 'brist') === 'ok') C.modal = null; }, { farg: 'gul', ikon: 'kop_' + kop });
        stycke(L(D.KOP[kop].text), x + w / 2, y + 203, w, { storlek: 13, rad: 16, farg: FARG.text, just: 'center' }); }
      knapp('bristOk', x, y + (kop ? 192 + info : 138), w, 40, L(['OK', 'Okej']), () => stang(), { farg: 'vit', storlek: 14 }); }, kop ? 310 + info : 256);
  },
  // ---------- startpaketet (K23) ----------
  erbjudande(m){
    const s = S(), k = 'valpkorg', d = D.KOP[k], kvar = (s.startpaket.visad + 72 * 3600e3 - Date.now()) / 1000; visat(m, k, 'erbjudande');
    ruta(L(d.namn), 'kop_valpkorg', (x, y, w) => { text(L(['Only for {0}', 'Bara i {0}'], tid(kvar)), x, y + 12, { storlek: 14, farg: FARG.rod });
      stycke(L(['What a lovely day! A thank-you basket for new daycare owners:', 'Vilken fin dag! En tackkorg för nya dagisägare:']), x, y + 36, w, { storlek: 14 });
      stycke(L(d.text), x, y + 80, w, { storlek: 15, farg: FARG.gron });
      for(const [i, ik] of ['mynt', 'st_sov', 'halsband'].entries()) ikon(ik, x + w * (i + 0.5) / 3 - 16, y + 134, 2);
      knapp('erbjudandeKop', x, y + 188, w, 48, P.prisText(k), async () => { if(await kopa(k, 'erbjudande') === 'ok') C.modal = null; }, { farg: 'gul' });
      knapp('erbjudandeNej', x, y + 244, w, 40, L(['Maybe later', 'Kanske senare']), () => stang(), { farg: 'vit', storlek: 13 }); }, 360);
  },
  // ---------- målen och nivåerna ----------
  mal(){
    const s = S(), niva = D.NIVAER[s.niva], rader = [];
    rader.push(R(44, (x, y) => text(L(['Level {0} of 10: {1}', 'Nivå {0} av 10: {1}'], s.niva + 1, F.dagisNamn()), x + 4, y + 30, { storlek: 17, farg: FARG.gron })));
    niva.mal.forEach((mm, i) => rader.push(R(66, (x, y, w) => { const [a, b] = F.malVarde(mm), klar = a >= b;
      rad(x, y, w, 66, klar ? 'ok' : 'stjarna', F.malText(mm), `${tal(Math.min(a, b))}/${tal(b)}`, null, null, { id: 'mal' + i, markerad: klar }); matare(x + 46, y + 54, w - 60, 8, a / b, klar ? 'gron' : 'gul'); })));
    if(F.nivaKlar()) rader.push(R(64, (x, y, w) => knapp('nastaNiva', x, y + 8, w, 48, L(['Open level {0}!', 'Öppna nivå {0}!'], s.niva + 2), () => { C.modal = null; F.nastaNiva(); }, { farg: 'gul', ikon: 'stjarna' })));
    rader.push(R(44, (x, y) => text(L(['From the old stable to Tassbo Grand', 'Från gamla stallet till Tassbo Grand']), x + 4, y + 32, { storlek: 16, farg: FARG.gron })));
    D.NIVAER.forEach((n, i) => rader.push(R(64, (x, y, w) => { const nu = i === s.niva, klar = i < s.niva, las = i > s.niva;
      C.g.fillStyle = nu ? 'rgba(246,208,80,0.3)' : 'rgba(156,122,72,0.12)'; C.g.fillRect(x, y + 2, w, 60);
      text(String(i + 1), x + 22, y + 40, { just: 'center', storlek: 22, farg: klar ? FARG.gron : las ? FARG.gra : FARG.rod });
      text(L(n.namn), x + 48, y + 26, { storlek: 16, max: w - 60, farg: las ? FARG.gra : FARG.text });
      const nya = [...D.STATIONORDNING.filter((b) => D.STATIONER[b].niva === i && i > 0).map((b) => L(D.STATIONER[b].namn)), ...D.RASORDNING.filter((r) => D.RASER[r].niva === i && i > 0).map((r) => L(D.RASER[r].namn))];
      text((klar ? L(['Done', 'Klar']) : nu ? L(['Now', 'Nu']) : L(['Locked', 'Låst'])) + (nya.length ? ' · ' + nya.join(', ') : ''), x + 48, y + 46, { storlek: 12, farg: FARG.gra, max: w - 60 }); })));
    ark(L(['Goals', 'Mål']), 'stjarna', rader, { hog: true });
  },
  nyNiva(m){
    const s = S(), i = s.niva;
    const nya = [...D.STATIONORDNING.filter((b) => D.STATIONER[b].niva === i).map((b) => ['st_' + b, L(D.STATIONER[b].namn)]), ...D.RASORDNING.filter((r) => D.RASER[r].niva === i).map((r) => ['hund', L(D.RASER[r].namn)])];
    nya.push(['hund', L(['{0} dogs a day', '{0} hundar om dagen'], F.antalGaster())]);
    // p4: på nivå 5–8, när poolen eller veterinärhörnan är nästa mål, visas Tassbo allt-i-ett en gång per nivå (samma pris)
    if(m.tassbo === undefined){ m.tassbo = null;
      const mal = ['pool', 'vet'].find((id) => (D.STATIONER[id].niva === i || D.STATIONER[id].niva === i + 1) && !F.stationKlar(id));
      if(i >= 4 && i <= 7 && mal && kopTillat() && !s.kop.tassbo && s.tassboNiva !== i && F.erbjTa('tassbo')){ m.tassbo = mal; s.tassboNiva = i; F.spara(); } }
    const tb = m.tassbo, rY = 62 + Math.ceil(Math.min(nya.length, 6) / 2) * 40, under = L(['30,000 coins right away, plus the Spa Wing and the Dog Carer.', '30 000 mynt direkt, plus Spa-avdelningen och Hundskötaren.']);
    const kY = tb ? rY + 82 + radbryt(under, Math.min(C.W - 28, 362) - 32, 12).length * 15 + 6 : 186;
    ruta(L(['Level {0}!', 'Nivå {0}!'], i + 1), 'stjarna', (x, y, w) => { text(F.dagisNamn(), x, y + 14, { storlek: 18, farg: FARG.gron, max: w });
      if(i >= D.NIVAER.length - 1) stycke(L(['Tassbo Grand – the finest dog hotel in town! Keep making regulars happy and fill the dog book.', 'Tassbo Grand – stadens finaste hundhotell! Fortsätt göra stamgästerna glada och fyll hundboken.']), x, y + 44, w, { storlek: 14, rad: 18 });
      else stycke(L(['New at the daycare:', 'Nytt på dagiset:']), x, y + 44, w, { storlek: 14 });
      nya.slice(0, 6).forEach(([ik, t], j) => { ikon(ik, x + (j % 2) * (w / 2), y + 56 + Math.floor(j / 2) * 40); text(t, x + (j % 2) * (w / 2) + 38, y + 80 + Math.floor(j / 2) * 40, { storlek: 13, max: w / 2 - 40 }); });
      if(tb){ visat(m, 'tassbo', 'niva'); const d = D.STATIONER[tb];
        rad(x, y + rY, w, 70, 'kop_tassbo', L(D.KOP.tassbo.namn), L(['Next goal: {0} for {1} coins.', 'Nästa mål: {0} för {1} mynt.'], L(d.namn), tal(d.pris[0])), P.prisText('tassbo'), async () => { if(await kopa('tassbo', 'niva') === 'ok') C.modal = null; }, { id: 'nivaTassbo', farg: 'gul', bryt: true });
        stycke(under, x, y + rY + 86, w, { storlek: 12, rad: 15, farg: FARG.gra }); }
      knapp('nyNivaOk', x, y + kY, w, 46, L(['Let\'s go!', 'Kör!']), () => { C.modal = null; if(nya.some(([ik]) => ik.startsWith('st_'))) oppna('bygg'); }, { farg: 'gul', ikon: 'bygg' }); }, kY + 114);
  },
  // ---------- dagens gåva ----------
  gava(){
    const s = S(), klar = F.dagStr() !== s.gava.senast;
    const steg = klar ? (s.gava.senast ? ((s.gava.svit | 0) + 1) % 7 : 0) : s.gava.svit | 0;   // en missad dag kostar ingenting
    ruta(L(['Daily gift', 'Dagens gåva']), 'gava', (x, y, w) => {
      stycke(L(['A bigger gift every day you visit. Miss a day and the next gift waits for you.', 'En större gåva varje dag du är här. Missar du en dag väntar nästa gåva på dig.']), x, y + 8, w, { storlek: 13, farg: FARG.gra, rad: 16 });
      const kw = Math.floor((w - 18) / 4);
      D.GAVOR.forEach((gv, i) => { const cx = x + (i % 4) * (kw + 6), cy = y + 46 + Math.floor(i / 4) * 86, nu = i === steg, tagen = i < steg || (!klar && i === steg);
        C.g.fillStyle = nu && klar ? 'rgba(246,208,80,0.5)' : tagen ? 'rgba(138,126,120,0.2)' : 'rgba(156,122,72,0.15)'; C.g.fillRect(cx, cy, kw, 80);
        text(L(['Day {0}', 'Dag {0}'], i + 1), cx + kw / 2, cy + 16, { just: 'center', storlek: 12, farg: FARG.gra });
        // a12/K17: dagens gåva lyser och skakar till med jämna mellanrum innan man trycker Hämta
        if(nu && klar){ const fas = C.t % 1.3, sk = fas < 0.45 ? Math.round(Math.sin(fas * 42) * 1.5) * 2 : 0, hopp = fas < 0.45 ? Math.round(Math.abs(Math.sin(fas * 14))) * 2 : 0;
          bild(G.glans(Math.floor(C.t * 3) % 2), cx + kw / 2 - 24, cy + 12); text(L(['Day {0}', 'Dag {0}'], i + 1), cx + kw / 2, cy + 16, { just: 'center', storlek: 12, farg: FARG.gra }); ikon('gava', cx + kw / 2 - 16 + sk, cy + 20 - hopp); }
        else ikon(gv.klader ? 'rosett' : gv.godis ? 'godis' : 'mynt', cx + kw / 2 - 16, cy + 20);
        text('+' + tal(gv.mynt), cx + kw / 2, cy + 72, { just: 'center', storlek: 13 });
        if(tagen) ikon('ok', cx + kw - 30, cy + 2); });
      // K17: gåvan öppnas och belöningen flyger
      knapp('gavaTa', x, y + 226, w, 48, klar ? L(['Collect', 'Hämta']) : L(['Come back tomorrow', 'Kom tillbaka i morgon']), () => { if(!klar){ ljud('nej'); return; }
        const gv = D.GAVOR[steg]; F.mynt(gv.mynt, 'gava'); if(gv.godis) s.godisExtra = (s.godisExtra | 0) + gv.godis;
        if(gv.klader){ const l = D.KLADORDNING.flatMap((t) => D.FARGORDNING.map((f) => [t, f])).filter(([t, f]) => !harKlad(t, f)); if(l.length){ const [t, f] = l[0]; s.klader[t + ':' + f] = true; toast(L(['New: {0} {1}', 'Nytt: {0} {1}'], L(D.FARGER[f].namn), L(D.KLADER[t]).toLowerCase()), 'garderob'); } }
        s.gava = { senast: F.dagStr(), svit: steg }; P.h('gava', { dag: steg + 1 }); F.passTassar(D.PASS.tassar.gava); F.spara(); ljud('gava'); F.fest(C.W / 2, y + 120);
        F.flyg(x + w / 2, y + 200, 'mynt', 0.1, 8); toast(L(['Gift collected!', 'Gåvan är hämtad!']), 'gava'); C.modal = null; }, { farg: klar ? 'gul' : 'gra', ikon: 'gava' }); }, 350);
  },
  // ---------- s1: välkommen tillbaka efter minst 3 dagar ----------
  tillbaka(){ const s = S(); if(!s.tillbaka){ C.modal = null; return; }
    const h = [...F.stamgaster()].sort((a, b) => (b.vanskap | 0) - (a.vanskap | 0))[0] || F.hund(s.hundar.find((q) => q.namn === 'Bella')?.id), namn = h ? h.namn : 'Bella';
    ruta(L(['{0} missed you!', '{0} har saknat dig!'], namn), 'hjarta', (x, y, w) => {
      const c = G.hundByst(h ? { ras: h.ras, v: h.v, halsband: F.hex(h.klad.halsband), rosett: F.hex(h.klad.rosett), troja: F.hex(h.klad.troja), luva: h.klad.luva || 0, halsduk: h.klad.halsduk || 0, tunga: Math.floor(C.t * 1.6) % 2 } : { ras: 'tax', v: 0, tunga: Math.floor(C.t * 1.6) % 2 });
      bild(c, x, y + 4);
      stycke(L(['You were away for {0} days. Here is a welcome-back gift:', 'Du var borta i {0} dagar. Här är en välkommen tillbaka-gåva:'], s.tillbaka.dagar), x + 112, y + 18, w - 112, { storlek: 14, rad: 18 });
      ikon('mynt', x + 112, y + 84); text('+500', x + 148, y + 106, { storlek: 16 }); ikon('godis', x + 212, y + 84); text('+3', x + 248, y + 106, { storlek: 16 });
      knapp('tillbakaTa', x, y + 136, w, 50, L(['Collect', 'Hämta']), () => { if(!F.hamtaTillbaka()) return; ljud('gava'); F.fest(C.W / 2, y + 60); F.flyg(x + 160, y + 96, 'mynt', 0, 8); C.modal = null; }, { farg: 'gul', ikon: 'gava' }); }, 264, { las: true }); },
  // ---------- s4: övernattningsgästen har sovit gott och ägaren betalar (nästa morgon) ----------
  natt(){ const s = S(), l = s.natt?.lista || []; if(!l.length){ C.modal = null; return; }
    const hs = l.map((n) => F.hund(n.id)).filter(Boolean), h = hs[0], sum = l.reduce((a, n) => a + n.mynt, 0);
    const namn = l.length > 1 ? L(['{0} and {1}', '{0} och {1}'], l[0].namn, l[1].namn) : l[0].namn;
    ruta(L(['{0} slept well!', '{0} har sovit gott!'], namn), 'st_sov', (x, y, w) => {
      const c = G.hundByst(h ? { ras: h.ras, v: h.v, halsband: F.hex(h.klad.halsband), rosett: F.hex(h.klad.rosett), troja: F.hex(h.klad.troja), luva: h.klad.luva || 0, halsduk: h.klad.halsduk || 0, tunga: Math.floor(C.t * 1.6) % 2 } : { ras: 'tax', v: 0 });
      bild(c, x, y + 4); if(hs[1]) bild(F.portratt(hs[1]), x + 60, y + 76);
      stycke(L(['A night at the dog hotel! The owner has come and pays for the night.', 'En natt på hundhotellet! Ägaren har kommit och betalar för natten.']), x + 112, y + 18, w - 112, { storlek: 14, rad: 18 });
      ikon('mynt', x + 112, y + 84); text('+' + tal(sum), x + 148, y + 106, { storlek: 16 });
      knapp('nattTa', x, y + 136, w, 50, L(['Collect', 'Hämta']), () => { const n = F.hamtaNatt(); if(!n) return; ljud('gava'); F.fest(C.W / 2, y + 60); F.flyg(x + 160, y + 96, 'mynt', 0, 8); C.modal = null; }, { farg: 'gul', ikon: 'gava' }); }, 264, { las: true }); },
  // ---------- s2: temat börjar (julveckan) ----------
  tema(m){ const t = D.TEMAN[m.id]; if(!t){ C.modal = null; return; } const stam = F.stamgaster().length > 0, th = radbryt(L(t.text), Math.min(C.W - 28, 362) - 32, 14).length * 18;
    const jk = m.id === 'jul' && saljJulkorg() && F.erbjTa('julkorg');   // p7: Julkorgen i julveckans ruta
    ruta(L(t.namn), t.ikon, (x, y, w) => { const h = stycke(L(t.text), x, y + 10, w, { storlek: 14, rad: 18 });
      kladIk(...t.klader[0], x + w / 2 - 76, y + h + 6); kladIk(...t.klader[1], x + w / 2 - 16, y + h + 6); ikon(t.ikon, x + w / 2 + 44, y + h + 6, 2);
      const by = y + h + 52; if(stam) knapp('temaGarderob', x, by, w, 46, L(['Dress up a regular', 'Klä upp en stamgäst']), () => oppna('garderob', { del: 'tema_' + m.id }), { farg: 'gul', ikon: 'garderob' });
      knapp('temaOk', x, by + (stam ? 54 : 0), w, 44, L(['Lovely!', 'Härligt!']), () => stang(), { farg: 'gron' });
      if(jk) julkorgRad(m, x, by + (stam ? 54 : 0) + 52, w, 'tema'); }, 58 + th + 52 + (stam ? 54 : 0) + 60 + (jk ? 66 : 0)); },
  // ---------- s2: dagens temagåva (julklappen under granen) ----------
  julklapp(m){ const id = C.T.tema; if(!id){ C.modal = null; return; } const t = D.TEMAN[id], klar = F.temaGavaKlar(), gv = F.temaGava(), dag = F.temaDag(id) + 1, n = F.temaDagar(id), jk = id === 'jul' && saljJulkorg() && F.erbjTa('julkorg'), pa = !!F.passNu() && S().guide.klar;   // p8: säsongspasset nås härifrån under temaveckan
    ruta(L(t.gava), t.ikon, (x, y, w) => {
      text(L(['{0} · day {1} of {2}', '{0} · dag {1} av {2}'], L(t.namn), dag, n), x, y + 8, { storlek: 13, farg: FARG.gra, max: w });
      if(t.gran){ bild(G.julgran(Math.floor(C.t * 2.5)), x + w / 2 - 26, y + 24);   // granen med klapparna (1 bildpunkt = 2×2 som allt annat)
        if(klar) ikon(t.ikon, x + w / 2 + 30, y + 76 + Math.round(Math.sin(C.t * 9)) * 2); }   // K17: dagens klapp skakar lite innan den öppnas
      else ikon(t.ikon, x + w / 2 - 32, y + 36 + (klar ? Math.round(Math.sin(C.t * 9)) * 2 : 0), 4);   // s9: temats gåva, stor
      const inne = [L(['+{0} coins', '+{0} mynt'], tal(gv.mynt)), ...(gv.godis ? [L(['+{0} treats', '+{0} godis'], gv.godis)] : [])].join(' · ');
      text(klar ? inne : L(t.texter.oppnad), x + w / 2, y + 128, { just: 'center', storlek: 15, max: w, farg: klar ? FARG.text : FARG.gron });
      knapp('temaTa', x, y + 142, w, 48, klar ? L(['Open', 'Öppna']) : L(['Come back tomorrow', 'Kom tillbaka i morgon']), () => { if(!klar){ ljud('nej'); return; }
        const g = F.hamtaTemaGava(); if(!g) return; ljud('gava'); F.fest(C.W / 2, y + 60); F.flyg(x + w / 2, y + 60, 'mynt', 0.1, 8); toast(L(t.texter.tack, tal(g.mynt)), t.ikon); C.modal = null; }, { farg: klar ? 'gul' : 'gra', ikon: t.ikon });
      if(jk) julkorgRad(m, x, y + 198, w, 'julklapp');
      if(pa) knapp('temaPass', x, y + 198 + (jk ? 66 : 0), w, 44, L(['Season pass', 'Säsongspasset']), () => oppna('pass'), { farg: 'vit', storlek: 14, ikon: 'pass', prick: F.passRedo() }); }, 266 + (jk ? 66 : 0) + (pa ? 52 : 0)); },
  // ---------- p8: säsongspasset ----------
  // Åtta steg med en gratisrad och en guldrad. Ett steg som nåtts lyser och hämtas med ett tryck. Guldraden visas bara när
  // den är upplåst eller går att köpa (App Store har köpet, köp tillåtna), och köpknappen står i foten.
  pass(m){ const ss = F.sasong(), ps = F.passNu(); if(!ss || !ps){ C.modal = null; return; }
    const t = D.TEMAN[ps.tema], niva = F.passNiva(), salj = F.passKanKopas() && kopTillat() && P.finns('sasongspass'), guld = ps.kopt || salj, rader = [];
    if(salj) visat(m, 'sasongspass', 'pass');
    const forkl = L(['Paws: 1 for every happy dog, 3 for a task (5 for a theme task) and 2 for a daily gift. What you collect stays with you.', 'Tassar: 1 för varje glad hund, 3 för ett uppdrag (5 för ett temauppdrag) och 2 för en gåva. Det du hämtar blir kvar.']);
    rader.push(R(14 + radbryt(forkl, C.W - 36, 12).length * 15, (x, y, w) => stycke(forkl, x, y + 16, w, { storlek: 12, farg: FARG.gra, rad: 15 })));
    const cw = guld ? Math.floor((C.W - 36 - 50) / 2) : C.W - 36 - 46;
    rader.push(R(26, (x, y) => { text(L(['Free', 'Gratis']), x + 46 + cw / 2, y + 20, { just: 'center', storlek: 13, farg: FARG.gron }); if(guld) text(L(['Gold', 'Guld']), x + 50 + cw + cw / 2, y + 20, { just: 'center', storlek: 13, farg: '#a86a1c' }); }));
    const cell = (rad, i, x, y, w, h) => { const b = (rad === 'g' ? D.PASS.gratis : D.PASS.guld)[i], tagen = ps[rad].includes(i), kan = F.passKan(rad, i), last = rad === 'b' && !ps.kopt, nadd = i < niva;
      C.g.fillStyle = kan ? `rgba(246,208,80,${(0.45 + 0.25 * Math.sin(C.t * 5)).toFixed(2)})` : tagen ? 'rgba(138,126,120,0.2)' : rad === 'b' ? 'rgba(246,208,80,0.2)' : 'rgba(156,122,72,0.12)'; C.g.fillRect(x, y, w, h);
      if(!nadd || last) C.g.globalAlpha = 0.55;
      if(b.klad) kladIk(b.klad, ps.tema, x + 4, y + h / 2 - 16); else ikon(b.mynt ? 'mynt' : 'godis', x + 4, y + h / 2 - 16);
      const l1 = b.klad ? L(D.KLADER[b.klad]) : b.mynt ? '+' + tal(b.mynt) : L(['+{0} treats', '+{0} godis'], b.godis), l2 = !b.klad && b.mynt && b.godis ? L(['+{0} treats', '+{0} godis'], b.godis) : null;
      const mx = w - 44 - (tagen || last ? 26 : 0); text(l1, x + 40, y + (l2 ? 24 : 32), { storlek: 13, max: mx }); if(l2) text(l2, x + 40, y + 40, { storlek: 11, farg: FARG.gra, max: mx });
      C.g.globalAlpha = 1;
      if(tagen) ikon('ok', x + w - 30, y + 2); else if(last) ikon('las', x + w - 30, y + 2); else if(kan) text(L(['Collect', 'Hämta']), x + w - 4, y + h - 6, { just: 'right', storlek: 11, farg: FARG.gron });
      kn('pass_' + rad + i, x, y, w, h, () => { if(kan){ const r = F.passHamta(rad, i); if(!r) return; ljud('gava'); F.flyg(x + w / 2, y + h / 2, r.mynt ? 'mynt' : 'hjarta', 0, r.mynt ? 5 : 1);
          if(r.klad) toast(L(['New in the Wardrobe: {0}!', 'Nytt i Garderoben: {0}!'], L(D.TEMAKLAD[r.klad + ':' + ps.tema])), 'garderob'); }
        else if(last && salj) kopa('sasongspass', 'pass'); else ljud('nej'); }); };
    D.PASS.steg.forEach((n, i) => rader.push(R(64, (x, y, w) => { const nadd = i < niva;
      C.g.fillStyle = nadd ? FARG.gron : 'rgba(156,122,72,0.35)'; C.g.fillRect(x + 4, y + 14, 34, 34);
      text(tal(n), x + 21, y + 36, { just: 'center', storlek: n >= 100 ? 11 : 13, farg: nadd ? FARG.ljus : FARG.gra });
      cell('g', i, x + 46, y + 4, cw, 56); if(guld) cell('b', i, x + 50 + cw, y + 4, cw, 56); })));
    const huvud = (x, y, w) => { const nasta = D.PASS.steg[niva];
      text(L(['{0} days left', '{0} dagar kvar'], ss.kvar), x, y + 18, { storlek: 13, farg: FARG.gra });
      text(L(['{0} paws', '{0} tassar'], tal(ps.tassar)), x + w, y + 18, { just: 'right', storlek: 15, farg: FARG.text });
      matare(x, y + 28, w, 10, nasta ? (ps.tassar - (D.PASS.steg[niva - 1] || 0)) / (nasta - (D.PASS.steg[niva - 1] || 0)) : 1, 'gul');
      return 44; };
    const fotTxt = L(['Only for this season: {0} days left. Rewards you collect stay with you.', 'Gäller bara den här säsongen: {0} dagar kvar. Det du hämtar blir kvar.'], ss.kvar);
    const fotH = salj ? 58 + radbryt(fotTxt, C.W - 36, 11).length * 14 : ps.kopt ? 34 : 0;
    ark(L(['Season pass: {0}', 'Säsongspass: {0}'], L(t.kort)), 'pass', rader, { hog: true, huvud, ...(fotH ? { fotH, fot: (x, y, w) => {
      if(salj){ knapp('passKop', x, y + 2, w, 46, L(['Unlock the gold row · {0}', 'Lås upp guldraden · {0}'], P.prisText('sasongspass')), () => kopa('sasongspass', 'pass'), { farg: 'gul', ikon: 'kop_sasongspass', storlek: 14 });
        stycke(fotTxt, x + w / 2, y + 66, w, { just: 'center', storlek: 11, rad: 14, farg: FARG.gra }); }
      else text(L(['The gold row is unlocked until the season ends.', 'Guldraden är upplåst säsongen ut.']), x + w / 2, y + 22, { just: 'center', storlek: 12, farg: FARG.gron, max: w }); } } : {}) });
  },
  // ---------- s7: hundutställningen på lördagar ----------
  utstInfo(){ const txt = L(['Every Saturday you can enter a regular. The judge gives points for clothes, friendship and fur. Dogs on the podium win the show rosette, which you can only get here.', 'Varje lördag kan du anmäla en stamgäst. Domaren ger poäng för kläder, vänskap och päls. Hundarna på prispallen vinner utställningsrosetten, som bara finns här.']);
    const th = radbryt(txt, Math.min(C.W - 28, 362) - 32, 14).length * 18;
    ruta(L(['Dog show today!', 'Hundutställning i dag!']), 'pokal', (x, y, w) => { const h = stycke(txt, x, y + 10, w, { storlek: 14, rad: 18 });
      kladIk('rosett', 'utst', x + w / 2 - 50, y + h + 4); ikon('pokal', x + w / 2 + 18, y + h + 4);
      knapp('utstValj', x, y + h + 48, w, 46, L(['Choose a dog', 'Välj hund']), () => oppna('utst'), { farg: 'gul', ikon: 'pokal' });
      knapp('utstSenare', x, y + h + 102, w, 40, L(['Later', 'Senare']), () => stang(), { farg: 'vit', storlek: 13 }); }, 58 + th + 48 + 54 + 58); },
  utst(){
    if(F.utstGjord()){ oppna('utstBedom'); return; }
    const sum = (p) => p[0] + p[1] + p[2], l = F.stamgaster().map((h) => [h, F.utstPoang(h)]).sort((a, b) => sum(b[1]) - sum(a[1]));
    const rader = [R(56, (x, y, w) => knapp('utstGarderob', x, y + 6, w, 44, L(['Dress up first', 'Klä upp först']), () => oppna('garderob', { id: l[0]?.[0].id }), { farg: 'bla', ikon: 'garderob', storlek: 14 })),
      ...l.map(([h, p]) => R(80, (x, y, w) => rad(x, y, w, 76, F.portratt(h), h.namn + ' · ' + L(['{0} points', '{0} poäng'], sum(p)), L(['Clothes {0} · Friendship {1} · Fur {2}', 'Kläder {0} · Vänskap {1} · Päls {2}'], ...p), L(['Enter', 'Anmäl']),
        () => { if(!F.utstIdag()){ ljud('nej'); stang(); return; } if(F.utstAnmal(h.id)){ ljud('ringklocka'); oppna('utstBedom'); } }, { id: 'utst_' + h.id, farg: 'gul', bryt: true })))];
    const tips = L(['Clothes: 3 points per item. Friendship: 2 points per heart. Fur: 4 points, +3 for a bath and +3 for the grooming table in the last week.', 'Kläder: 3 poäng per plagg. Vänskap: 2 poäng per hjärta. Päls: 4 poäng, +3 för bad och +3 för trimbordet den senaste veckan.']);
    ark(L(['Enter a regular', 'Anmäl en stamgäst']), 'pokal', rader, { hog: true, huvud: (x, y, w) => stycke(tips, x, y + 14, w, { storlek: 12, farg: FARG.gra, rad: 15 }) + 8 });
  },
  // bedömningen: hunden går in i ringen och domaren ger poäng (korten vänds ett i taget), sedan prispallen och belöningen
  utstBedom(m){
    const u = S().utst; if(!u){ C.modal = null; return; }
    const h = F.hund(u.id), sum = (p) => p[0] + p[1] + p[2], dt = m.direkt || u.hamtad || u.sedd ? 99 : C.t - (m.t0 ?? C.t);
    const egen = { namn: u.namn, ras: h?.ras || 'tax', v: h?.v | 0, klad: h?.klad || {}, poang: u.poang, egen: true };
    const alla = [egen, ...u.rivaler.map((r) => ({ ...r, klad: { rosett: r.rosett, halsband: r.halsband } }))].sort((a, b) => sum(b.poang) - sum(a.poang) || (b.egen ? 1 : 0) - (a.egen ? 1 : 0));
    const kropp = (d, anim, fi) => G.hund({ ras: d.ras, v: d.v, halsband: F.hex(d.klad.halsband), rosett: F.hex(d.klad.rosett), troja: F.hex(d.klad.troja), luva: d.klad.luva || 0, halsduk: d.klad.halsduk || 0, anim, fi });
    if(dt >= 3 && !u.sedd){ u.sedd = true; F.spara(); }
    ruta(L(['The judge decides', 'Domaren bedömer']), 'pokal', (x, y, w) => {
      const sw = Math.floor(w / 2) * 2, sh = 132; bild(G.utstRing(sw / 2, sh / 2), x, y);
      if(dt < 3){ const a = Math.min(1, dt / 1.2), fy = y + 116;
        bildFot(kropp(egen, a < 1 ? 'walk' : 'sitt', Math.floor(C.t * (a < 1 ? 8 : 2)) % (a < 1 ? 4 : 2)), x + 44 + (sw * 0.5 - 60) * a, fy);
        bildFot(G.domare(dt > 1.3 ? 'vinka' : 'sta', Math.floor(C.t * 4) % 2), x + sw - 54, fy + 2, true); }
      else { const p = G.pall(), px = x + Math.round((sw / 2 - p.width) / 2) * 2, py = y + sh - p.height * 2 - 4;
        bild(p, px, py);
        [[alla[1], 0, 16], [alla[0], 1, 22], [alla[2], 2, 12]].forEach(([d, i, hh]) => { if(d) bildFot(kropp(d, d.egen ? 'glad' : 'idle', Math.floor(C.t * (d.egen ? 8 : 3)) % 4), px + i * 64 + 32, py + (24 - hh) * 2 + 4, i === 2); });
        if(!m.fanfar){ m.fanfar = true; if(!u.hamtad && dt < 99){ ljud('fanfar'); if(u.plats <= 3) F.fest(C.W / 2, y + 40); } } }
      // domarens tre kort
      const kw = Math.floor((w - 16) / 3), ky = y + sh + 8;
      [L(['Clothes', 'Kläder']), L(['Friendship', 'Vänskap']), L(['Fur', 'Päls'])].forEach((t, i) => { const vis = dt > 1.3 + i * 0.5, cx = x + i * (kw + 8);
        if(vis && !m['lj' + i] && dt < 99){ m['lj' + i] = true; ljud('pling'); }
        C.g.fillStyle = vis ? 'rgba(246,208,80,0.3)' : 'rgba(156,122,72,0.12)'; C.g.fillRect(cx, ky, kw, 56);
        text(t, cx + kw / 2, ky + 18, { just: 'center', storlek: 12, farg: FARG.gra, max: kw - 6 });
        text(vis ? String(u.poang[i]) : '?', cx + kw / 2, ky + 46, { just: 'center', storlek: 22, farg: vis ? FARG.text : FARG.gra }); });
      if(dt < 3) return;
      // placeringarna
      let yy = ky + 66;
      alla.forEach((d, i) => { if(d.egen){ C.g.fillStyle = 'rgba(246,208,80,0.35)'; C.g.fillRect(x, yy, w, 24); }
        text(`${i + 1}. ${d.namn}`, x + 6, yy + 17, { storlek: 14, max: w * 0.42 }); text(L(D.RASER[d.ras]?.namn || D.RASER.tax.namn), x + w * 0.47, yy + 17, { storlek: 12, farg: FARG.gra, max: w * 0.3 });
        text(L(['{0} points', '{0} poäng'], sum(d.poang)), x + w - 6, yy + 17, { just: 'right', storlek: 14, farg: d.egen ? FARG.gron : FARG.text }); yy += 24; });
      yy += 8;
      const res = u.plats <= 3 ? L(['Place {0}! +{1} coins and the show rosette', 'Plats {0}! +{1} mynt och utställningsrosetten'], u.plats, tal(u.mynt)) : L(['Place {0}. +{1} coins. Try again next Saturday!', 'Plats {0}. +{1} mynt. Nytt försök nästa lördag!'], u.plats, tal(u.mynt));
      const rh = stycke(res, x + w / 2, yy + 14, w, { just: 'center', storlek: 14, rad: 17, farg: u.plats <= 3 ? FARG.gron : FARG.text });
      const by = yy + Math.max(20, rh) + 4;
      if(!u.hamtad) knapp('utstTa', x, by, w, 48, L(['Collect', 'Hämta']), () => { const r = F.utstHamta(); if(!r) return; ljud('gava'); F.flyg(x + w / 2, by, 'mynt', 0, 8); if(r.plats <= 3) F.fest(C.W / 2, y + 60); }, { farg: 'gul', ikon: 'mynt' });
      else if(u.plats <= 3 && h) knapp('utstKla', x, by, w, 48, L(['Put on the rosette', 'Sätt på rosetten']), () => { h.klad.rosett = 'utst'; h.klad.luva = null; ljud('voff'); F.spara(); oppna('garderob', { id: h.id, del: 'tema_utst' }); }, { farg: 'bla', ikon: 'garderob' });
      else knapp('utstOk', x, by, w, 48, L(['OK', 'Okej']), () => stang(), { farg: 'gron' });
    }, 488, { las: !u.hamtad });
  },
  // ---------- s10: kvällspromenaden längs stranden ----------
  // Hela skärmen: himlen i solnedgång, havet och sanden som rullar förbi medan spelaren går åt höger med tre hundar i
  // koppel. Trycker spelaren på en sak i sanden (pinne, snäcka, sjöstjärna) springer den närmaste lediga hunden dit,
  // nosar och plockar upp den, och mynten flyger till räknaren. Efter D.PROMENAD.sek sekunder (eller Gå hem) kommer
  // slutrutan, och mynten läggs till först när spelaren trycker Hämta.
  promenad(m, dt){
    const P0 = D.PROMENAD, W = C.W, H = C.H, g = C.g, j2 = (v) => Math.round(v / 2) * 2;
    const yH = j2(Math.max(C.st + 130, H * 0.3)), yS = yH + 64, gang = j2(yS + (H - yS) * 0.36), gx = j2(W * 0.2);
    const plats = (i) => ({ x: gx + 74 + [10, 58, 30][i % 3], y: gang + [-30, 4, 38][i % 3] });
    if(!m.hundar){ m.hundar = F.promenadHundar().map((h, i) => ({ h, i, ...plats(i), mal: null, nos: 0, spar: 0, vand: false })); Object.assign(m, { saker: [], tid: 0, rull: 0, nasta: 0.5, mynt: 0, antal: 0, fly: [], spar: [], sid: 0 }); ljud('voff'); }
    const slut = m.slut || m.tid >= P0.sek, yMin = yS + 30, yMax = H - C.sb - 44;
    const vardet = (typ) => Math.round(P0.saker[typ].mynt * (1 + P0.perNiva * S().niva));
    if(!slut && dt > 0){
      m.tid += dt; m.rull += P0.fart * dt; m.nasta -= dt;
      if(m.nasta <= 0){ const l = Object.entries(P0.saker), tot = l.reduce((a, [, s]) => a + s.vikt, 0); let r = Math.random() * tot, typ = l[0][0]; for(const [id, s] of l){ r -= s.vikt; if(r <= 0){ typ = id; break; } }
        m.nasta = P0.var * (0.7 + Math.random() * 0.6); m.saker.push({ id: m.sid++, typ, wx: m.rull + W + 20, y: j2(yMin + Math.random() * (yMax - yMin)) }); }
      for(const d of m.hundar){ let mx, my, fart;
        if(d.nos > 0){ d.x -= P0.fart * dt; d.nos -= dt;
          if(d.nos <= 0){ const s = d.mal, v = vardet(s.typ); m.saker = m.saker.filter((q) => q !== s); m.mynt += v; m.antal++; m.fly.push({ x: s.wx - m.rull, y: s.y - 10, t: 0, v }); ljud('mynt'); d.mal = null; }
          continue; }
        if(d.mal){ const s = d.mal, sx = s.wx - m.rull; if(sx < -16){ d.mal = null; s.hund = null; continue; }
          const fran = d.x < sx; mx = sx + (fran ? -22 : 22); my = s.y; fart = 240;
          if(Math.hypot(mx - d.x, my - d.y) < 8){ d.x = mx; d.y = my; d.vand = !fran; d.nos = 0.7; ljud('snark'); continue; } }
        else { const p = plats(d.i); mx = p.x; my = p.y; fart = 150; }
        const dx = mx - d.x, dy = my - d.y, L0 = Math.hypot(dx, dy), steg = Math.min(L0, fart * dt);
        if(L0 > 0.5){ d.x += dx / L0 * steg; d.y += dy / L0 * steg; } d.vand = dx < -2 && L0 > 4;
        d.spar -= dt; if(d.spar <= 0){ d.spar = 0.32; m.spar.push({ wx: d.x + m.rull + (d.vand ? 8 : -8), y: d.y }); } }
      m.saker = m.saker.filter((s) => s.hund || s.wx - m.rull > -30); m.spar = m.spar.filter((p) => p.wx - m.rull > -16).slice(-80);
    }
    for(const f of m.fly) f.t += dt; m.fly = m.fly.filter((f) => f.t < 0.7);
    kn('promBak', 0, 0, W, H, () => {});
    // bakgrunden: himmel, hav och sanden som rullar
    bild(G.himmel(Math.ceil(W / 2), yH / 2), 0, 0); bild(G.hav(Math.ceil(W / 2), 32, Math.floor(C.t * 2) % 2), 0, yH);
    const sh = Math.ceil((H - yS) / 2), off = -j2(m.rull % 128); for(let x = off; x < W; x += 128) bild(G.sandRemsa(sh), x, yS);
    for(const p of m.spar) bild(G.tassavtryck(), p.wx - m.rull - 5, p.y - 8);
    // sakerna i sanden
    for(const s of m.saker){ const sx = s.wx - m.rull, b = G.strandSak(s.typ); bildFot(b, sx, s.y);
      if(((C.t + s.id * 0.37) % 1.6) < 0.16){ g.fillStyle = '#fff8ec'; g.fillRect(j2(sx - 2), j2(s.y - b.height * 2 - 6), 2, 6); g.fillRect(j2(sx - 4), j2(s.y - b.height * 2 - 4), 6, 2); }
      if(!slut && !s.hund) kn('sak_' + s.id, sx - 26, s.y - 40, 52, 52, () => { const fria = m.hundar.filter((d) => !d.mal); if(!fria.length){ ljud('nej'); return; }
        const d = fria.sort((a, b) => Math.hypot(a.x - sx, a.y - s.y) - Math.hypot(b.x - sx, b.y - s.y))[0]; d.mal = s; s.hund = d; m.forsta = true; ljud('voff'); }); }
    // spelaren och hundarna, de bakre först
    const fi = Math.floor(m.tid * 6) % 4, sAnim = slut ? 'sta' : 'walk';
    const anim = (d) => (d.nos > 0 ? 'ata' : slut ? 'sitt' : d.mal ? 'springa' : 'walk'), dfi = (d) => Math.floor(C.t * (d.nos > 0 ? 4 : d.mal ? 10 : 8) + d.i) % 4;
    const figurer = [{ y: gang, rita: () => bildFot(G.spelare(sAnim, fi), gx, gang) }, ...m.hundar.map((d) => ({ y: d.y, rita: () => bildFot(F.hundBild(d.h, { anim: anim(d), fi: dfi(d) }), j2(d.x), j2(d.y), d.vand) }))];
    figurer.sort((a, b) => a.y - b.y).forEach((f) => f.rita());
    // kopplen: från handen till halsbandet, med en båge som sträcks när hunden springer långt
    const ha = G.spelareHand(sAnim, fi), hx = gx - 18 + ha[0] * 2, hy = gang - 64 + ha[1] * 2;
    for(const d of m.hundar){ const hn = G.hundHals(d.h.ras, anim(d), dfi(d)), nx = j2(d.x) + (d.vand ? 32 - hn[0] * 2 : hn[0] * 2 - 32), ny = j2(d.y) - 52 + hn[1] * 2;
      const L0 = Math.hypot(nx - hx, ny - hy), sag = Math.max(2, 34 - L0 * 0.22), cx = (hx + nx) / 2, cy = (hy + ny) / 2 + sag, n = Math.ceil(L0 / 2) + 2;
      for(let i = 0; i <= n; i++){ const t = i / n, x = (1 - t) * (1 - t) * hx + 2 * (1 - t) * t * cx + t * t * nx, y = (1 - t) * (1 - t) * hy + 2 * (1 - t) * t * cy + t * t * ny;
        g.fillStyle = '#5a2a20'; g.fillRect(j2(x), j2(y) + 2, 2, 2); g.fillStyle = '#b4502e'; g.fillRect(j2(x), j2(y), 2, 2); } }
    // överst: mynten som hittats, tiden och Gå hem
    const ty = C.st + 6, mx0 = 56;
    panel(8, ty, j2(W - 16), 56, 'papper'); ikon('mynt', 18, ty + 12);
    const mxt = tal(m.mynt); text(mxt, mx0, ty + 37, { storlek: 18 });
    const bx0 = j2(mx0 + Math.max(56, bredd(mxt, 18) + 14)), bw = W - 8 - 126 - 12 - bx0;
    ikon('klocka', bx0, ty + 12); matare(bx0 + 36, ty + 24, Math.max(30, bw - 36), 10, Math.max(0, 1 - m.tid / P0.sek), 'gul');
    if(!slut) knapp('promHem', W - 8 - 126, ty + 6, 118, 44, L(['Go home', 'Gå hem']), () => { ljud('klick'); m.slut = true; }, { farg: 'brun', storlek: 14 });
    for(const f of m.fly){ const a = Math.min(1, f.t / 0.6), e = a * a, x = f.x + (24 - f.x) * e, y = f.y + (ty + 26 - f.y) * e;
      bild(G.smaMynt(Math.floor(C.t * 10) % 4), x - 7, y - 7); if(a < 0.8) text('+' + f.v, f.x, f.y - 26 - a * 24, { just: 'center', storlek: 15, farg: FARG.guld, skugga: FARG.mork }); }
    // första gången: vad man ska göra, och handen pekar på den första saken
    if(!m.forsta && !slut){ const txt = L(['Tap sticks and shells in the sand. The dogs sniff them out and fetch them.', 'Tryck på pinnar och snäckor i sanden. Hundarna nosar upp dem och hämtar dem.']), w = Math.min(W - 32, 330), rh = radbryt(txt, w - 24, 14).length * 18 + 20;
      panel(j2((W - w) / 2), ty + 66, j2(w), j2(rh), 'papper'); stycke(txt, (W - w) / 2 + 12, ty + 88, w - 24, { storlek: 14, rad: 18 });
      const s = m.saker.find((q) => !q.hund && q.wx - m.rull < W - 40 && q.wx - m.rull > 40); if(s) bild(G.hand(Math.floor(C.t * 3) % 2), s.wx - m.rull - 16, s.y - 74 + Math.round(Math.sin(C.t * 6) * 2) * 2); }
    if(!slut) return;
    // slutrutan
    if(!m.slutLjud){ m.slutLjud = true; ljud('pling'); }
    ruta(L(['Nice walk!', 'Härlig promenad!']), 'koppel', (x, y, w) => {
      m.hundar.forEach((d, i) => bild(F.portratt(d.h), x + w / 2 - 84 + i * 60, y + 4));
      const th = stycke(L(['The dogs found {0} things on the beach.', 'Hundarna hittade {0} saker på stranden.'], m.antal), x + w / 2, y + 78, w, { just: 'center', storlek: 14, rad: 18 });
      text(L(['+{0} coins', '+{0} mynt'], tal(m.mynt)), x + w / 2, y + 86 + th, { just: 'center', storlek: 20, farg: FARG.gron });
      knapp('promTa', x, y + 100 + th, w, 48, L(['Collect', 'Hämta']), () => { if(F.promenadKlar(m.mynt, m.antal)){ ljud('gava'); F.flyg(C.W / 2, y + 120, 'mynt', 0, 8); } C.modal = null; }, { farg: 'gul', ikon: 'mynt' });
    }, 58 + 100 + 18 * 2 + 64, { las: true });
  },
  // ---------- dagens uppdrag ----------
  uppdrag(){
    const s = S(), l = s.du.uppdrag;
    const t = (u) => u.typ === 'hundar' ? L(['Care for {0} dogs', 'Ta hand om {0} hundar'], u.n) : u.typ === 'bad' ? L(['Bathe {0} dogs', 'Bada {0} hundar'], u.n)
      : u.typ === 'godis' ? L(temaTexter(C.T.tema).godis, u.n) : u.typ === 'temaklad' ? L(temaTexter(C.T.tema).klad)
      : u.typ === 'glada' ? L(['{0} dogs go home happy', '{0} hundar går hem glada'], u.n) : L(['Earn {0} hearts', 'Få {0} hjärtan'], u.n);
    const ik = { hundar: 'hund', bad: 'st_bad', hjartan: 'hjarta', godis: 'godis', temaklad: kladBild(...(D.TEMAN[C.T.tema] || D.TEMAN.jul).klader[0]), glada: 'hjarta' };
    ark(L(['Today\'s tasks', 'Dagens uppdrag']), 'uppdrag', l.map((u, i) => R(84, (x, y, w) => { const v = Math.min(u.n, F.uppdragVarde(u)), klar = v >= u.n;
      if(u.tema){ C.g.fillStyle = 'rgba(76,138,54,0.16)'; C.g.fillRect(x, y + 2, w, 80); }   // s2: juluppdraget i grönt
      rad(x, y, w, 84, ik[u.typ], t(u), `${v}/${u.n} · ${L(['reward', 'belöning'])} ${tal(u.mynt)}`, u.tagen ? '✓' : klar ? L(['Collect', 'Hämta']) : null,
        () => { if(u.tagen || !klar) return; u.tagen = true; P.h('uppdrag', { typ: u.typ, tema: u.tema ? 1 : 0 }); F.mynt(u.mynt); F.passTassar(u.tema ? D.PASS.tassar.temauppdrag : D.PASS.tassar.uppdrag); F.flyg(x + w - 40, y + 40, 'mynt', 0, 5); F.spara(); ljud('gava'); }, { id: 'uppdrag' + i, farg: 'gul', knappIkon: u.tagen ? null : 'mynt', knappAv: u.tagen });
      matare(x + 46, y + 70, w - 160, 8, v / u.n, 'gron'); })), { huvud: (x, y, w) => { stycke(L(['New tasks every morning.', 'Nya uppdrag varje morgon.']), x, y + 14, w, { storlek: 13, farg: FARG.gra }); return 30; } });
  },
  // ---------- s12: godis till en kompis och hälsningskortet ----------
  godisSkicka(){
    const s = S(), kod = s.godisSkickad?.datum === F.idagStr() ? s.godisSkickad.kod : null, h = (kod && F.hund(s.godisSkickad.id)) || F.bastaStamgast();
    const dela = (k) => { const t = L(['A treat for your dogs from my daycare in Pet Shop Tycoon: Puppy Hotel! Open Friends, tap Type code and enter: {0}', 'En godisbit till dina hundar från mitt dagis i Pet Shop Tycoon: Puppy Hotel! Öppna Kompisar, tryck Skriv in och skriv: {0}'], k);
      let r = 'kopierad'; try { r = window.flerspel8 ? window.flerspel8.dela({ id: APP_STORE_ID, titel: 'Pet Shop Tycoon: Puppy Hotel', text: t }) : (navigator.clipboard?.writeText(t), 'kopierad'); } catch { /* ingen delning */ }
      Promise.resolve(r).then((x) => { if(x === 'kopierad') toast(L(['The code is copied. Paste it to your friend.', 'Koden är kopierad. Klistra in den till din kompis.']), 'ok'); }).catch(() => {}); };
    if(!kod){ const txt = L(['Pick a greeting. Your friend gets a treat and meets {0}.', 'Välj en hälsning. Kompisen får en godisbit och träffar {0}.'], h?.namn || ''), W2 = Math.min(C.W - 28, 362) - 32;
      const th = Math.max(52, radbryt(txt, W2 - 58, 14).length * 18 + 8);
      ruta(L(['Send a treat', 'Skicka godis']), 'godis', (x, y, w) => {
        if(h) bild(F.portratt(h), x, y + 2);
        stycke(txt, x + 58, y + 16, w - 58, { storlek: 14, rad: 18 });
        D.HALSNINGAR.forEach((t, i) => knapp('godisH' + i, x, y + th + 8 + i * 52, w, 46, L(t), () => { if(!F.godisKod(i)) return; ljud('gava'); dela(F.godisKod(i)); }, { farg: 'vit', storlek: 13 }));
      }, 58 + th + 8 + 4 * 52 + 12); return; }
    const info = L(['Your friend opens Friends, taps Type code and gets a treat.', 'Kompisen öppnar Kompisar, trycker Skriv in och får en godisbit.']), ih = radbryt(info, Math.min(C.W - 28, 362) - 32, 13).length * 17;
    ruta(L(['Treat sent!', 'Godisbiten är skickad!']), 'godis', (x, y, w) => {
      if(h) bild(F.portratt(h), x + w / 2 - 24, y);
      text(L(['Today\'s treat code', 'Dagens godiskod']), x + w / 2, y + 70, { just: 'center', storlek: 13, farg: FARG.gra });
      text(kod, x + w / 2, y + 100, { just: 'center', storlek: 24, max: w });
      stycke(info, x + w / 2, y + 128, w, { just: 'center', storlek: 13, rad: 17, farg: FARG.gra });
      knapp('godisDela', x, y + 120 + ih, w, 46, L(['Share the code', 'Dela koden']), () => dela(kod), { farg: 'gul', ikon: 'dela' });
      knapp('godisOk', x, y + 174 + ih, w, 40, L(['OK', 'Okej']), () => stang(), { farg: 'vit', storlek: 14 });
    }, 58 + 174 + ih + 40 + 14);
  },
  halsning(m){ const k = m.kort; if(!k){ C.modal = null; return; } const h = kortHund(k), txt = L(D.HALSNINGAR[k.halsning] || D.HALSNINGAR[0]), W2 = Math.min(C.W - 28, 362) - 32, th = radbryt(txt, W2, 15).length * 19;
    ruta(m.ny ? L(['A treat from a friend!', 'Godis från en kompis!']) : L(['Greeting', 'Hälsning']), 'godis', (x, y, w) => {
      text(kortFran(k), x + w / 2, y + 8, { just: 'center', storlek: 13, farg: FARG.gra, max: w });
      const b = G.hundByst({ ras: h.ras, v: h.v, rosett: F.hex(h.klad.rosett), halsband: F.hex(h.klad.halsband), troja: F.hex(h.klad.troja), luva: h.klad.luva || 0, halsduk: h.klad.halsduk || 0, tunga: true });
      bild(b, x + w / 2 - b.width, y + 16);
      text(h.namn, x + w / 2, y + 156, { just: 'center', storlek: 18, max: w }); text(L(D.RASER[h.ras].namn), x + w / 2, y + 174, { just: 'center', storlek: 12, farg: FARG.gra, max: w });
      hjartRad(h.vanskap, x + w / 2 - 45, y + 182);
      stycke(txt, x + w / 2, y + 222, w, { just: 'center', storlek: 15, rad: 19 });
      text(L(['Their daycare: level {0}', 'Kompisens dagis: nivå {0}'], k.niva + 1), x + w / 2, y + 214 + th + 14, { just: 'center', storlek: 12, farg: FARG.gra, max: w });
      if(m.ny){ ikon('godis', x + w / 2 - 52, y + 240 + th); text(L(['+1 treat', '+1 godis']), x + w / 2 - 14, y + 262 + th, { storlek: 16, farg: FARG.gron }); }
      knapp('halsningOk', x, y + 240 + th + (m.ny ? 40 : 0), w, 46, L(['Thanks!', 'Tack!']), () => stang(), { farg: 'gron' });
    }, 58 + 240 + th + (m.ny ? 40 : 0) + 46 + 14, { las: !!m.ny });
  },
  // ---------- kompisar ----------
  kompisar(m){
    const v = P.vanner, kod = v.kod(), l = m.lista?.vanner || v.cachad()?.vanner || [];
    // s12: godis till en kompis (en kod om dagen) och godiskoder man fått, utan server
    const kan = F.godisKanSkicka(), hl = S().halsningar || [];
    const godisRader = [R(76, (x, y, w) => rad(x, y, w, 72, 'godis', L(['A treat for a friend', 'Godis till en kompis']), kan ? L(['Once a day. Shows your best regular.', 'En gång om dagen. Visar din bästa stamgäst.']) : L(['Sent today. A new treat tomorrow!', 'Skickad i dag. Ny godisbit i morgon!']),
        kan ? L(['Send', 'Skicka']) : L(['Show', 'Visa']), () => { ljud('oppna'); oppna('godisSkicka'); }, { id: 'godisSkicka', farg: kan ? 'gul' : 'vit', knappIkon: kan ? 'godis' : null, bryt: true })),
      R(64, (x, y, w) => rad(x, y, w, 60, 'plus', L(['Got a treat code?', 'Har du fått en godiskod?']), '', L(['Type code', 'Skriv in']), () => {
        const t = window.prompt(L(['Type the treat code from your friend', 'Skriv godiskoden från din kompis']) || ''); if(!t) return; const r = F.godisTaEmot(t);
        if(r.kort){ ljud('gava'); oppna('halsning', { kort: r.kort, ny: true }); return; } ljud('nej');
        toast(r.fel === 'egen' ? L(['That is your own code. Send it to a friend!', 'Det är din egen kod. Skicka den till en kompis!']) : r.fel === 'gammal' ? L(['That code is too old. Ask for a new one!', 'Koden är för gammal. Be om en ny!'])
          : r.fel === 'anvand' ? L(['You have already used that code.', 'Den koden har du redan använt.']) : r.fel === 'max' ? L(['That is enough treats for today. Try again tomorrow!', 'Det räcker med godis för i dag. Försök igen i morgon!'])
          : L(['The code is not right. Check the letters.', 'Koden stämmer inte. Kolla bokstäverna.']), 'godis'); }, { id: 'godisSkrivIn', farg: 'gron' })),
      ...hl.slice(0, 5).map((k, i) => R(64, (x, y, w) => { const h = kortHund(k); rad(x, y, w, 60, F.portratt(h), kortFran(k) + ' · ' + h.namn, L(D.HALSNINGAR[k.halsning] || D.HALSNINGAR[0]), null, () => { ljud('oppna'); oppna('halsning', { kort: k }); }, { id: 'halsning_' + i, bryt: true }); }))];
    const rader = l.map((f) => R(56, (x, y, w) => rad(x, y, w, 56, f.inne ? 'hjarta' : 'kompisar', f.namn || f.kod, L(['Level {0}', 'Nivå {0}'], f.rang || 1) + (f.stjarnor ? ' · ' + L(['{0} dogs today', '{0} hundar i dag'], f.stjarnor) : '') + (f.inne ? ' · ' + L(['playing now', 'spelar nu']) : ''), null, null)));
    if(!l.length) rader.push(R(80, (x, y, w) => stycke(L(['No friends yet. Share your code and see whose daycare grows the fastest!', 'Inga kompisar än. Dela din kod och se vems dagis som växer fortast!']), x, y + 20, w, { storlek: 14, farg: FARG.gra })));
    // integritetssidan: «Reset my friend code» raderar allt på servern och ger en ny kod
    rader.push(R(60, (x, y, w) => knapp('vanNollstall', x, y + 12, w, 40, m.nollFraga ? L(['Tap again to erase your friends and code', 'Tryck igen för att radera kompisar och kod']) : L(['Reset my friend code', 'Nollställ min kompiskod']), async () => {
      if(!m.nollFraga){ m.nollFraga = true; ljud('klick'); return; }
      m.nollFraga = false; const r = await v.nollstall(); m.lista = { vanner: [] };
      toast(r?.ok ? L(['New friend code: {0}', 'Ny kompiskod: {0}'], r.kod || '…') : L(['No connection. Try again later.', 'Ingen anslutning. Försök igen senare.']), 'kompisar'); }, { farg: m.nollFraga ? 'rod' : 'vit', storlek: 13 })));
    rader.unshift(...godisRader);
    ark(L(['Friends', 'Kompisar']), 'kompisar', rader, { huvud: (x, y, w) => {
      text(L(['My code', 'Min kod']), x, y + 18, { storlek: 13, farg: FARG.gra }); text(kod ? kod.replace(/(\d{3})(\d{3})/, '$1 $2') : '…', x, y + 46, { storlek: 26 });
      knapp('vanDela', x + w - 132, y + 4, 132, 44, L(['Invite', 'Bjud in']), () => { const t = L(['Run a dog daycare with me in Pet Shop Tycoon: Puppy Hotel! My friend code: {0}', 'Driv hunddagis med mig i Pet Shop Tycoon: Puppy Hotel! Min kompiskod: {0}'], kod || ''); window.flerspel8 ? window.flerspel8.dela({ id: APP_STORE_ID, titel: 'Pet Shop Tycoon: Puppy Hotel', text: t }) : P.dela(); }, { farg: 'gul', ikon: 'dela', storlek: 14 });
      knapp('vanLagg', x, y + 58, w, 44, L(['Add a friend\'s code', 'Lägg till en kompis kod']), async () => { const k = window.prompt(L(['Enter your friend\'s six-digit code', 'Skriv kompisens sexsiffriga kod']) || ''); if(!k) return; const r = await v.laggTill(v.kodUrLank(k) || k); toast(r?.ok ? L(['Friend added!', 'Kompisen är tillagd!']) : L(['Could not add the code.', 'Koden gick inte att lägga till.']), 'kompisar'); if(r?.ok) m.lista = { vanner: r.vanner }; }, { farg: 'gron', ikon: 'plus', storlek: 14 });
      return 110; } });
    if(!kod) P.vanner.reg({}).catch(() => {});
  },
  // ---------- menyn: inställningar och länkar (K8) ----------
  meny(){
    const inst = installning(), rader = [];
    const r2 = (id, ik, rub, under, fn) => rader.push(R(58, (x, y, w) => rad(x, y, w, 58, ik, rub, under, null, fn, { id })));
    if(harMusik) r2('menyMusik', 'musik', L(['Music', 'Musik']), inst.musik ? L(['On', 'På']) : L(['Off', 'Av']), () => { sattLjud('musik', !inst.musik); ljud('klick'); });
    r2('menyLjud', 'ljud', L(['Sounds', 'Ljud']), inst.effekter ? L(['On', 'På']) : L(['Off', 'Av']), () => { sattLjud('effekter', !inst.effekter); ljud('klick'); });
    r2('menyNotis', 'notis', L(['Notifications', 'Notiser']), P.notisPa() ? L(['On', 'På']) : L(['Off', 'Av']), () => { P.satNotis(!P.notisPa()); ljud('klick'); });
    r2('menySprak', 'sprak', L(['Language', 'Språk']), langName(LANG), () => { ljud('klick'); oppna('sprak'); });
    r2('menyGuide', 'guide', L(['Show the guide again', 'Visa guiden igen']), '', () => { ljud('klick'); C.modal = null; F.guideStart(); });
    r2('menyMal', 'stjarna', L(['Goals and the 10 levels', 'Målen och de 10 nivåerna']), '', () => { ljud('klick'); oppna('mal'); });
    r2('menyKompisar', 'kompisar', L(['Friends', 'Kompisar']), '', () => { ljud('klick'); oppna('kompisar'); });
    // s5: Game Center (bara i appen från 1.0.1, när pluginet finns)
    if(P.harGC()) r2('menyGC', 'pokal', L(['Game Center', 'Game Center']), L(['Leaderboards and achievements', 'Topplistor och prestationer']), async () => { ljud('klick');
      if(!(await P.visaGC())) toast(L(['Sign in to Game Center in the iPhone settings.', 'Logga in i Game Center under Inställningar på iPhone.']), 'pokal'); });
    r2('menyFler', 'fler', L(['More games from 8bitcat', 'Fler spel från 8bitcat']), '', () => { ljud('klick'); oppna('fler'); });
    r2('menyDela', 'dela', L(['Share the game', 'Dela spelet']), '', () => { ljud('klick'); P.dela(); });
    r2('menyBetyg', 'betyg', L(['Rate the game', 'Betygsätt spelet']), '', () => { ljud('klick'); P.betygKnapp(); });
    r2('menyAterstall', 'aterstall', L(['Restore purchases', 'Återställ köp']), '', async () => { const n = await P.aterstall(); toast(typeof n === 'number' ? L(['{0} purchases restored', '{0} köp återställda'], n) : L(['Restore works in the iPhone app.', 'Återställning fungerar i iPhone-appen.']), 'aterstall'); });
    r2('menyIntegritet', 'info', L(['Privacy', 'Integritet']), '', () => P.oppna(P.integritetUrl()));
    r2('menySupport', 'info', L(['Support', 'Support']), '', () => P.oppna(P.integritetUrl().replace('privacy', 'support')));
    rader.push(R(40, (x, y, w) => text(`Pet Shop Tycoon: Puppy Hotel ${VERSION}`, x + w / 2, y + 26, { just: 'center', storlek: 12, farg: FARG.gra })));
    ark(L(['Menu', 'Meny']), 'meny', rader);
  },
  sprak(){ ark(L(['Language', 'Språk']), 'sprak', LANGS.map(([id, namn]) => R(52, (x, y, w) => rad(x, y, w, 52, null, namn, '', null, () => { ljud('klick'); F.spara(); setLang(id); }, { id: 'lang_' + id, markerad: id === LANG })))); },
  fler(){
    const l = P.flerSpel();
    ark(L(['More games from 8bitcat', 'Fler spel från 8bitcat']), 'fler', l.map((a) => R(60, (x, y, w) => { const ik = P.flerIkon(a, 40); if(ik){ C.g.imageSmoothingEnabled = true; C.g.drawImage(ik, x + 4, y + 10, 40, 40); C.g.imageSmoothingEnabled = false; } else ikon('fler', x + 6, y + 14);
      rad(x + 6, y, w - 6, 60, null, a.namn, 'App Store', L(['Open', 'Öppna']), () => P.oppnaSpel(a), { id: 'fler_' + a.id, bakgrund: false }); })));
  },
  // ---------- K26: notisfrågan som en egen ruta med ett konkret löfte ----------
  notis(m){
    const namn = F.stamgaster()[0]?.namn || 'Bella'; if(!m.fragad){ m.fragad = true; P.h('notis_fragad'); }   // p1: spelets egen notisfråga visades
    ruta(L(['Shall I remind you?', 'Ska jag påminna dig?']), 'notis', (x, y, w) => { stycke(L(['{0} will be waiting at the door. Shall I tell you when your regulars arrive, when a station is built and when your daily gift is ready? Never at night.', '{0} kommer att vänta vid dörren. Ska jag säga till när stamgästerna kommer, när en station är byggd och när dagens gåva väntar? Aldrig på natten.'], namn), x, y + 10, w, { storlek: 14, rad: 18 });
      knapp('notisJa', x, y + 120, w, 48, L(['Yes, remind me', 'Ja, påminn mig']), () => { C.modal = null; P.fragaNotis(); }, { farg: 'gron', ikon: 'notis' });
      knapp('notisNej', x, y + 176, w, 40, L(['No thanks', 'Nej tack']), () => { C.modal = null; P.nejNotis(); }, { farg: 'vit', storlek: 13 }); }, 300, { las: true });
  },
};
