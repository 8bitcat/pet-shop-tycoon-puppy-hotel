// Pet Shop Tycoon: Puppy Hotel – all grafik, ritad i kod i Drömgården-stilen: 1 bildpunkt = 2×2 CSS-px, ljus uppifrån
// vänster, ramper med 3–5 toner, sel-out-kontur (aldrig svart, aldrig på marken), markskugga och varma färger.
// Kontraktet står i spel/GRAFIK.md. Varje bild är en canvas i bildpunkter (1:1) som cachas på sina argument.
// Hundarna ritas ur ett skelett (bål, ben, hals, skalle, nos, öron och svans som rundade former med ljus och skugga),
// så att samma hund kan stå, gå, sitta, äta, sova, skaka sig, leka, springa och simma med samma päls, ras och kläder.
const A = window.ARK, Pix = A.Pix, PAL = A.PAL, mix = A.mix, mul = A.mul, hash = A.hash;

// ---------- färger ----------
const GRAS = PAL.gras, JORD = PAL.jord, SAND = PAL.sand, TRA = PAL.tra, STEN = PAL.sten, VATTEN = PAL.vatten, VITT = PAL.vitt;
const GUL = PAL.gul, ROD = PAL.rod, BLA = PAL.bla, LILA = PAL.lila, PAPPER = PAL.papper;
const STALLR = [0xf08e6c, 0xd9684a, 0xb44c3a, 0x8a3630];       // stallets röda brädor
const TEGEL = [0xc0604c, 0x9c463a, 0x7a3230, 0x582428];        // taket: mörkare rödbrunt tegel
const LADER = [0xc88c54, 0x9a6a3e, 0x74482c, 0x52301e];        // sadel och träns
const HO = [0xfff0a0, 0xf2cc5c, 0xd4a23a, 0xa87828];           // hö och halm
const STAL = [0xeef0ec, 0xc4c8cc, 0x949ca6, 0x687080, 0x484c5c];
const MORK = 0x3a2a2c, INNE = 0x3a262a, INNE2 = 0x2c1c20, ROSA = 0xf592b8;
// en ramp ur en basfärg: ljus (varmt), bas, skugga och mörk (drar åt brunlila)
const ramp = c => [mix(c, 0xfff6dc, 0.42), c, mix(mul(c, 0.8), 0x4a2a40, 0.14), mix(mul(c, 0.6), 0x3a2036, 0.24)];
const hex = h => typeof h === 'number' ? h : parseInt(String(h).replace('#', ''), 16);
const kl = (v, a, b) => Math.max(a, Math.min(b, v));
const rad = d => d * Math.PI / 180;

// ---------- cache och hjälpare ----------
const CACHE = new Map();
const memo = (k, f) => { let c = CACHE.get(k); if(!c){ c = f(); CACHE.set(k, c); } return c; };
// pixelbufferten till en canvas: sel-out-kontur och en markskugga under (sk = [cx, cy, rx, ry] eller en funktion som ritar i S)
function ut(P, sk, utanKontur){
  if(!utanKontur) P.kontur();
  const c = P.canvas(); if(!sk) return c;
  const S = Pix(P.w, P.h); if(typeof sk === 'function') sk(S); else S.skugga(sk[0], sk[1], sk[2], sk[3], 0.26);
  const u = S.canvas(); u.getContext('2d').drawImage(c, 0, 0); return u;
}
const bx = (P, x, y, w, h, r) => { P.rect(x, y, w, h, r[1]); P.rect(x, y, w, 1, r[0]); P.rect(x, y, 1, h, r[0]); P.rect(x, y + h - 1, w, 1, r[2]); P.rect(x + w - 1, y, 1, h, r[2]); };
const rnd = (P, cx, cy, rx, ry, r) => { P.ellips(cx, cy, rx, ry, r[2]); if(rx > 1 && ry > 1) P.ellips(cx - 1, cy - 1, rx - 1, ry - 1, r[1]); else P.ellips(cx, cy, rx, ry, r[1]); P.px(cx - (rx >> 1), cy - (ry >> 1), r[0]); };
// rundad platta (hörnen avskurna)
function platta(P, x, y, w, h, R, kant){ for(let j = 0; j < h; j++) for(let i = 0; i < w; i++){ if((i === 0 || i === w - 1) && (j === 0 || j === h - 1)) continue;
  const k = i === 0 || j === 0 || i === w - 1 || j === h - 1; P.px(x + i, y + j, k && kant !== undefined ? kant : j === (kant !== undefined ? 1 : 0) ? R[0] : j === h - (kant !== undefined ? 2 : 1) ? R[2] : R[1]); } }
// bild ur en teckenkarta
const KARTFARG = { W: 0xfff8ec, w: 0xf0e4cc, v: 0xd8c8ac, R: 0xe8604c, r: 0xc23e3a, P: 0xff9a84, q: 0x8c2636, G: 0xf6d050, g: 0xd8a030, Y: 0xfff0a0, y: 0xa87020,
  B: 0x5a90dc, b: 0x3d6cb8, C: 0xb8d8ff, c: 0x284a88, T: 0xc98e52, t: 0xa46a3a, U: 0xe8b878, u: 0x7c4a2a, k: 0x56321e,
  S: 0xc4c8cc, s: 0x949ca6, Z: 0xeef0ec, z: 0x687080, K: 0x3a2a2c, L: 0xa874d0, l: 0x7a4ca8, E: 0x86c04a, e: 0x4c8a36, F: 0xa8d65a, f: 0x386c2e,
  H: 0xf4c098, h: 0xd8986e, O: 0xf6a04a, o: 0xd07428, D: 0xf592b8, d: 0xd0648e, A: 0xa8e4f0, a: 0x6cc4e4, N: 0xfff4dc, n: 0xe0c890, M: 0xc8a468, m: 0x9c7a48 };
function karta(P, x, y, rader, extra){ rader.forEach((r, j) => { for(let i = 0; i < r.length; i++){ const c = extra && extra[r[i]] !== undefined ? extra[r[i]] : KARTFARG[r[i]]; if(c !== undefined) P.px(x + i, y + j, c); } }); }

export function rit(g, c, x, y){ g.imageSmoothingEnabled = false; g.drawImage(c, Math.round(x / 2) * 2, Math.round(y / 2) * 2, c.width * 2, c.height * 2); }
export function ritFot(g, c, cx, by){ rit(g, c, cx - c.width, by - c.height * 2); }

// en rundad form mellan två punkter (kapsel) med ljus uppifrån vänster. fn(ton, tf, of, tl, ol, px, py) ger färgen:
// ton 0 ljus … 3 mörk, tf = andel längs formen, of = −1…1 tvärs, tl och ol = samma i bildpunkter
function kap(P, a, r0, b, r1, fn, sk = 0){
  const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1e-6, L = Math.sqrt(L2), nx = dy / L, ny = -dx / L, R = Math.max(r0, r1) + 1;
  const x0 = Math.floor(Math.min(a[0], b[0]) - R), x1 = Math.ceil(Math.max(a[0], b[0]) + R), y0 = Math.floor(Math.min(a[1], b[1]) - R), y1 = Math.ceil(Math.max(a[1], b[1]) + R);
  for(let py = y0; py <= y1; py++) for(let px = x0; px <= x1; px++){
    const cx = px + 0.5 - a[0], cy = py + 0.5 - a[1], t = kl((cx * dx + cy * dy) / L2, 0, 1), r = r0 + (r1 - r0) * t, ex = cx - dx * t, ey = cy - dy * t;
    if(ex * ex + ey * ey > r * r) continue;
    const s = (ex * -0.5 + ey * -0.86) / Math.max(r, 0.8);
    let ton = r < 1.25 ? (s > -0.2 ? 1 : 2) : s > 0.5 ? 0 : s > -0.3 ? 1 : s > -0.76 ? 2 : 3; ton = Math.min(3, ton + sk);
    const ol = L > 0.01 ? ex * nx + ey * ny : -ey, c = fn(ton, t, ol / r, t * L, ol, px, py); if(c != null && c >= 0) P.px(px, py, c);
  }
}
// ett smalt ben, w bildpunkter brett (för hästarna i liten skala, där en kapsel blir ojämn)
function ben(P, a, b, w, fn, sk = 0){ const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), n = Math.max(1, Math.round(Math.max(Math.abs(dx), Math.abs(dy)))), vert = Math.abs(dy) >= Math.abs(dx);
  for(let i = 0; i < n; i++){ const t = (i + 0.5) / n, x = a[0] + dx * t, y = a[1] + dy * t;
    for(let k = 0; k < w; k++){ const px = vert ? Math.floor(x - w / 2 + 0.5) + k : Math.floor(x), py = vert ? Math.floor(y) : Math.floor(y - w / 2 + 0.5) + k;
      const c = fn(Math.min(3, (k === w - 1 && w > 1 ? 2 : 1) + sk), t, 0, t * L, k, px, py); if(c != null && c >= 0) P.px(px, py, c); } } }

// ---------- mark och byggdelar ----------
const GRON = [0xb4ec84, 0x62b44a, 0x3a7a34, 0x285a2c], VR = [VITT[0], VITT[0], VITT[2]], TR = [TRA[0], TRA[1], TRA[3]], R3 = r => [r[0], r[1], r[2]];
const lagg = (under, over) => { const c = Object.assign(document.createElement('canvas'), { width: under.width, height: under.height }), g = c.getContext('2d'); g.drawImage(under, 0, 0); g.drawImage(over, 0, 0); return c; };
function grasYta(P, x0, y0, w, h, v){ P.rect(x0, y0, w, h, GRAS[1]); const n = Math.round(w * h / 36);
  for(let i = 0; i < n; i++){ const px = x0 + ((hash(i, v, 1) * (w - 2)) | 0), py = y0 + ((hash(i, v, 2) * (h - 2)) | 0), t = hash(i, v, 3);
    if(t < 0.4){ P.px(px, py + 1, GRAS[0]); P.px(px + 1, py, GRAS[0]); }
    else if(t < 0.78){ P.px(px, py, GRAS[2]); P.px(px + 1, py + 1, GRAS[2]); if(px + 2 < x0 + w) P.px(px + 2, py, GRAS[2]); }
    else P.px(px, py, t < 0.9 ? 0xfff0a0 : 0xfff8ec); } }
export function gras(x, y){ const v = (hash(x, y, 7) * 4) | 0; return memo('gras' + v, () => { const P = Pix(16, 16); grasYta(P, 0, 0, 16, 16, v); return P.canvas(); }); }
function tegeltak(P, x, y, w, h, T, off = 0){ for(let j = 0; j < h; j++) for(let i = 0; i < w; i++){ const r = j >> 2, yy = j & 3; let c = yy === 0 ? T[0] : yy === 3 ? T[2] : T[1]; if(yy > 0 && (i + (r & 1) * 3 + off) % 6 === 0) c = T[2]; if(j === h - 1) c = T[3]; P.px(x + i, y + j, c); } }
function bradvagg(P, x, y, w, h, R, n = 5){ for(let j = 0; j < h; j++) for(let i = 0; i < w; i++){ const m = i % n; let c = m === n - 1 ? R[2] : R[1]; if(j < 2) c = m === n - 1 ? R[3] : R[2]; else if(m === 0 && hash(x + i, (y + j) >> 2, 9) < 0.25) c = R[0]; P.px(x + i, y + j, c); } }
function sockel(P, x, y, w, h){ P.rect(x, y, w, h, STEN[1]); P.rect(x, y, w, 1, STEN[0]); P.rect(x, y + h - 1, w, 1, STEN[2]); for(let i = 5; i < w; i += 8) P.rect(x + i, y + 1, 1, h - 1, STEN[2]); }
function fonster(P, x, y, w, h, ljus){ bx(P, x, y, w, h, VR); P.rect(x + 1, y + 1, w - 2, h - 2, ljus ? GUL[0] : VATTEN[0]); const m = (h - 2) >> 1; P.rect(x + 1, y + 1 + m, w - 2, h - 2 - m, ljus ? GUL[1] : VATTEN[1]); P.rect(x + (w >> 1), y + 1, 1, h - 2, VITT[0]); P.px(x + 2, y + 2, 0xffffff); }
function hjartaRit(P, x, y, R = ROD){ karta(P, x, y, ['.a.b.', 'abbbb', 'abbbc', '.bbc.', '..c..'], { a: R[0], b: R[1], c: R[2] }); }
function lyktaRit(P, x, y){ P.rect(x, y, 3, 1, MORK); P.rect(x, y + 1, 3, 3, GUL[1]); P.px(x + 1, y + 1, GUL[0]); P.px(x, y + 1, GUL[0]); P.rect(x, y + 4, 3, 1, MORK); P.px(x + 1, y - 1, MORK); }
function blomladaRit(P, x, y, w){ P.rect(x, y + 2, w, 2, TRA[2]); P.rect(x, y + 2, w, 1, TRA[1]); for(let i = 0; i < w; i++){ P.px(x + i, y + 1, i & 1 ? GRAS[2] : GRAS[3]); if(i % 2 === 0) P.px(x + i, y, [ROD[1], GUL[1], 0xfff8ec, ROSA][(i >> 1) & 3]); } }
function dorrblad(P, x, y, w, h, R, V){ for(let i = 0; i < w; i++) for(let j = 0; j < h; j++) P.px(x + i, y + j, i % 5 === 4 ? R[2] : R[1]);
  P.ram(x, y, w, h, R[3]); P.ram(x + 1, y + 1, w - 2, h - 2, V[0]); P.rect(x + 2, y + h - 2, w - 3, 1, V[1]); P.rect(x + w - 2, y + 2, 1, h - 3, V[1]);
  P.linje(x + 2, y + 2, x + w - 3, y + h - 3, V[0]); P.linje(x + w - 3, y + 2, x + 2, y + h - 3, V[0]); }
function bom(P, x0, y0, x1, y1, C){ const n = Math.max(1, Math.abs(x1 - x0)); for(let i = 0; i <= n; i++){ const x = x0 + i, y = Math.round(y0 + (y1 - y0) * i / n), v = (i >> 2) & 1; P.px(x, y, v ? 0xfff8ec : C[0]); P.px(x, y + 1, v ? VITT[2] : C[2]); if(!v && (i & 3) === 1) P.px(x, y, C[1]); } }
function stod(P, x, y0, y1, C){ P.rect(x, y0, 2, y1 - y0 + 1, VITT[0]); P.rect(x + 1, y0, 1, y1 - y0 + 1, VITT[2]); P.rect(x, y0, 2, 2, C[1]); P.px(x, y0, C[0]); P.rect(x - 1, y1, 4, 1, VITT[1]); P.px(x + 2, y1, VITT[2]); }

// =====================================================================================================================
// HUNDARNA
// =====================================================================================================================
// Hunden ritas ur ett litet skelett: bål (en kapsel mellan bakdel och bog), fyra ben, hals, skalle, nos, öron och svans.
// Rasen bestämmer måtten (HR) och pälsen (hundPals), så att samma hund kan stå, gå, sitta, äta, sova, skaka sig, leka,
// springa och simma med samma teckning och samma kläder. Duken är 32×26, fötterna på rad 25, kroppens mitt på x ≈ 16.
const SVART = [0x5c4e58, 0x3e3238, 0x2c2228, 0x1e161c], VITP = [0xfffaf0, 0xf4ead8, 0xd8cab0, 0xb4a48c];
const OGA = 0x2a1a20, TUNGA = [0xff8ea4, 0xe0607c], LERA = [0x9a7248, 0x7a5434, 0x5c3c26];
const deg = r => r * 180 / Math.PI;
// en oval med ljus uppifrån vänster: fn(ton, nx, ny, px, py), där nx och ny är −1…1 från mitten
function oval(P, cx, cy, rx, ry, fn, sk = 0){ for(let py = Math.floor(cy - ry); py <= Math.ceil(cy + ry); py++) for(let px = Math.floor(cx - rx); px <= Math.ceil(cx + rx); px++){
  const nx = (px + 0.5 - cx) / rx, ny = (py + 0.5 - cy) / ry; if(nx * nx + ny * ny > 1) continue; const s = nx * -0.5 + ny * -0.86;
  let ton = Math.min(rx, ry) < 1.3 ? (s > -0.2 ? 1 : 2) : s > 0.52 ? 0 : s > -0.3 ? 1 : s > -0.74 ? 2 : 3; ton = Math.min(3, ton + sk);
  const c = fn(ton, nx, ny, px, py); if(c != null && c >= 0) P.px(px, py, c); } }

// ---------- rasernas mått (bildpunkter) ----------
// ox = kroppens mitt på duken, L = halva avståndet mellan bakdelens och bogens mitt, rh/rc = deras radier, ll = benens
// synliga längd, lw = benens bredd, gap = luckan mellan närmaste och bortre benet, hr = skallens radie, hx/hy = skallens
// mitt räknat från bogen, nl/nr/ny = nosens längd, radie och läge under skallens mitt, ora = öronens sort
// (hang, sta, vik, pom), ol/orr/ow = öronens längd, radie och bredd, og = ögats höjd, sv = svansen: l längd, a vinkel
// uppåt från rakt bakåt, k böjning per led, r0/r1 radier, w hur mycket den viftar (grader).
const HR = {
  tax:        { ox: 14.4, L: 5.0, rh: 3.1, rc: 3.3, ll: 2.4, lw: 2, gap: 1, hr: 3.7, hx: 3.4, hy: -3.2, nl: 3.3, nr: 1.5, ny: 1.0, ora: 'hang', ol: 5.2, orr: 1.7, sv: { l: 5.6, a: 52, k: 6, r0: 1.2, r1: 0.7, w: 26 } },
  mops:       { ox: 15.5, L: 2.6, rh: 4.1, rc: 4.3, ll: 3, lw: 2, gap: 1, hr: 4.3, hx: 2.6, hy: -3.4, nl: 1.0, nr: 2.1, ny: 1.3, ora: 'vik', sv: { l: 5.5, a: 75, k: 70, r0: 1.1, r1: 1.0, w: 12 } },
  golden:     { ox: 15.0, L: 3.9, rh: 4.8, rc: 5.1, ll: 6, lw: 3, gap: 1, hr: 4.5, hx: 3.7, hy: -5.4, nl: 2.7, nr: 2.1, ny: 1.4, ora: 'hang', ol: 5.4, orr: 2.0, og: 3, brost: 1, sv: { l: 6.0, a: 62, k: 6, r0: 1.7, r1: 1.1, w: 24, typ: 'fjader' } },
  beagle:     { ox: 15.5, L: 3.7, rh: 4.1, rc: 4.3, ll: 4, lw: 2, gap: 1, hr: 4.3, hx: 3.8, hy: -4.6, nl: 3.0, nr: 1.9, ny: 1.2, ora: 'hang', ol: 6.2, orr: 2.0, sv: { l: 6.5, a: 72, k: -4, r0: 1.1, r1: 0.8, w: 24 } },
  vallhund:   { ox: 15.5, L: 4.8, rh: 3.7, rc: 3.9, ll: 3, lw: 2, gap: 1, hr: 4.1, hx: 3.6, hy: -4.2, nl: 3.0, nr: 1.7, ny: 1.2, ora: 'sta', ol: 5, ow: 4, sv: { l: 2.6, a: 35, k: 0, r0: 1.3, r1: 1.0, w: 30 } },
  pudel:      { ox: 15.5, L: 3.4, rh: 3.4, rc: 4.4, ll: 6, lw: 2, gap: 1, hr: 3.5, hx: 3.4, hy: -5.4, nl: 3.4, nr: 1.4, ny: 0.9, ora: 'pom', pom: 1, sv: { l: 4.2, a: 68, k: 0, r0: 0.8, r1: 0.8, w: 24, typ: 'tofs' } },
  dalmatiner: { ox: 15.0, L: 4.1, rh: 4.1, rc: 4.4, ll: 7, lw: 2, gap: 2, hr: 4.2, hx: 3.6, hy: -5.4, nl: 3.0, nr: 1.9, ny: 1.2, ora: 'hang', ol: 4.6, orr: 1.8, og: 3, sv: { l: 6.2, a: 54, k: 7, r0: 1.1, r1: 0.7, w: 24 } },
  husky:      { ox: 14.6, L: 4.1, rh: 4.8, rc: 5.0, ll: 5.5, lw: 3, gap: 1, hr: 4.6, hx: 3.7, hy: -4.4, nl: 2.9, nr: 1.9, ny: 1.3, ora: 'sta', ol: 4.4, ow: 4.4, og: 3, sv: { l: 9, a: 100, k: 36, r0: 1.9, r1: 1.5, w: 12, typ: 'yvig' } },
  // s8: corgin låg och lång med stora stående öron och en liten stubbsvans, chihuahuan liten med stort huvud och jätteöron,
  // schäfern stor med sluttande hängande svans, bernhardinern störst med tungt huvud och bred nos
  corgi:      { ox: 15.4, L: 4.7, rh: 3.8, rc: 4.0, ll: 2.4, lw: 2, gap: 1, hr: 4.1, hx: 3.6, hy: -4.0, nl: 2.8, nr: 1.7, ny: 1.2, ora: 'sta', ol: 5.6, ow: 4.8, sv: { l: 2.2, a: 40, k: 0, r0: 1.4, r1: 1.1, w: 30 } },
  chihuahua:  { ox: 15.6, L: 2.3, rh: 2.7, rc: 2.9, ll: 3.6, lw: 2, gap: 1, hr: 4.0, hx: 2.5, hy: -3.6, nl: 1.5, nr: 1.2, ny: 1.0, ora: 'sta', ol: 4.6, ow: 4.8, og: 3, sv: { l: 4.8, a: 84, k: 26, r0: 0.8, r1: 0.6, w: 26 } },
  schafer:    { ox: 15.4, L: 4.4, rh: 4.3, rc: 5.0, ll: 6, lw: 3, gap: 1, hr: 4.3, hx: 3.8, hy: -5.6, nl: 3.4, nr: 1.9, ny: 1.3, ora: 'sta', ol: 4.8, ow: 4.2, sv: { l: 6.4, a: -48, k: 14, r0: 1.7, r1: 1.2, w: 10, typ: 'yvig' } },
  bernhardiner: { ox: 14.8, L: 4.4, rh: 5.2, rc: 5.5, ll: 5.5, lw: 3, gap: 1, hr: 5.0, hx: 3.7, hy: -4.8, nl: 2.5, nr: 2.4, ny: 1.6, ora: 'hang', ol: 4.8, orr: 2.2, brost: 1, sv: { l: 6.0, a: -30, k: 16, r0: 1.8, r1: 1.3, w: 12, typ: 'fjader' } },
};

// ---------- pälsarna ----------
// K = { R (huvudrampen), L (ljusa tofsar), kropp, hals, skalle (från sidan), fram (framifrån), nos, mule, ora, ben, svans }
function hundPals(ras, v, vat){ return memo('hp' + ras + v + (vat ? 1 : 0), () => {
  const T = vat ? c => mix(mul(c, 0.8), 0x3c4c68, 0.16) : c => c, rp = R => R.map(T), ljus = R => [mix(R[0], 0xfffaf0, 0.55), R[0], R[1], R[2]];
  const tass = (t, tl, len) => Math.min(3, t + (tl > len - 1.3 ? 1 : 0));
  const en = R => ({ R, kropp: t => R[t], hals: t => R[t], skalle: t => R[t], fram: t => R[t], nos: t => R[t], mule: ljus(R), ora: t => R[Math.min(3, t + 1)], ben: (t, tl, len) => R[tass(t, tl, len)], svans: t => R[t] });
  const Wt = rp(VITP), D = rp(SVART); let K;
  if(ras === 'tax'){
    if(!v) K = en(rp([0xeaa468, 0xcc7c44, 0xa45c30, 0x7c4226]));
    else { const R = D, Tn = rp([0xf0b070, 0xd08a4c, 0xa86834, 0x804a28]); K = en(R); K.kropp = (t, tf, of) => tf > 0.84 && of < 0.15 ? Tn[t] : R[t]; K.hals = (t, tf, of) => of < -0.1 ? Tn[t] : R[t];
      K.skalle = (t, nx, ny) => nx > 0.1 && ny > 0.35 ? Tn[t] : R[t]; K.nos = (t, tf, of) => of < 0.3 ? Tn[t] : R[t]; K.ben = (t, tl, len) => tl > len - 2.4 ? Tn[t] : R[t]; K.ora = t => R[t]; K.bryn = Tn[1]; K.mork = 1; K.mule = Tn; }
  } else if(ras === 'mops'){
    if(!v){ const R = rp([0xf8dcae, 0xe8c28c, 0xc69e6a, 0x9e7a52]); K = en(R); K.skalle = (t, nx, ny) => nx > 0.4 && ny > -0.3 ? D[t] : R[t]; K.nos = t => D[t]; K.ora = t => D[t]; K.mule = [D[0], D[0], D[1], D[2]]; }
    else { const R = rp([0x6a6074, 0x453e50, 0x302b38, 0x211d29]); K = en(R); K.mork = 1; K.ora = t => R[t]; K.mule = [R[0], R[0], R[1], R[2]]; }
  } else if(ras === 'beagle'){
    const Bn = rp(v ? [0xfde4a8, 0xf2cc80, 0xd8aa5c, 0xb48a46] : [0xe29e5e, 0xc67e42, 0x9e5e30, 0x784628]), Sd = v ? Bn : D, Si = v ? Wt : Bn; K = en(Wt); K.R = Bn;
    K.kropp = (t, tf, of) => of < -0.3 || tf > 0.88 ? Wt[t] : of > -0.05 && tf > 0.06 && tf < 0.8 ? Sd[t] : Si[t];
    K.hals = (t, tf, of) => of < 0.05 ? Wt[t] : Bn[t]; K.skalle = (t, nx, ny) => nx > 0.5 && ny > -0.8 ? Wt[t] : Bn[t]; K.fram = (t, nx) => Math.abs(nx) < 0.2 ? Wt[t] : Bn[t];
    K.nos = t => Wt[t]; K.mule = Wt; K.ora = t => Bn[Math.min(3, t + 1)]; K.ben = (t, tl, len) => Wt[tass(t, tl, len)]; K.svans = (t, tf) => tf > 0.5 ? Wt[t] : Sd[t]; K.L = Wt;
  } else if(ras === 'vallhund'){
    const R = rp(v ? [0xeeac68, 0xd08848, 0xa86634, 0x804a28] : [0xbcb4aa, 0x988c80, 0x746a60, 0x564e48]), C = rp([0xfff4e0, 0xf0e0c4, 0xd4c0a0, 0xb09c7c]); K = en(R);
    K.kropp = (t, tf, of) => of < -0.45 || (tf > 0.86 && of < 0.2) ? C[t] : of > 0.5 ? R[Math.min(3, t + 1)] : R[t]; K.hals = (t, tf, of) => of < -0.05 ? C[t] : R[t];
    K.skalle = (t, nx, ny) => nx > -0.25 && ny > 0.3 ? C[t] : R[t]; K.fram = (t, nx, ny) => ny > 0.2 && Math.abs(nx) > 0.3 ? C[t] : R[t]; K.nos = (t, tf, of) => of < 0.25 ? C[t] : R[t]; K.mule = C; K.oraIn = C[2];
    K.ben = (t, tl, len) => tl > len * 0.5 ? C[tass(t, tl, len)] : R[t];
  } else if(ras === 'pudel'){
    const R = rp(v ? [0xfdd4a4, 0xf2b47c, 0xd4905a, 0xac6e40] : [0xfffaf0, 0xf2e6d4, 0xd8c8b2, 0xb4a28e]); K = en(R); K.kropp = t => R[Math.min(3, t + 1)]; K.hals = K.kropp; K.ben = t => R[Math.min(3, t + 1)];
    K.L = [mix(R[0], 0xffffff, 0.5), R[0], R[1], R[2]]; K.mule = R;
  } else if(ras === 'dalmatiner'){
    const S = T(v ? 0x9a643c : 0x3a2e36), SR = [mix(S, 0xffffff, 0.22), S, mul(S, 0.82), mul(S, 0.66)];
    const prick = (a, b, id) => { a = Math.floor(a); b = Math.floor(b); const h = hash(a >> 1, b >> 1, id); if(h > 0.4) return false; const k = (h * 50) | 0; return (a & 1) === (k & 1) && (b & 1) === ((k >> 1) & 1); };
    K = en(Wt); K.kropp = (t, tf, of, tl, ol) => prick(tl, ol + 40, 1) ? S : Wt[t]; K.hals = (t, tf, of, tl, ol) => prick((tl || 0) + 40, (ol || 0) + 40, 5) ? S : Wt[t];
    K.skalle = (t, nx, ny, px, py) => nx < 0.45 && nx > -0.8 && prick(px + 40, py + 40, 2) ? S : Wt[t]; K.fram = (t, nx, ny, px, py) => (Math.abs(nx) > 0.3 || ny < -0.45) && prick(px + 40, py + 40, 2) ? S : Wt[t];
    K.ora = t => SR[t]; K.ben = (t, tl, len, bak, far) => prick(tl, far ? 9 : 3, bak ? 6 : 7) ? S : Wt[tass(t, tl, len)]; K.svans = (t, tf) => tf > 0.35 && tf < 0.5 ? S : Wt[t]; K.mule = Wt; K.L = Wt;
  } else if(ras === 'husky'){
    const R = rp(v ? [0xe8a46c, 0xca8048, 0xa25e32, 0x7a4428] : [0xb2aeb8, 0x8c8896, 0x686474, 0x4c4856]); K = en(R);
    K.kropp = (t, tf, of) => of < -0.2 || (tf > 0.84 && of < 0.35) ? Wt[t] : of > 0.6 ? R[Math.min(3, t + 1)] : R[t]; K.hals = (t, tf, of) => of < 0.15 ? Wt[t] : R[t];
    K.skalle = (t, nx, ny) => (ny > 0.08 && nx > -0.5) || (nx > 0.55 && ny > -0.45) ? Wt[t] : R[t]; K.fram = (t, nx, ny) => ny > 0.05 || (Math.abs(nx) < 0.17 && ny > -0.65) ? Wt[t] : R[t];
    K.nos = t => Wt[t]; K.mule = Wt; K.oraIn = Wt[2]; K.ora = t => R[t]; K.ben = (t, tl, len) => Wt[tass(t, tl, len)]; K.svans = (t, tf, of) => of > 0.2 ? Wt[t] : R[t]; K.oga = T(0x8ad4f8); K.bryn = Wt[0]; K.L = Wt;
  } else if(ras === 'corgi'){
    // s8: röd och vit (v0) eller trefärgad med svart sadel (v1). Vitt på bröst, mage, nos, bläs och ben
    const R = rp(v ? [0xf4c088, 0xdc9a5c, 0xb4763e, 0x8a5630] : [0xf2a85e, 0xd8843a, 0xb0642a, 0x864a22]); K = en(R);
    K.kropp = (t, tf, of) => of < -0.4 || (tf > 0.84 && of < 0.25) ? Wt[t] : v && of > -0.1 && tf < 0.82 ? D[t] : R[t]; K.hals = (t, tf, of) => of < -0.05 ? Wt[t] : R[t];
    K.skalle = (t, nx, ny) => (ny > 0.22 && nx > -0.3) || (nx > 0.6 && ny > -0.4) ? Wt[t] : R[t]; K.fram = (t, nx, ny) => Math.abs(nx) < 0.16 || (ny > 0.28 && Math.abs(nx) < 0.75) ? Wt[t] : R[t];
    K.nos = (t, tf, of) => of < 0.3 ? Wt[t] : R[t]; K.mule = Wt; K.ben = (t, tl, len) => tl > len * 0.35 ? Wt[tass(t, tl, len)] : R[t]; K.svans = t => (v ? D : R)[t]; K.L = Wt;
  } else if(ras === 'chihuahua'){
    // s8: ljus (v0) eller choklad (v1) med ljusare nos och bröst
    const R = rp(v ? [0xb07a50, 0x8c5a3c, 0x6a402c, 0x4c2e22] : [0xf8dca8, 0xeabc7c, 0xc8965a, 0xa07444]), Lj = ljus(R); K = en(R);
    K.kropp = (t, tf, of) => tf > 0.82 && of < 0.1 ? Lj[t] : R[t]; K.hals = (t, tf, of) => of < -0.2 ? Lj[t] : R[t]; K.nos = (t, tf, of) => of < 0.2 ? Lj[t] : R[t]; K.mule = Lj;
    K.fram = (t, nx, ny) => ny > 0.35 && Math.abs(nx) < 0.45 ? Lj[t] : R[t]; if(v) K.bryn = Lj[1];
  } else if(ras === 'schafer'){
    // s8: svart och tan (v0) med svart sadel, svart nos och svarta öron, eller helsvart (v1)
    const Tn = rp([0xeeb070, 0xd08c4a, 0xa86834, 0x804c28]), Sv = rp([0x5e5664, 0x403a48, 0x2e2a34, 0x201c26]);
    if(v){ K = en(Sv); K.mork = 1; K.mule = [Sv[0], Sv[0], Sv[1], Sv[2]]; K.oraIn = Sv[1]; K.ora = t => Sv[Math.min(3, t + 1)]; }
    else { K = en(Tn); K.kropp = (t, tf, of) => of > -0.15 && tf > 0.08 && tf < 0.86 ? Sv[t] : Tn[t]; K.hals = (t, tf, of) => of > 0.35 ? Sv[t] : Tn[t];
      K.skalle = (t, nx, ny) => nx > 0.35 && ny > -0.5 ? Sv[Math.min(3, t)] : nx < -0.4 && ny < -0.2 ? Sv[t] : Tn[t]; K.fram = (t, nx, ny) => ny > -0.05 && Math.abs(nx) < 0.42 ? Sv[t] : Tn[t];
      K.nos = t => Sv[t]; K.mule = [Sv[0], Sv[0], Sv[1], Sv[2]]; K.ora = t => Sv[Math.min(3, t + 1)]; K.oraIn = Sv[1]; K.svans = (t, tf) => tf > 0.3 ? Sv[t] : Tn[t]; K.bryn = Tn[0]; }
  } else if(ras === 'bernhardiner'){
    // s8: röd och vit (v0) eller mahogny och vit (v1): vit nos, bläs, bröst, mage, ben och svanstipp
    const R = rp(v ? [0xb8623c, 0x94482a, 0x723422, 0x522618] : [0xe8904e, 0xc66c34, 0x9c5228, 0x723c20]); K = en(R);
    K.kropp = (t, tf, of) => of < -0.3 || (tf > 0.78 && of < 0.45) ? Wt[t] : R[t]; K.hals = (t, tf, of) => of < 0.2 ? Wt[t] : R[t];
    K.skalle = (t, nx, ny) => (ny > 0.15 && nx > -0.35) || (nx > 0.5 && ny > -0.6) ? Wt[t] : R[t]; K.fram = (t, nx, ny) => Math.abs(nx) < 0.2 || (ny > 0.25 && Math.abs(nx) < 0.8) ? Wt[t] : R[t];
    K.nos = t => Wt[t]; K.mule = Wt; K.ben = (t, tl, len) => Wt[tass(t, tl, len)]; K.svans = (t, tf) => tf > 0.72 ? Wt[t] : R[t]; K.L = Wt;
  } else K = en(rp(v ? [0xfff6e0, 0xf6e4c0, 0xdec89c, 0xbaa078] : [0xfbd88c, 0xecb45c, 0xcc8e40, 0xa46c2e]));
  K.L = K.L || ljus(K.R); K.mun = mix(K.R[3], OGA, 0.45); return K; }); }

// ---------- ställningarna ----------
// ben = [vinkel från lodrätt (plus = framåt), längd 0–1 (0 = ner till marken)] för närmaste bak, närmaste fram, bortre bak, bortre fram
const BENFAS = [[22, 1], [0, 1], [-22, 1], [0, 0.72]];
function hundPose(anim, f){ const p = { ben: [[0, 1], [0, 1], [0, 1], [0, 1]], sw: 0 }, k = f & 3;
  switch(anim){
    case 'walk': p.ben = [0, 2, 2, 0].map(ph => BENFAS[(k + ph) & 3]); p.lyft = k & 1; p.sw = [1, 0, -1, 0][k] * 0.6; break;
    case 'glad': p.hop = [0, 2, 3, 1][k]; p.sw = (k & 1 ? 1 : -1) * 1.25; p.tunga = 1; p.ora = 'upp'; p.tilt = [0, -6, -8, -2][k];
      p.ben = [[-6, 1], [[0, 1], [24, 0.9], [30, 0.9], [10, 1]][k], [4, 1], [[0, 1], [34, 0.9], [20, 0.9], [4, 1]][k]]; break;
    case 'ata': p.ata = 1; p.f = f & 1; p.sw = f & 1 ? 0.7 : 0; break;
    case 'skaka': p.dx = [-1, 1, -1, 1][k]; p.skak = k; p.slut = 1; p.ora = k & 1 ? 'upp' : 'bak'; p.sw = k & 1 ? 1 : -1; break;
    case 'leka': if(k < 2){ p.buga = 1; p.ben = [[-4, 1], [80, 0.85], [6, 1], [72, 0.85]]; p.svA = 72; p.sw = k ? 1 : -1; p.tunga = k; p.ora = 'upp'; }
      else { p.hop = k === 2 ? 2 : 4; p.tilt = k === 2 ? -16 : -24; p.ben = k === 2 ? [[-14, 1], [48, 0.8], [-4, 1], [60, 0.8]] : [[-34, 0.95], [66, 0.75], [-22, 0.95], [52, 0.75]]; p.tunga = 1; p.ora = 'bak'; p.sw = k === 2 ? 1 : -1; p.svA = 52; } break;
    case 'springa': { const S = [{ b: [[38, 0.8], [-34, 0.8], [26, 0.8], [-22, 0.8]], t: -3, h: 1 }, { b: [[-12, 1], [42, 0.9], [-24, 1], [54, 0.9]], t: -8, h: 0 },
        { b: [[-52, 1], [58, 1], [-42, 1], [48, 1]], t: 0, h: 2 }, { b: [[-34, 0.75], [12, 1], [-22, 0.75], [26, 1]], t: 7, h: 0 }][k];
      p.ben = S.b; p.tilt = S.t; p.hop = S.h; p.ora = 'bak'; p.svA = 14; p.sw = [0.3, -0.3, 0, 0.3][k]; p.tunga = k === 2; break; }
    case 'simma': p.simma = 1; p.by = f & 1; p.sw = f & 1 ? 1 : -1; p.svA = 42; break;
    case 'sitt': p.sitt = 1; p.sw = f & 1 ? 1 : -1; break;
    case 'tass': p.sitt = 1; p.tass = f & 1; p.sw = f & 1 ? 1 : -1; p.tunga = f & 1; p.ora = f & 1 ? 'upp' : undefined; break;   // s6: ge tass
    default: p.sw = [1, 0, -1, 0][k]; p.blink = k === 3; p.andas = k === 1 || k === 2 ? 0.4 : 0;
  }
  return p; }

// ett stående öra: en spets från basen (mitt på undersidan) och uppåt
function staOra(P, B, K, bas, lage, bortre){ const h = Math.round(B.ol), w = B.ow, lut = lage === 'bak' ? -0.5 : lage === 'upp' ? 0.05 : -0.14;
  for(let j = 0; j < h; j++){ const hw = w / 2 * (j + 0.8) / h, mx = bas[0] + lut * (h - j), y = Math.floor(bas[1] - h + j + 0.5), x0 = Math.round(mx - hw), x1 = Math.max(x0 + 1, Math.round(mx + hw));
    for(let x = x0; x < x1; x++) P.px(x, y, bortre ? K.ora(3, 0) : x > x0 && x < x1 - 1 && j > 1 ? (K.oraIn || mix(K.R[2], ROSA, 0.4)) : K.ora(x === x0 ? 0 : 1, 0)); } }
// huvudet från sidan. hc = skallens mitt på duken, na = nosens vinkel (plus = neråt)
function hundHuvud(P, B, K, hc, p, na, fl){ const hr = B.hr, c = Math.cos(rad(na)), s = Math.sin(rad(na)), R2 = (x, y) => [hc[0] + x * c - y * s, hc[1] + x * s + y * c], fx = Math.floor(hc[0]), fy = Math.floor(hc[1]);
  const n0 = R2(hr * 0.4, B.ny), n1 = R2(hr * 0.4 + B.nl, B.ny + 0.2), lage = p.ora;
  if(B.ora === 'sta') staOra(P, B, K, [hc[0] + hr * 0.5, hc[1] - hr * 0.55], lage, 1);
  oval(P, hc[0], hc[1], hr, hr, (ton, nx, ny, px, py) => K.skalle(ton, nx * c + ny * s, -nx * s + ny * c, px - fx, py - fy));
  kap(P, n0, B.nr * 1.08, n1, B.nr, (ton, tf, of) => K.nos(ton, tf, of));
  // munnen och tungan
  if(p.tunga){ const t = R2(hr * 0.4 + B.nl * 0.5, B.ny + B.nr + 0.6); P.px(t[0], t[1], TUNGA[0]); P.px(t[0], t[1] + 1, TUNGA[1]); if(B.nr > 1.8) P.px(t[0] - 1, t[1], TUNGA[0]); }
  else if(B.nl > 2){ const m = R2(hr * 0.4 + B.nl * 0.4, B.ny + B.nr * 0.6); P.px(m[0], m[1], K.mun); }
  // nosen: en svart tryffel längst fram
  const t = R2(hr * 0.4 + B.nl + B.nr * 0.5, B.ny - B.nr * 0.3), tx = Math.floor(t[0] - 0.5), ty = Math.floor(t[1] - 0.6); P.rect(tx, ty, 2, 2, OGA); P.px(tx, ty, 0x5c4a54);
  // ögat: stort och mörkt med en vit glimt
  const e = R2(hr * 0.2, -hr * 0.22), ex = Math.floor(e[0] - 0.5), ey = Math.floor(e[1] - 0.5), eh = B.og || 2;
  if(p.slut || p.blink) P.rect(ex - 1, ey + eh - 1, 3, 1, K.mork ? K.R[0] : K.mun);
  else { P.rect(ex, ey, 2, eh, OGA); P.px(ex, ey, 0xffffff);
    if(K.oga){ P.px(ex, ey + eh - 1, K.oga); if(eh > 2) P.px(ex + 1, ey + eh - 1, K.oga); } else if(K.mork){ P.px(ex, ey + eh, K.R[0]); P.px(ex + 1, ey + eh, K.R[0]); }
    if(K.bryn) P.px(ex + 1, ey - 1, K.bryn); }
  // närmaste örat
  if(B.ora === 'hang'){ const e0 = [hc[0] - hr * 0.42, hc[1] - hr * 0.6]; let e1 = [e0[0] - hr * 0.12, e0[1] + B.ol];
    if(lage === 'upp') e1 = [e0[0] - B.ol * 0.75, e0[1] + B.ol * 0.15]; else if(lage === 'bak') e1 = [e0[0] - B.ol * 0.9, e0[1] + B.ol * 0.4];
    kap(P, e0, B.orr * 0.85, e1, B.orr, (ton, tf) => K.ora(ton, tf)); }
  else if(B.ora === 'sta') staOra(P, B, K, [hc[0] - hr * 0.3, hc[1] - hr * 0.68], lage, 0);
  else if(B.ora === 'vik'){ const x = Math.round(hc[0] - hr * 0.7), y = Math.round(hc[1] - hr * 1.0); P.rect(x, y, 4, 2, K.ora(1, 0)); P.rect(x, y, 3, 1, K.ora(0, 0)); P.rect(x, y + 2, 3, 1, K.ora(2, 0)); P.px(x + 1, y + 3, K.ora(2, 0)); }
  else if(B.ora === 'pom'){ oval(P, hc[0] + 0.2, hc[1] - hr * 0.85, 2.9 * fl, 2.6 * fl, ton => K.L[ton]); oval(P, hc[0] - hr * 0.8, hc[1] + hr * 0.5, 2.1 * fl, 2.9 * fl, ton => K.L[Math.min(3, ton + 1)]); }
}
// svansen: leder från roten och bakåt, a = vinkeln uppåt från rakt bakåt, k = böjningen per led
function hundSvans(P, B, K, rot, a, k, fl, kort){ const S = B.sv, n = Math.max(2, Math.round(S.l / 1.6)), sl = S.l * kort / n, pts = [rot], tj = S.typ === 'yvig' || S.typ === 'fjader' ? 0.4 + 0.6 * fl : 1; let pt = rot;
  for(let i = 0; i < n; i++){ const r = rad(a); pt = [pt[0] - Math.cos(r) * sl, pt[1] - Math.sin(r) * sl]; pts.push(pt); a += k; }
  for(let i = 0; i < n; i++) kap(P, pts[i], (S.r0 + (S.r1 - S.r0) * i / n) * tj, pts[i + 1], (S.r0 + (S.r1 - S.r0) * (i + 1) / n) * tj, (ton, tf, of) => K.svans(ton, (i + tf) / n, of));
  if(S.typ === 'fjader' && fl === 1) for(let i = 1; i <= n; i++){ const q = pts[i]; P.px(q[0], q[1] + S.r0 + 0.7, K.svans(2, i / n, 1)); if(i < n) P.px(q[0] + 0.9, q[1] + S.r0 + 1.5, K.svans(1, i / n, 1)); }
  if(S.typ === 'tofs'){ const q = pts[n]; oval(P, q[0], q[1], 2.2 * fl, 2.2 * fl, ton => K.L[ton]); } }
// halsbandet: en ring precis under skallen, bara på hals och bål (innan = bilden före huvudet), med en gul bricka
function halsbandRit(P, innan, hc, hr, R){ let b = null;
  for(let y = Math.floor(hc[1] - hr - 2); y <= hc[1] + hr + 2; y++) for(let x = Math.floor(hc[0] - hr - 2); x <= hc[0] + hr + 2; x++){ if(x < 0 || y < 0 || x >= P.w || y >= P.h) continue; const i = y * P.w + x; if(P.d[i] < 0 || P.d[i] !== innan[i]) continue;
    const dx = x + 0.5 - hc[0], dy = y + 0.5 - hc[1], d = Math.hypot(dx, dy); if(d <= hr - 0.2 || d > hr + 1.05 || dy < hr * 0.15 || dx > hr * 0.85) continue;
    P.px(x, y, R.m != null && (x + y) % 3 === 0 ? R.m : dx > hr * 0.3 ? R[2] : R[1]); if(!b || x * 0.7 + y > b[0] * 0.7 + b[1]) b = [x, y]; }
  if(b){ P.px(b[0], b[1] + 1, GUL[1]); if(P.get(b[0], b[1] + 2) >= 0) P.px(b[0], b[1] + 2, GUL[2]); } }
// s2: tomteluvan från sidan – vit kant över skallen, en röd strut som smalnar och viker sig bakåt, och en vit tofs
// (hunden tittar åt höger, så toppen hänger åt vänster)
const LUVA = [0xf47a5e, 0xd04a3e, 0xa8343a, 0x7c2636], KANT = [0xfffaf0, 0xf4ead8, 0xd8cab0];
// p7: luvorna (tomteluvan och Julkorgens guldtomteluva) – samma form, egen färg
const LUVOR = { tomte: LUVA, guld: [0xfff0a0, 0xf6d050, 0xd8a030, 0xa87828] };
const luvaF = (id) => LUVOR[id] || LUVA;
function luvaRit(P, hc, hr, id){ const LUVA = luvaF(id), y0 = Math.round(hc[1] - hr * 0.78), x0 = Math.round(hc[0] - hr * 0.9), x1 = Math.round(hc[0] + hr * 0.62);
  for(let j = 1; j <= 3; j++){ const a = x0 - j + 1, b = Math.max(a + 1, x1 - j * 2); for(let x = a; x <= b; x++) P.px(x, y0 - j, x === a || j === 3 ? LUVA[0] : x >= b - 1 ? LUVA[2] : LUVA[1]); }
  P.px(x0 - 3, y0 - 3, LUVA[1]); P.px(x0 - 3, y0 - 2, LUVA[2]); P.px(x0 - 4, y0 - 2, LUVA[2]);
  P.rect(x0 - 6, y0 - 2, 2, 2, KANT[0]); P.px(x0 - 5, y0 - 1, KANT[2]);
  for(let x = x0 - 1; x <= x1 + 1; x++){ P.px(x, y0, x < x1 ? KANT[0] : KANT[1]); P.px(x, y0 + 1, x === x0 - 1 ? KANT[1] : KANT[2]); } }
// s2: julhalsduken från sidan – ett tjockt band på hals och bål (innan = bilden före huvudet) i rött med gröna ränder,
// och en snibb som hänger ner framtill med vita fransar
const HDUK = [0xf47a5e, 0xd04a3e, 0xa8343a], HDUKG = [0x8ad060, 0x4c8a36, 0x386c2e];
// p7/p8: halsdukarna – [huvudfärg, randfärg]: julhalsduken röd med gröna ränder, Julkorgens polkagrishalsduk röd och vit,
// och säsongspassets halsdukar i temaveckornas färger
const HDUKAR = { jul: [HDUK, HDUKG], polka: [HDUK, KANT], strand: [ramp(0x2aa8c8), KANT], valp: [ramp(0xf592b8), KANT], regn: [ramp(0xf0c030), ramp(0x3d6cb8)] };
const hdukF = (id) => HDUKAR[id] || HDUKAR.jul;
function halsdukRit(P, innan, hc, hr, id){ const [HDUK, HDUKG] = hdukF(id); let b = null;
  for(let y = Math.floor(hc[1] - hr - 3); y <= hc[1] + hr + 3; y++) for(let x = Math.floor(hc[0] - hr - 3); x <= hc[0] + hr + 3; x++){ if(x < 0 || y < 0 || x >= P.w || y >= P.h) continue; const i = y * P.w + x; if(P.d[i] < 0 || P.d[i] !== innan[i]) continue;
    const dx = x + 0.5 - hc[0], dy = y + 0.5 - hc[1], d = Math.hypot(dx, dy); if(d <= hr - 0.4 || d > hr + 1.9 || dy < hr * 0.05 || dx > hr * 0.95) continue;
    const R = (x + y) % 4 === 0 ? HDUKG : HDUK; P.px(x, y, d < hr + 0.5 ? R[0] : dx > hr * 0.3 ? R[2] : R[1]); if(!b || x * 0.7 + y > b[0] * 0.7 + b[1]) b = [x, y]; }
  if(b){ const sx = b[0] - 1; for(let j = 1; j <= 3; j++){ P.px(sx, b[1] + j, j === 2 ? HDUKG[1] : HDUK[1]); P.px(sx + 1, b[1] + j, j === 2 ? HDUKG[2] : HDUK[2]); } P.px(sx, b[1] + 4, KANT[0]); P.px(sx + 1, b[1] + 4, KANT[1]); } }
function rosettRit(P, x, y, R, q = 1){ const M = ['aa.aa', 'abcba', 'bb.bb'], F = { a: R[0], b: R[1], c: R[2] }; x = Math.round(x - 2.5 * q); y = Math.round(y - 1.5 * q);
  M.forEach((r, j) => { for(let i = 0; i < 5; i++) if(F[r[i]] !== undefined) P.rect(x + i * q, y + j * q, q, q, F[r[i]]); }); if(q > 1){ P.rect(x, y, q, 1, mix(R[0], 0xffffff, 0.5)); P.rect(x + 3 * q, y, q, 1, mix(R[0], 0xffffff, 0.5)); }
  if(R.m != null) for(const [i, j] of [[1, 0], [4, 2]]) P.rect(x + i * q + (q > 2 ? 1 : 0), y + j * q + (q > 2 ? 1 : 0), Math.max(1, q - (q > 2 ? 1 : 0)), Math.max(1, q - (q > 2 ? 1 : 0)), R.m); }   // s9: temarosettens prickar
// s9: klädfärgen som ramp; en temafärg är 'hex/prickfärg' och får prickarna i R.m
function kladR(s){ const [a, b] = String(s).split('/'), R = ramp(hex(a)); if(b) R.m = hex(b); return R; }
// s9: temaplagget som ikon i Garderoben, temarutan och uppdragen (16×16): en stor rosett eller ett halsband med bricka
export function kladIkon(typ, s){ return memo('kik' + typ + s, () => { const P = Pix(16, 16), R = typ === 'luva' || typ === 'halsduk' ? null : kladR(s);
  // p7/p8: luvan och halsduken (s = id: guld, polka, strand …) och tröjan (s = 'hex' eller 'hex/hex') som Garderobens ikoner
  if(typ === 'luva'){ const L = luvaF(s); karta(P, 0, 0, LUVA_IK, { R: L[1], r: L[2], P: L[0], q: L[3] }); return ut(P); }
  if(typ === 'halsduk'){ const [A, B] = hdukF(s); karta(P, 0, 0, HDUK_IK, { R: A[1], r: A[2], e: B[1], f: B[2] }); return ut(P); }
  if(typ === 'troja'){ karta(P, 1, 2, TROJA_IK, { B: R[1], b: R[2], C: R[0], c: R[3], W: R.m != null ? R.m : R[0] }); return ut(P); }
  if(typ === 'rosett') rosettRit(P, 8, 8, R, 3);
  else { for(let y = 0; y < 16; y++) for(let x = 0; x < 16; x++){ const nx = (x + 0.5 - 8) / 7, ny = (y + 0.5 - 7.5) / 5.2, d = nx * nx + ny * ny; if(d > 1 || d < 0.42) continue;
      P.px(x, y, R.m != null && (x + (y >> 1)) % 3 === 0 && ny > -0.6 ? R.m : ny < -0.5 ? R[2] : ny > 0.4 ? R[1] : nx < 0 ? R[0] : R[1]); }
    P.rect(7, 12, 2, 2, GUL[1]); P.px(7, 12, GUL[0]); P.rect(7, 14, 2, 1, GUL[2]); }
  return ut(P); }); }

// svansen som ligger längs marken bakom en liggande hund (korta och raka svansar; S.k > 40 = ringlad, ritas för sig)
function liggSvans(P, B, K, a, r, w, fl){ const S = B.sv, gy = 26; if(S.k > 40) return;
  const l = Math.min(S.l, w * 2), t0 = [a[0] - r * 0.75, gy - 2.2], t1 = [t0[0] + l * 0.55, gy - 1.2], t2 = [t0[0] + l, gy - 1.3];
  kap(P, t0, S.r0, t1, (S.r0 + S.r1) / 2, (ton, tf, of) => K.svans(ton, tf * 0.5, -of)); kap(P, t1, (S.r0 + S.r1) / 2, t2, S.r1, (ton, tf, of) => K.svans(ton, 0.5 + tf * 0.5, -of));
  if(S.typ === 'tofs') oval(P, t2[0], t2[1] - 0.6, 1.9 * fl, 1.9 * fl, ton => K.L[ton]); }
// hela hunden. Ritar i P (med kontur) och ger markskuggan [mitt-x, halv bredd] eller null
function hundRit(P, o, anim, f){
  const B = HR[o.ras], K = hundPals(o.ras, o.v & 1, !!o.vat), fl = o.vat ? 0.7 : 1, troja = o.troja ? kladR(o.troja) : null, rb = (B.rh + B.rc) / 2;
  // p8: en tröja i en temafärg ('hex/hex') får ränder i den andra färgen tvärs över ryggen
  const kroppFn = (ton, tf, of, tl, ol) => troja && tf > 0.13 && tf < 0.9 ? (troja.m != null && tf > 0.3 && tf < 0.75 && Math.floor(tf * 16) % 3 === 0 ? (ton > 1 ? mix(troja.m, 0x4a2a40, 0.18) : troja.m) : troja[tf < 0.22 || tf > 0.81 ? Math.max(0, ton - 1) : ton]) : K.kropp(ton, tf, of, tl, ol);
  let hc, Bpt, skugga, innan, skak = null, simma = false, lerben = null;
  if(anim === 'sova'){
    const r = rb * 0.92 + (f & 1 ? 0.45 : 0), w = Math.max(2.2, B.L * 0.8), ox = B.ox - 2, gy = 26, a = [ox - w, gy - r], b = [ox + w * 0.7, gy - r * 0.95], S = B.sv;
    if(S.k > 40) hundSvans(P, B, K, [a[0] - r * 0.5, gy - r * 1.5], S.a, S.k, fl, 1);
    kap(P, a, r, b, r * 0.95, kroppFn);
    if(!troja) oval(P, a[0] + r * 0.15, gy - r * 0.6, r * 0.74, r * 0.6, (t, nx, ny, px, py) => K.kropp(t, 0.1, -0.15, px, py));
    Bpt = (tf, of) => [a[0] + (b[0] - a[0]) * tf, gy - r - of * r * 0.9];
    hc = [b[0] + B.hr * 0.55, gy - B.hr * 0.8];
    // framtassen under hakan och svansen som ligger runt kroppen
    P.rect(Math.round(hc[0] + B.hr * 0.3), gy - 1, 4, 1, K.ben(1, 9, 9, false, false)); P.px(Math.round(hc[0] + B.hr * 0.3) + 4, gy - 1, K.ben(2, 9, 9, false, false));
    liggSvans(P, B, K, a, r, w, fl);
    innan = P.d.slice(); hundHuvud(P, B, K, hc, { slut: 1 }, 20, fl); skugga = [ox + 1, w + r + 3];
  } else if(anim === 'rulla'){
    // s6: rulla runt – på magen (0 och 3) och på rygg med tassarna i luften och en ljus mage (1 och 2, tassarna sprattlar)
    const rygg = f === 1 || f === 2, r = rb * 0.92, w = Math.max(2.2, B.L * 0.8), ox = B.ox - 2, gy = 26, a = [ox - w, gy - r], b = [ox + w * 0.7, gy - r * 0.95], S = B.sv;
    Bpt = (tf, of) => [a[0] + (b[0] - a[0]) * tf, gy - r - of * r * 0.9];
    const benUpp = (far) => { if(!rygg) return; for(const [tf, bak] of [[0.12, true], [0.9, false]]){ const s0 = Bpt(tf, 0.7), st = [s0[0] - (far ? 1.2 : 0), s0[1]], sv = (f === 1 ? 1 : -1) * (bak ? 1 : -1) * (far ? -0.8 : 0.8);
      const e = [st[0] + sv, st[1] - Math.max(2.5, B.ll * 0.8) - 1], Ll = Math.hypot(e[0] - st[0], e[1] - st[1]) || 1; ben(P, st, e, B.lw, (ton, t, of, tl) => K.ben(ton, tl, Ll, bak, far), far ? 1 : 0); } };
    if(S.k > 40 && !rygg) hundSvans(P, B, K, [a[0] - r * 0.5, gy - r * 1.5], S.a + (f === 3 ? 20 : 0), S.k, fl, 1);
    benUpp(true);
    kap(P, a, r, b, r * 0.95, kroppFn);
    if(rygg && !troja) oval(P, (a[0] + b[0]) / 2, gy - r * 1.4, w * 0.95, r * 0.42, t => K.L[Math.min(3, t)]);
    benUpp(false);
    hc = [b[0] + B.hr * 0.55, gy - B.hr * (rygg ? 0.72 : 0.85)];
    if(rygg || S.k <= 40) liggSvans(P, B, K, a, r, w, fl);
    innan = P.d.slice(); hundHuvud(P, B, K, hc, { tunga: rygg || f === 3 ? 1 : 0, ora: rygg ? 'bak' : undefined }, rygg ? -34 : 8, fl); skugga = [ox + 1, w + r + 3];
  } else {
    const p = hundPose(anim, f), cy0 = -(B.ll + rb), aY = rb * 0.45, len = -(cy0 + aY) + (p.lyft ? 1 : 0);
    let L = B.L, tilt = p.tilt || 0, bn = p.ben;
    if(p.buga) tilt = deg(Math.asin(kl(0.8 * len / (2 * L), 0, 0.72)));
    if(p.sitt){ L *= 0.8; tilt = -deg(Math.asin(kl((len + aY - B.rh) / (2 * L), 0.1, 0.82))); bn = [[82, 0.55], [0, 0], [76, 0.55], [0, 0]];
      if(p.tass != null) bn[1] = p.tass ? [74, 0.62] : [24, 0.86]; }   // s6: närmaste framtassen sträcks fram
    if(p.ata) tilt = 4;
    const th = rad(tilt), co = Math.cos(th), si = Math.sin(th), rot = (x, y) => [x * co - y * si, cy0 + x * si + y * co], hind = rot(-L, 0), chest = rot(L, 0);
    const lo = Math.max(2, B.lw - 1) + (B.gap > 1 ? 1 : 0), lx = [-L - B.rh * 0.3, L + B.rc * 0.25, -L - B.rh * 0.3 + lo, L + B.rc * 0.25 - lo];
    const A = lx.map(x => rot(x, aY)), F = A.map((a, i) => { const [v, s] = bn[i]; return s ? [a[0] + len * s * Math.sin(rad(v)), a[1] + len * s * Math.cos(rad(v))] : null; });
    simma = !!p.simma; skak = p.skak == null ? null : p.skak;
    let dy = simma ? -6 + rb * 0.35 - cy0 + (p.by || 0) : -Math.max(hind[1] + B.rh, chest[1] + B.rc, ...F.filter(Boolean).map(e => e[1])) - (p.hop || 0);
    let ox = B.ox + (p.dx || 0) * 0.5, na = 6, hRel = [B.hx * (p.sitt ? 0.8 : 1), B.hy];
    if(!p.sitt && !p.buga && tilt){ const t2 = rad(tilt * 0.6), c2 = Math.cos(t2), s2 = Math.sin(t2); hRel = [hRel[0] * c2 - hRel[1] * s2, hRel[0] * s2 + hRel[1] * c2]; }
    if(p.buga){ hRel = [B.hx * 1.05, B.hy * 0.8]; na = -2; }
    // hoppet får aldrig lyfta huvudet över dukens kant
    if(!simma){ const topp = 26 + dy + chest[1] + hRel[1] - B.hr - (B.ora === 'sta' ? B.ol * 0.75 : B.ora === 'pom' ? 2.6 : 1.2); if(topp < 1.5) dy += 1.5 - topp; }
    let tr = null;
    if(p.ata){ na = 56; const c = Math.cos(rad(na)), s = Math.sin(rad(na)), x = B.hr * 0.4 + B.nl, y = B.ny + 0.2; tr = [x * c - y * s, x * s + y * c]; ox = kl(25 - (chest[0] + B.hx + 0.5 + tr[0] + B.nr), B.ox - 1.5, B.ox + 4); }
    const W = a => [ox + a[0], 26 + a[1] + dy], Hd = W(hind), Ch = W(chest), up = [si, -co], rAt = tf => B.rh + (B.rc - B.rh) * tf;
    Bpt = (tf, of) => [Hd[0] + (Ch[0] - Hd[0]) * tf + up[0] * of * rAt(tf), Hd[1] + (Ch[1] - Hd[1]) * tf + up[1] * of * rAt(tf)];
    hc = [Ch[0] + hRel[0], Ch[1] + hRel[1]];
    if(p.ata) hc = [Ch[0] + B.hx + 0.5, 22.6 + (p.f ? 0.9 : 0) - tr[1]];
    if(simma) hc[1] = 19.8 - B.hr * 0.85 + (p.by || 0);
    // svansen
    const S = B.sv, platt = p.sitt && S.k <= 40, rotS = platt ? [Hd[0] - B.rh * 0.7, Hd[1] + B.rh * 0.62] : W(rot(-L - B.rh * 0.72, -B.rh * 0.42));
    hundSvans(P, B, K, rotS, platt ? 4 + p.sw * 9 : (p.svA != null && S.k <= 40 ? p.svA : S.a) + p.sw * S.w, platt ? 0 : S.k, fl, platt ? (p.sw > 0 ? 1 : 0.78) : 1);
    // benen
    const benRit = i => { if(simma) return; const a = W(A[i]), e = F[i] ? W(F[i]) : [a[0] + 0.2, 26], far = i >= 2, Ll = Math.hypot(e[0] - a[0], e[1] - a[1]) || 1;
      ben(P, a, e, B.lw, (ton, t, of, tl) => K.ben(ton, tl, Ll, !(i & 1), far), far ? 1 : 0);
      if(Math.abs(e[1] - a[1]) >= Math.abs(e[0] - a[0])) P.px(Math.floor(e[0] - B.lw / 2 + 0.5) + B.lw, Math.floor(e[1] - 0.5), K.ben(far ? 3 : 2, Ll, Ll, !(i & 1), far));
      if(B.pom && fl === 1) oval(P, e[0] + 0.3, e[1] - 1.7, 1.9, 1.6, ton => K.L[ton], far ? 1 : 0); };
    benRit(2); benRit(3);
    kap(P, Hd, B.rh, Ch, B.rc + (p.andas || 0), kroppFn);
    if(B.brost && fl === 1 && !troja) oval(P, Ch[0] + B.rc * 0.5, Ch[1] + B.rc * 0.45, 2.1, 2.5, ton => K.L[Math.min(3, ton)]);
    benRit(0); benRit(1); lerben = F[0] ? W(F[0]) : null;
    kap(P, [Ch[0] + B.rc * 0.1, Ch[1] - B.rc * 0.3], B.hr * 0.66, hc, B.hr * 0.6, (ton, tf, of, tl, ol) => K.hals(ton, tf, of, tl, ol));
    innan = P.d.slice(); hundHuvud(P, B, K, hc, p, na, fl);
    skugga = simma ? null : [ox + (p.sitt ? -1 : 0), Math.max(3, L + rb * 0.9 - (p.hop || 0) * 0.6)];
  }
  if(o.halsband && !o.halsduk) halsbandRit(P, innan, hc, B.hr, kladR(o.halsband));
  if(o.halsduk) halsdukRit(P, innan, hc, B.hr, o.halsduk);
  if(o.luva) luvaRit(P, hc, B.hr, o.luva);
  else if(o.rosett) rosettRit(P, hc[0] - B.hr * 0.5, hc[1] - B.hr * 0.82, kladR(o.rosett));
  // lera på pälsen
  if(o.smutsig){ const flack = (c, stor) => { const X = Math.floor(c[0]), Y = Math.floor(c[1]); for(const [dx, dy, t] of stor ? [[0, 0, 1], [1, 0, 1], [-1, 0, 0], [0, 1, 2], [1, 1, 2], [0, -1, 0], [2, 1, 2]] : [[0, 0, 1], [1, 0, 2], [0, -1, 0]]) if(P.get(X + dx, Y + dy) >= 0) P.px(X + dx, Y + dy, LERA[t]); };
    flack(Bpt(0.12, 0.25), false); flack(Bpt(0.55, -0.4), true); flack(Bpt(0.92, 0.3), false); flack([hc[0] - B.hr * 0.1, hc[1] + B.hr * 0.55], false); if(lerben) flack([lerben[0], lerben[1] - 2.2], false); }
  // pälsen står ut när hunden skakar sig
  const tuss = (x, y, dx, dy, n) => { let c = -1; for(let i = 0; i < 7; i++){ const q = P.get(Math.floor(x), Math.floor(y)); if(q < 0) break; c = q; x += dx; y += dy; } if(c < 0) return; for(let i = 0; i < n; i++) P.px(Math.floor(x + dx * i), Math.floor(y + dy * i), c); };
  if(skak != null){ [0.02, 0.28, 0.54, 0.8].forEach((t, i) => { const q = Bpt(t + (skak & 1) * 0.1, 0.5); tuss(q[0], q[1], 0, -1, 1 + ((i + skak) & 1)); const u = Bpt(t + 0.14 - (skak & 1) * 0.1, -0.5); tuss(u[0], u[1], 0, 1, 1 + ((i + skak + 1) & 1)); });
    for(const [dx, dy] of [[-0.8, -0.6], [-0.2, -1], [0.5, -0.87]]) tuss(hc[0], hc[1], dx, dy, 1 + (skak & 1)); tuss(Bpt(0, 0)[0], Bpt(0, 0)[1], -1, 0.2 * (skak & 1 ? 1 : -1), 2); }
  P.kontur();
  if(o.vat){ for(const [q, n] of [[Bpt(0.25, -1), 2], [Bpt(0.7, -1), 1], [[hc[0] + B.hr * 0.5, hc[1] + B.hr], 1]]){ const x = Math.floor(q[0]); let y = Math.floor(q[1]); while(y < 25 && P.get(x, y) >= 0) y++; if(y > 23 || simma) continue; P.px(x, y + 1, VATTEN[0]); if(n > 1) P.px(x, y + 2, VATTEN[1]); } }
  if(skak != null){ const c = Bpt(0.5, 0), sx = (B.L + rb) / rb; for(let i = 0; i < 9; i++){ const a = rad(i * 40 + 10 + skak * 17), d = rb + 2.2 + ((i * 3 + skak * 2) % 5) * 1.1, x = c[0] + Math.cos(a) * d * sx * 0.82, y = c[1] - 1 - Math.abs(Math.sin(a)) * d * 1.1;
      if(P.get(Math.floor(x), Math.floor(y)) < 0){ P.px(x, y, VATTEN[0]); if(i & 1 && P.get(Math.floor(x), Math.floor(y) + 1) < 0) P.px(x, y + 1, VATTEN[1]); } } }
  if(simma){ for(let i = 20 * P.w; i < P.d.length; i++) P.d[i] = -1; let x0 = 99, x1 = -1; for(let x = 0; x < P.w; x++) if(P.get(x, 19) >= 0){ x0 = Math.min(x0, x); x1 = Math.max(x1, x); }
    if(x1 >= 0){ const fa = f & 1; P.px(x0 - 2 - fa, 19, 0xffffff); P.px(x0 - 3 - fa, 19, VATTEN[0]); P.px(x1 + 2 + fa, 19, 0xffffff); P.px(x1 + 3 + fa, 19, VATTEN[0]); } }
  HALS = hc ? [hc[0] - B.hr * 0.15, hc[1] + B.hr * 0.85] : null;
  return skugga; }
// s10: var halsen sitter (bildpunkter i hundbilden), för kopplet på promenaden
let HALS = null;
export function hundHals(ras, anim, fi){ ras = HR[ras] ? ras : 'golden'; anim = HUNDFI[anim] ? anim : 'idle'; const n = HUNDFI[anim], f = (((fi | 0) % n) + n) % n;
  return memo('hhals' + ras + anim + f, () => { hundRit(Pix(32, 26), { ras }, anim, f); return HALS || [22, 12]; }); }

const HUNDFI = { idle: 4, walk: 4, glad: 4, sitt: 2, ata: 2, sova: 2, skaka: 4, leka: 4, springa: 4, simma: 2, tass: 2, rulla: 4 };   // tass och rulla: s6
export const HUNDANIM = HUNDFI;
export function hund(o){ o = o || {}; const ras = HR[o.ras] ? o.ras : 'golden', anim = HUNDFI[o.anim] ? o.anim : 'idle', n = HUNDFI[anim], fi = (((o.fi | 0) % n) + n) % n;
  return memo('hu' + [ras, o.v & 1, anim, fi, o.halsband || 0, o.rosett || 0, o.troja || 0, o.luva || 0, o.halsduk || 0, o.smutsig ? 1 : 0, o.vat ? 1 : 0, o.luft ? 1 : 0].join('|'), () => { const P = Pix(32, 26), sk = hundRit(P, Object.assign({}, o, { ras }), anim, fi), c = P.canvas(); if(!sk || o.luft) return c;   // luft: utan markskugga (hunden är i luften, skuggan ritas för sig)
    const S = Pix(32, 26); S.skugga(Math.round(sk[0]), 25, Math.round(sk[1]), 1, 0.26); const u = S.canvas(); u.getContext('2d').drawImage(c, 0, 0); return u; }); }
export function hundSkugga(b){ b = Math.max(3, b | 0); return memo('hsk' + b, () => { const P = Pix(b, 3); P.skugga((b - 1) / 2, 1, (b - 1) / 2, 1, 0.26); return P.canvas(); }); }

// huvudet rakt framifrån (porträtt, ikoner och appikonen). (cx, cy) = skallens mitt, s = skalan (1 i porträttet)
// a13: varje ras har sin egen huvudform framifrån: rx/ry = skallens halva bredd och höjd, mw/mh/my = mulens bredd, höjd
// och läge (andel av rx och ry), oga = ögonens storlek. Taxen och pudeln har lång smal nos, mopsen ett brett runt huvud
// med kort nos, rynkor och stora ögon, vallhunden ett spetsigt rävansikte och huskyn ett brett huvud.
const FRAM = {
  tax:        { rx: 5.7, ry: 5.9, mw: 0.42, mh: 0.5, my: 0.58 },
  mops:       { rx: 7.0, ry: 5.7, mw: 0.6, mh: 0.32, my: 0.42, oga: 1.2, rynkor: 1 },
  golden:     { rx: 6.6, ry: 5.8 },
  beagle:     { rx: 6.1, ry: 5.8, mw: 0.48, mh: 0.46, my: 0.52 },
  vallhund:   { rx: 6.2, ry: 5.3, mw: 0.38, mh: 0.44, my: 0.52 },
  pudel:      { rx: 5.5, ry: 5.6, mw: 0.36, mh: 0.52, my: 0.6 },
  dalmatiner: { rx: 6.0, ry: 6.0, mw: 0.46, mh: 0.46, my: 0.5 },
  husky:      { rx: 6.7, ry: 5.6, mw: 0.48, mh: 0.42, my: 0.48 },
  // s8: orh = öronens höjd, orx = hur långt ut de sitter, orl = hur mycket de lutar utåt (stående öron)
  corgi:      { rx: 6.0, ry: 5.3, mw: 0.4, mh: 0.42, my: 0.54, orh: 1.2, orx: 0.62, orl: 0.2 },
  chihuahua:  { rx: 6.3, ry: 5.9, mw: 0.34, mh: 0.32, my: 0.5, oga: 1.15, orh: 1.1, orx: 0.72, orl: 0.5 },
  schafer:    { rx: 5.8, ry: 5.8, mw: 0.42, mh: 0.5, my: 0.56, orh: 1.15 },
  bernhardiner: { rx: 7.3, ry: 6.0, mw: 0.64, mh: 0.44, my: 0.5 },
};
function huvudFram(P, cx, cy, rasId, v, s, o = {}){ const ras = HR[rasId] ? rasId : 'golden', B = HR[ras], K = hundPals(ras, v & 1, false), FR = FRAM[ras] || {}, rx = (FR.rx || 6.4) * s, ry = (FR.ry || 5.6) * s, my0 = FR.my ?? 0.46, q = Math.max(1, Math.round(s)), fx = Math.floor(cx), fy = Math.floor(cy);
  // bröstet (i tröjan om hunden har en: bysten i Garderoben)
  const TR = o.troja ? kladR(o.troja) : null, ry2 = cy + ry + 3.2 * s - 4.6 * s;
  oval(P, cx, cy + ry + 3.2 * s, rx * 0.72, 4.6 * s, (t, nx, ny, px, py) => TR ? (py < ry2 + 2.6 * s && py > ry2 + 1.2 * s ? TR[0] : TR.m != null && py > ry2 + 3.4 * s && Math.floor((py - ry2) / (1.2 * s)) % 2 === 1 ? TR.m : TR[Math.min(3, t + 1)]) : K.hals(Math.min(3, t + 1), 0.5, -0.5, px, py));
  if(B.ora === 'hang') for(const d of [-1, 1]) kap(P, [cx + d * rx * 0.78, cy - ry * 0.5], 2.0 * s, [cx + d * rx * 1.02, cy - ry * 0.5 + B.ol * 1.35 * s], 2.2 * s, t => K.ora(Math.min(3, t + (d > 0 ? 1 : 0)), 0.5));
  if(B.ora === 'sta') for(const d of [-1, 1]){ const h = Math.round(6 * s * (FR.orh || 1)), bx0 = cx + d * rx * (FR.orx || 0.58), by = cy - ry * 0.55; for(let j = 0; j < h + Math.round(2 * s); j++){ const hw = (j + 1) * 0.46, mx = bx0 + d * (h - j) * (FR.orl ?? 0.1), y = Math.floor(by - h + j);
      for(let x = Math.round(mx - hw); x < Math.round(mx + hw); x++) P.px(x, y, j > h * 0.3 && Math.abs(x + 0.5 - mx) < hw - 1.1 * s ? (K.oraIn || mix(K.R[2], ROSA, 0.4)) : K.ora(d < 0 ? 0 : 1, 0)); } }
  oval(P, cx, cy, rx, ry, (t, nx, ny, px, py) => K.fram(t, nx, ny, px - fx, py - fy));
  if(B.ora === 'vik') for(const d of [-1, 1]) oval(P, cx + d * rx * 0.8, cy - ry * 0.62, 2.0 * s, 2.4 * s, t => K.ora(Math.min(3, t + (d > 0 ? 1 : 0)), 0));
  if(B.ora === 'pom'){ oval(P, cx, cy - ry * 0.85, 4.4 * s, 3.4 * s, t => K.L[t]); for(const d of [-1, 1]) oval(P, cx + d * rx * 1.0, cy + ry * 0.3, 2.8 * s, 3.9 * s, t => K.L[Math.min(3, t + 1)]); }
  // mulen, nosen och munnen
  oval(P, cx, cy + ry * my0, rx * (FR.mw ?? 0.5), ry * (FR.mh ?? 0.42), t => K.mule[Math.max(0, t - 1)]);
  if(FR.rynkor){ const rc = mix(K.R[2], OGA, 0.35); for(const d of [-1, 1]) P.rect(Math.round(cx + d * rx * 0.16 - (d < 0 ? 2 * s : 0)), Math.round(cy - ry * 0.6), Math.round(2 * s), Math.max(1, Math.round(s * 0.6)), rc); P.rect(Math.round(cx - 0.5 * s), Math.round(cy - ry * 0.45), Math.max(1, Math.round(s)), Math.max(1, Math.round(s * 0.6)), rc); }
  const nw = Math.round(3 * s), nh = Math.round(2 * s), nx0 = Math.round(cx - nw / 2), ny0 = Math.round(cy + ry * (my0 - 0.32)), mun = mix(K.mule[3], OGA, 0.5);
  P.rect(nx0, ny0, nw, nh, OGA); P.rect(nx0 + (nw > 3 ? 1 : 0), ny0, Math.max(1, q - 1), 1, 0x6a5862); if(nw > 4){ const m = P.get(nx0 - 1, ny0 + nh); P.px(nx0, ny0 + nh - 1, m); P.px(nx0 + nw - 1, ny0 + nh - 1, m); }
  const mx = Math.round(cx - q / 2), my = ny0 + nh; P.rect(mx, my, q, q, mun); P.rect(mx - q, my + q, q, q, mun); P.rect(mx + q, my + q, q, q, mun);
  if(o.tunga){ P.rect(mx, my + q, q, q + (q > 1 ? q - 1 : 1), TUNGA[0]); P.rect(mx, my + q + q, q, Math.max(1, q - 1), TUNGA[1]); }
  // ögonen
  const ew = Math.max(2, Math.round(2 * s * (FR.oga || 1))), eh = Math.max(2, Math.round(2.8 * s * (FR.oga || 1))), ey = Math.round(cy - ry * 0.2 - eh / 2), g = Math.max(1, Math.round(s * 0.9));
  for(const d of [-1, 1]){ const ex = Math.round(cx + d * rx * 0.46 - ew / 2); P.rect(ex, ey, ew, eh, OGA); if(K.oga) P.rect(ex, ey + eh - g, ew, g, K.oga); P.rect(ex, ey, g, g, 0xffffff); if(s >= 2) P.px(ex + ew - 1, ey + eh - 2, K.oga ? 0xffffff : 0x6a5862);
    if(K.mork) P.rect(ex, ey + eh, ew, 1, K.R[0]); if(K.bryn) P.rect(ex + (d < 0 ? ew - g : 0), ey - g - (q > 1 ? 1 : 0), g, g, K.bryn);
    if(!K.mork){ const bx0 = Math.round(cx + d * rx * 0.74 - q / 2), by = Math.round(cy + ry * 0.3), c = P.get(bx0, by); if(c >= 0) P.rect(bx0, by, q, q, mix(c, ROSA, 0.45)); } }
  if(o.halsband && !o.halsduk){ const R = kladR(o.halsband), y0 = Math.round(cy + ry * 0.98); for(let x = Math.round(cx - rx * 0.62); x <= cx + rx * 0.62; x++) for(let j = 0; j < q; j++) if(P.get(x, y0 + j) >= 0) P.px(x, y0 + j, R.m != null && Math.floor(x / q) % 3 === 0 && (q < 2 || j < q - 1) ? R.m : j ? R[2] : R[1]); P.rect(Math.round(cx - q / 2), y0 + q, q, q, GUL[1]); }
  // s2: julhalsduken – ett tjockt randigt band under hakan och en snibb som hänger ner till höger
  if(o.halsduk){ const [HDUK, HDUKG] = hdukF(o.halsduk), y0 = Math.round(cy + ry * 0.9), t = 2 * q, x0 = Math.round(cx - rx * 0.7), x1 = Math.round(cx + rx * 0.7);
    for(let x = x0; x <= x1; x++) for(let j = 0; j < t; j++){ const R = Math.floor((x - x0) / (2 * q)) % 3 === 1 ? HDUKG : HDUK; P.px(x, y0 + j, j < q * 0.6 ? R[0] : x > x1 - q ? R[2] : R[1]); }
    const sx = Math.round(cx + rx * 0.28); for(let j = 0; j < 3 * q; j++) for(let i = 0; i < 2 * q; i++){ const R = Math.floor(j / q) === 1 ? HDUKG : HDUK; P.px(sx + i, y0 + t + j, i >= q ? R[2] : R[1]); }
    for(let i = 0; i < 2 * q; i += Math.max(1, q)) P.rect(sx + i, y0 + t + 3 * q, Math.max(1, q - (q > 1 ? 1 : 0)), q, KANT[i ? 1 : 0]); }
  // s2: tomteluvan – vit kant över pannan, röd strut som lutar åt höger och en vit tofs
  if(o.luva){ const LUVA = luvaF(o.luva), y0 = Math.round(cy - ry * 0.86), h = Math.round(4 * s), x0 = Math.round(cx - rx * 0.86), x1 = Math.round(cx + rx * 0.86);
    for(let j = 1; j <= h; j++){ const a = Math.round(x0 + (j * rx * 0.8) / h), b = Math.round(x1 - (j * rx * 1.2) / h + j * 0.8 * s); for(let x = a; x <= Math.max(a, b); x++) P.px(x, y0 - j, x <= a + (q > 1 ? 1 : 0) ? LUVA[0] : x >= b - (q > 1 ? 1 : 0) ? LUVA[2] : LUVA[1]); }
    const tx = Math.round(x1 - rx * 0.4 + h * 0.8 * s), ty = y0 - h; P.rect(tx - q, ty, 2 * q, q, LUVA[1]); P.rect(tx + q, ty + q - (q > 1 ? 0 : 0), q, q, LUVA[2]);
    P.rect(tx + q, ty + 2 * q, 2 * q, 2 * q, KANT[0]); P.rect(tx + 2 * q, ty + 3 * q, q, q, KANT[2]);
    for(let j = 0; j < Math.max(2, 2 * q); j++) for(let x = x0 - q; x <= x1 + q; x++) P.px(x, y0 + j, j < q ? KANT[0] : x > x1 ? KANT[2] : KANT[1]); }
  else if(o.rosett) rosettRit(P, cx - rx * 0.7, cy - ry * 0.84, kladR(o.rosett), q); }
// u7: bysten i Garderoben – samma huvud som porträttet men ritat med 2,5 gånger så många bildpunkter (s = 2,5), så att hunden
// blir större utan att pixelstorleken ändras (1 bildpunkt = 2×2 överallt). Visar rosett, halsband och tröja.
export function hundByst(o){ o = o || {}; return memo('hby' + [o.ras, o.v & 1, o.rosett || 0, o.halsband || 0, o.troja || 0, o.luva || 0, o.halsduk || 0, o.tunga ? 1 : 0].join('|'), () => { const P = Pix(50, 60); huvudFram(P, 25, 25, o.ras, o.v | 0, 2.5, o); return ut(P); }); }
export function hundPortratt(o){ o = o || {}; return memo('hpo' + [o.ras, o.v & 1, o.rosett || 0, o.halsband || 0, o.luva || 0, o.halsduk || 0, o.okand ? 1 : 0].join('|'), () => { const P = Pix(24, 24), H = Pix(24, 24), K = PAPPER;
  P.ellips(11.5, 11.5, 11, 11, K[4]); P.ellips(11.5, 11.5, 10, 10, o.okand ? K[2] : K[1]); P.ellips(11, 11, 9, 9, o.okand ? K[2] : K[0]); for(let x = 5; x < 19; x++) P.px(x, 21, K[2]);
  huvudFram(H, 12, 11.5, o.ras, o.v | 0, 1, o.okand ? {} : o); H.kontur();
  for(let y = 0; y < 24; y++) for(let x = 0; x < 24; x++){ const c = H.get(x, y); if(c < 0 || (x - 11.5) ** 2 + (y - 11.5) ** 2 > 10.6 ** 2) continue; P.px(x, y, o.okand ? K[3] : c); }
  if(o.okand){ P.rect(11, 8, 3, 1, K[1]); P.px(14, 9, K[1]); P.px(13, 10, K[1]); P.px(12, 11, K[1]); P.px(12, 13, K[1]); }
  return P.canvas(); }); }

// =====================================================================================================================
// DAGISET (det ombyggda röda stallet, sett snett ovanifrån)
// =====================================================================================================================
const GOLV = [0xd0a070, 0xbc8a5c, 0xa8714e, 0x8c5a3c], KRAM = [0xfff4dc, 0xf2e0b8, 0xe0c890, 0xc8a468];
const duk = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const lager = (w, h, ...L) => { const c = duk(w, h), g = c.getContext('2d'); for(const l of L) if(l) g.drawImage(l.canvas ? l.canvas() : l, 0, 0); return c; };
// en golvpunkt: breda plankor med fogar, skarvar i förband och en kvist ibland (samma mönster över hela dagiset)
function golvPx(x, y, GV = GOLV){ const r = y >> 3, m = y & 7, xs = (x + (r & 1) * 16) & 31, t = hash(x >> 5, r, 3);
  if(m === 7) return GV[3]; if(xs === 31) return GV[2]; if(m === 0) return GV[0];
  const kx = 6 + ((hash(r, (x + (r & 1) * 16) >> 5, 5) * 18) | 0); if(t < 0.3 && m >= 3 && m <= 4 && (xs === kx || xs === kx + 1)) return m === 3 && xs === kx ? GV[3] : GV[2];
  return hash((x + (r & 1) * 16) >> 5, r, 9) < 0.35 ? mix(GV[1], GV[0], 0.4) : GV[1]; }
// s11: golven man kan köpa (Inredning i Bygg): ljus björk, mörk valnöt, schackrutigt kakel och klinker. Samma mönster
// över hela dagiset (lobbyn och golvet mellan rummen), med fogar i den mörka tonen.
const RUTOR = [0xfff4dc, 0xf2e0b8, 0x8c6a5a, 0x6a4a40], KLINKER = [0xe8a070, 0xd08858, 0xb06c44, 0x8c5034];
const GOLVTYP = {
  ljus: (x, y) => golvPx(x, y, [0xf4dcac, 0xe4c690, 0xcaa874, 0xa8865a]),
  mork: (x, y) => golvPx(x, y, [0xb47a52, 0x96603e, 0x7a4a30, 0x5a3424]),
  rutor: (x, y) => { const a = x & 7, b = y & 7; if(a === 7 || b === 7) return ((x >> 3) + (y >> 3)) & 1 ? RUTOR[3] : 0xd8c4a4; const m = ((x >> 3) + (y >> 3)) & 1; return m ? (a === 0 || b === 0 ? 0xa8846e : RUTOR[2]) : (a === 0 || b === 0 ? 0xffffff : RUTOR[0]); },
  klinker: (x, y) => { const r = y >> 3, a = (x + (r & 1) * 4) & 7, b = y & 7; if(a === 7 || b === 7) return 0xc8b49c; if(b === 0 || a === 0) return KLINKER[0]; return hash((x + (r & 1) * 4) >> 3, r, 4) < 0.4 ? KLINKER[2] : KLINKER[1]; },
};
const golvFn = (typ) => GOLVTYP[typ] || golvPx;
const golvYta = (P, x0, y0, w, h, X = 0, Y = 0, typ) => { const f = golvFn(typ); for(let y = 0; y < h; y++) for(let x = 0; x < w; x++) P.px(x0 + x, y0 + y, f(X + x0 + x, Y + y0 + y)); };
export function golv(x, y, typ){ const kx = (x | 0) & 1, ky = (y | 0) & 1, t = GOLVTYP[typ] ? typ : ''; return memo('golv' + kx + ky + t, () => { const P = Pix(16, 16); golvYta(P, 0, 0, 16, 16, kx * 16, ky * 16, t); return P.canvas(); }); }
function tassRit(P, x, y, c, c2){ karta(P, x, y, ['..a.a..', 'a.a.a.a', 'a.....a', '..aaa..', '.aaaab.', '.aaabb.', '..b.b..'], { a: c, b: c2 === undefined ? c : c2 }); }
function fonsterSprojs(P, x, y, w, h){ bx(P, x, y, w, h, VR); P.rect(x + 1, y + 1, w - 2, h - 2, 0xc4ecf8); P.rect(x + 1, y + 1 + ((h - 2) >> 1), w - 2, h - 2 - ((h - 2) >> 1), 0xa8e0f0); P.rect(x + (w >> 1), y + 1, 1, h - 2, VITT[0]); P.rect(x + 1, y + (h >> 1), w - 2, 1, VITT[0]);
  P.px(x + 2, y + 2, 0xffffff); P.px(x + 3, y + 2, 0xffffff); P.px(x + 2, y + 3, 0xffffff); P.rect(x - 1, y + h, w + 2, 1, VITT[0]); P.rect(x - 1, y + h + 1, w + 2, 1, VITT[2]); }
export function vagg(b){ b = Math.max(48, b | 0); return memo('vagg' + b, () => { const P = Pix(b, 28), R = STALLR, cx = b >> 1;
  bradvagg(P, 0, 5, b, 23, R, 5);
  P.rect(0, 0, b, 3, TEGEL[1]); P.rect(0, 0, b, 1, TEGEL[0]); for(let x = 3; x < b; x += 6) P.rect(x, 1, 1, 2, TEGEL[2]); P.rect(0, 3, b, 1, VITT[0]); P.rect(0, 4, b, 1, VITT[2]);
  bx(P, 0, 5, 3, 23, VR); bx(P, b - 3, 5, 3, 23, VR);
  for(const x of [Math.round(b * 0.2) - 7, Math.round(b * 0.8) - 7]){ fonsterSprojs(P, x, 9, 14, 12); blomladaRit(P, x, 20, 14); }
  // den runda skylten med en tass
  P.ellips(cx, 15, 10, 10, TRA[4]); P.ellips(cx, 15, 9, 9, TRA[1]); P.ellips(cx, 15, 8, 8, PAPPER[1]); P.ellips(cx - 1, 14, 6, 6, PAPPER[0]); tassRit(P, cx - 3, 12, TRA[3], TRA[4]);
  P.px(cx, 4, STAL[1]); P.px(cx, 5, STAL[3]);
  P.rect(0, 26, b, 1, R[3]); P.rect(0, 27, b, 1, 0x5a3028); return P.canvas(); }); }
// ett vitt spjälstaket: spjälor 2 bp breda med 1 bp lucka och en slå
function spjalRad(P, x0, x1, y, h, V = [0xffffff, VITT[0], VITT[2]]){ for(let x = x0; x + 2 <= x1; x += 3){ P.rect(x, y, 2, h, V[1]); P.px(x, y, V[0]); P.rect(x + 1, y + 1, 1, h - 1, V[2]); } P.rect(x0, y + 2, x1 - x0, 1, V[1]); P.rect(x0, y + 3, x1 - x0, 1, V[2]); }
export function spjalor(b){ b = Math.max(6, b | 0); return memo('spj' + b, () => { const P = Pix(b, 6); spjalRad(P, 0, b, 0, 6); P.kontur(); return P.canvas(); }); }
// dörrbladet i rött med vit ram, fönster upptill och kryss nertill
// a13: rasporträttet i Hundbokens flik Raser, 32×32: samma huvud som porträttet men ritat med 1,35 gånger så många
// bildpunkter (inte förstorat), på en större pergamentbricka med en grön kant. okand = rasens egen siluett med «?».
export function rasPortratt(o){ o = o || {}; return memo('rpo' + [o.ras, o.v & 1, o.okand ? 1 : 0].join('|'), () => { const P = Pix(32, 32), H = Pix(32, 32), K = PAPPER, c = 15.5;
  P.ellips(c, c, 15, 15, o.okand ? K[4] : GRAS[3]); P.ellips(c, c, 14, 14, o.okand ? K[2] : GRAS[1]); P.ellips(c, c, 13, 13, o.okand ? K[2] : K[1]); P.ellips(c - 0.5, c - 0.5, 12, 12, o.okand ? K[2] : K[0]);
  for(let x = 6; x < 26; x++) P.px(x, 28, o.okand ? K[3] : K[2]);
  huvudFram(H, 16, 14.5, o.ras, o.v | 0, 1.35, {}); H.kontur();
  for(let y = 0; y < 32; y++) for(let x = 0; x < 32; x++){ const q = H.get(x, y); if(q < 0 || (x - c) ** 2 + (y - c) ** 2 > 13.6 ** 2) continue; P.px(x, y, o.okand ? K[3] : q); }
  if(o.okand) karta(P, 14, 9, ['.NNN.', 'N...N', '...N.', '..N..', '.....', '..N..'], { N: K[1] });
  return P.canvas(); }); }
function stalldorr(P, x, y, w, h){ const R = STALLR; for(let j = 0; j < h; j++) for(let i = 0; i < w; i++) P.px(x + i, y + j, i % 4 === 3 ? R[2] : R[1]); P.ram(x, y, w, h, VITT[0]); P.rect(x + w - 1, y + 1, 1, h - 1, VITT[2]); P.rect(x + 1, y + h - 1, w - 1, 1, VITT[2]);
  const m = y + (h >> 1) - 1; P.rect(x + 1, m, w - 2, 1, VITT[0]); P.rect(x + 2, y + 3, w - 4, m - y - 5, 0xa8e0f0); P.rect(x + 2, y + 3, w - 4, 2, 0xc4ecf8); P.px(x + 3, y + 4, 0xffffff); P.ram(x + 2, y + 3, w - 4, m - y - 5, VITT[0]);
  P.linje(x + 2, m + 2, x + w - 3, y + h - 3, VITT[0]); P.linje(x + w - 3, m + 2, x + 2, y + h - 3, VITT[0]); }
// vinter (s2): snö på marken och på kullarna utanför, snöigt glas i den stängda dörren och en julkrans på den
const SNO = [0xfffaf0, 0xf0e8e0, 0xd8d4d8, 0xc0bcc8], GRAN = [0x86c04a, 0x4c8a36, 0x386c2e, 0x285a2c];
// a10: 'glipa' och 'halv' är de två bilderna när dörren slås upp på morgonen (bladen 8 och 5 bildpunkter breda)
const DORRBLAD = { glipa: 8, halv: 5 };
function dorrbladSmal(P, x, w, R){ for(let j = 0; j < 32; j++) for(let i = 0; i < w; i++) P.px(x + i, j, i % 3 === 2 ? R[2] : R[1]);
  P.ram(x, 0, w, 32, VITT[0]); P.rect(x + w - 1, 1, 1, 31, VITT[2]); P.rect(x + 1, 31, w - 1, 1, VITT[2]); P.rect(x + 1, 15, w - 2, 1, VITT[0]);
  if(w >= 5){ P.rect(x + 2, 3, w - 4, 9, 0xa8e0f0); P.rect(x + 2, 3, w - 4, 2, 0xc4ecf8); P.px(x + 2, 4, 0xffffff); }
  P.linje(x + 1, 17, x + w - 2, 30, VITT[0]); }
export function dorr(lage, vinter){ lage = lage === 'oppen' || lage === 'kvall' || DORRBLAD[lage] ? lage : 'stangd'; const regn = vinter === 'regn'; vinter = !!vinter && !regn; return memo('dorr' + lage + vinter + regn, () => { const P = Pix(22, 32), kv = lage === 'kvall';   // s9: vinter = 'regn' ger grå regnhimmel
  if(lage === 'stangd'){ stalldorr(P, 0, 0, 11, 32); stalldorr(P, 11, 0, 11, 32); P.px(9, 17, GUL[1]); P.px(12, 17, GUL[1]); P.px(9, 18, GUL[3]); P.px(12, 18, GUL[3]);
    if(vinter){ for(const x of [3, 14]){ P.rect(x, 4, 5, 3, 0xe4eef4); P.rect(x, 7, 5, 4, 0xd4e2ec); P.rect(x, 9, 5, 2, SNO[0]); P.px(x + 1, 8, SNO[0]); P.px(x, 5, 0xffffff); P.px(x + 3, 6, 0xffffff); P.px(x + 1, 7, 0xffffff); P.px(x + 4, 4, 0xffffff); }
      for(let y = 18; y < 29; y++) for(let x = 5; x < 17; x++){ const d = Math.hypot(x + 0.5 - 11, y + 0.5 - 23); if(d > 2.4 && d < 5.4) P.px(x, y, GRAN[(x - 11) + (y - 23) * 1.2 < -3 ? 0 : (x - 11) + (y - 23) > 3 ? 2 : 1]); }
      for(const [x, y] of [[7, 21], [14, 20], [8, 26], [15, 25], [11, 18]]) P.px(x, y, ROD[1]); karta(P, 9, 27, ['RR.RR', '.Rrr.', 'R...r'], {}); }
    return P.canvas(); }
  const H = kv ? [0xffd890, 0xffc078, 0xf6a070, 0xe88878] : vinter ? [0xc8d8ec, 0xd4e0f0, 0xe0e8f4, 0xecf0f8] : regn ? [0x8c98ac, 0x9aa6b8, 0xa8b4c4, 0xb8c2d0] : [0xa8e0f4, 0xbce8f6, 0xd0f0f8, 0xe4f8f8];
  const Gr = vinter ? (kv ? [0xfff0e0, 0xf4dcc8, 0xd8bca8] : [SNO[0], SNO[1], SNO[2]]) : kv ? [0xb8c060, 0x90a04c, 0x6c8040] : [GRAS[0], GRAS[1], GRAS[2]];
  for(let y = 0; y < 20; y++) P.rect(0, y, 22, 1, H[Math.min(3, y / 5 | 0)]);
  if(kv){ P.ellips(11, 19, 5, 5, GUL[0]); P.ellips(11, 19, 4, 4, 0xfff8c8); for(const [x, y] of [[3, 16], [19, 16], [5, 11], [17, 11], [11, 9]]) P.px(x, y, GUL[0]); }
  else { P.ellips(6, 5, 3, 1, 0xffffff); P.rect(4, 6, 6, 1, 0xffffff); P.ellips(16, 9, 2, 1, 0xffffff); for(let x = 0; x < 22; x++){ const h = Math.round(2 + 1.5 * Math.sin(x / 3.2)); P.rect(x, 20 - h, 1, h, vinter ? 0xe8eef6 : 0x9cd0a0); if(vinter) P.px(x, 20 - h, 0xffffff); } }
  if(vinter) for(const x of [3, 17]){ for(let j = 0; j < 6; j++) P.rect(x - (j >> 1), 13 + j, 1 + 2 * (j >> 1), 1, j & 1 ? GRAN[2] : SNO[1]); P.px(x, 19, TRA[3]); }   // två snöiga granar borta vid kullen
  P.rect(0, 20, 22, 12, Gr[1]); P.rect(0, 20, 22, 1, Gr[0]); for(let i = 0; i < 9; i++){ const x = (hash(i, 1, 77) * 20) | 0, y = 22 + ((hash(i, 2, 77) * 9) | 0); P.px(x, y, i & 1 ? Gr[0] : Gr[2]); P.px(x + 1, y, i & 1 ? Gr[0] : Gr[2]); }
  for(let y = 21; y < 32; y++){ const w = 3 + ((y - 21) >> 1); P.rect(11 - w, y, w * 2, 1, vinter ? (kv ? 0xe8d0b8 : 0xe0d8d0) : kv ? 0xe8c890 : SAND[0]); P.px(11 - w, y, vinter ? SNO[2] : kv ? 0xc8a468 : SAND[1]); P.px(10 + w, y, vinter ? SNO[2] : kv ? 0xc8a468 : SAND[2]); }
  if(!vinter){ P.px(4, 23, ROSA); P.px(18, 25, 0xfff8ec); P.px(3, 27, GUL[1]); }
  // a10: på väg upp syns bladen snett, smalare för varje bild
  if(DORRBLAD[lage]){ const w = DORRBLAD[lage]; dorrbladSmal(P, 0, w, STALLR); dorrbladSmal(P, 22 - w, w, [STALLR[0], STALLR[2], STALLR[3]]); P.px(w - 2, 17, GUL[1]); P.px(23 - w, 17, GUL[1]); return P.canvas(); }
  // dörrbladen uppslagna utåt, sedda från kanten
  for(const x of [0, 19]){ P.rect(x, 0, 3, 32, STALLR[x ? 1 : 2]); P.rect(x ? 21 : 0, 0, 1, 32, VITT[x ? 2 : 0]); P.rect(x ? 19 : 2, 0, 1, 32, STALLR[3]); P.rect(x, 0, 3, 1, VITT[0]); P.rect(x, 15, 3, 1, VITT[0]); P.rect(x, 31, 3, 1, VITT[2]); }
  return P.canvas(); }); }
function ringklocka(P, x, y){ karta(P, x, y, ['..G..', '.YGG.', 'YGGGg', 'YGGGg', 'ttttt'], {}); P.px(x + 2, y - 1, GUL[3]); }
function kexburk(P, x, y){ P.rect(x, y + 2, 8, 9, 0xd8eef0); P.rect(x, y + 2, 1, 9, 0xf4fcfc); P.rect(x + 7, y + 2, 1, 9, 0xa8ccd4); P.rect(x + 1, y + 10, 6, 1, 0xa8ccd4);
  for(const [dx, dy] of [[1, 5], [4, 4], [2, 8], [5, 7], [3, 6]]){ P.rect(x + dx, y + dy, 2, 2, 0xe0a860); P.px(x + dx, y + dy, 0xf4c888); P.px(x + dx + 1, y + dy + 1, 0xb87c3c); }
  P.rect(x - 1, y, 10, 2, ROD[1]); P.rect(x - 1, y, 10, 1, ROD[0]); P.rect(x + 3, y - 1, 2, 1, ROD[2]); P.px(x + 1, y + 3, 0xffffff); }
// s11: tapeterna (väggen ovanför bröstpanelen, y 2–25): gräddvita brädor (standard), rosa prickar, blå ränder,
// mintgröna tassar och gyllene stjärnor. Platta ytor med ett litet upprepat mönster.
const TAPET = {
  rosa: (x, y) => { const p = ((x % 8 === 3 && y % 8 === 5) || (x % 8 === 7 && y % 8 === 1)); return p ? 0xfff8ec : (x % 8 === 4 && y % 8 === 6) || (x % 8 === 0 && y % 8 === 2) ? 0xe8a8bc : 0xf8ccd8; },
  bla: (x) => (x % 8 < 4 ? (x % 8 === 0 ? 0xd8ecfc : 0xc4e0f6) : (x % 8 === 7 ? 0x98c0e4 : 0xacd0ee)),
  gron: (x, y) => { const a = x % 12, b = (y + ((x / 12) | 0) % 2 * 5) % 10, P2 = ['.a.a.', 'a...a', '.aaa.', '.aaa.']; return b < 4 && a < 5 && P2[b][a] === 'a' ? 0xa0d0a8 : 0xd4f0d4; },
  guld: (x, y) => { const r = (y / 8) | 0, a = (x + (r & 1) * 5) % 10, b = y % 8; return (a === 2 && b >= 2 && b <= 4) || (b === 3 && a >= 1 && a <= 3) ? (a === 2 && b === 3 ? 0xfff8ec : 0xe8b030) : 0xfff0b8; },
};
// mattorna (rx × ry runt mitten): röd rund (standard), blå rund, randig, ett stort ben och en grön med blad
function mattaRit(M, mx, my, rx, ry, typ){
  if(typ === 'ben'){ const W2 = [0xfff4dc, 0xf2e0b8, 0xd8c098]; for(let y = -ry; y <= ry; y++) for(let x = -rx; x <= rx; x++){ const ex = Math.abs(x) - rx * 0.78, kn = Math.min(((ex) / (rx * 0.22)) ** 2 + ((Math.abs(y) - ry * 0.45) / (ry * 0.55)) ** 2, 9);
      const inne = (Math.abs(x) <= rx * 0.8 && Math.abs(y) <= ry * 0.5) || kn <= 1; if(!inne) continue; const kant = !((Math.abs(x) <= rx * 0.8 - 1 && Math.abs(y) <= ry * 0.5 - 1) || kn <= 0.6);
      M.px(mx + x, my + y, kant ? W2[2] : y < -ry * 0.2 ? W2[0] : W2[1]); } return; }
  const F = typ === 'bla' ? [BLA[2], 0xfff8ec, BLA[1], 0xc8e0f6, BLA[1]] : typ === 'mossa' ? [GRON[2], 0xfff0d0, GRON[1], 0xb4ec84, GRON[1]] : [ROD[2], 0xfff0d0, ROD[1], 0xf8c8a0, ROD[1]];
  const RAND = [ROD[1], GUL[1], GRON[1], BLA[1], LILA[1]];
  for(let y = -ry; y <= ry; y++) for(let x = -rx; x <= rx; x++){ const d = (x / rx) ** 2 + (y / ry) ** 2; if(d > 1) continue;
    if(typ === 'randig'){ M.px(mx + x, my + y, d > 0.86 ? 0x8c5a3c : RAND[(((y + ry) / Math.max(1, (2 * ry + 1) / 5)) | 0) % 5]); continue; }
    M.px(mx + x, my + y, d > 0.86 ? F[0] : d > 0.7 ? F[1] : d > 0.52 ? F[2] : d > 0.4 ? F[3] : F[4]); }
  if(typ === 'mossa'){ for(let i = -3; i <= 3; i++) M.px(mx + i, my + Math.round(i * 0.4), GRON[2]); for(const s of [-1, 1]) for(let i = 0; i < 3; i++){ M.px(mx - 2 + i * 2, my + s * 2 - Math.round(i * 0.4) * s, 0xb4ec84); } return; }
  if(typ !== 'randig'){ if(rx >= 20) tassRit(M, mx - 3, my - 3, F[1]); for(let x = -rx; x <= rx; x += 3){ const y = Math.round(ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2))); M.px(mx + x, my + y + 1, F[1]); } } }
const vaggPx = (x, y, tapet) => { const V = KRAM, m = x % 6; if(y >= 2 && y < 26 && TAPET[tapet]) return TAPET[tapet](x, y);
  return y < 2 ? (m === 5 ? V[3] : V[2]) : y < 26 ? (m === 5 ? V[2] : m === 0 ? V[0] : V[1]) : y === 26 ? TRA[0] : y === 27 ? TRA[1] : y === 37 ? TRA[4] : m === 5 ? TRA[3] : TRA[2]; };
export function lobby(b, utanTavlor, tapet, golvTyp, matta){ b = Math.max(120, (b | 0) || 187); return memo('lobby' + b + (utanTavlor ? 'u' : '') + [tapet || '', golvTyp || '', matta || ''].join('|'), () => { const M = Pix(b, 64), P = Pix(b, 64);
  // väggen: gräddvita brädor (eller tapeten) med en bröstpanel i trä
  for(let y = 0; y < 38; y++) for(let x = 0; x < b; x++) M.px(x, y, vaggPx(x, y, tapet));
  golvYta(M, 0, 38, b, 26, 0, 0, golvTyp); M.rect(0, 38, b, 1, 0x1e1a14, 0.2);
  // mattan
  mattaRit(M, Math.round(b * 0.46), 52, 34, 9, matta);
  // dörrkarmen (öppningen x 4–26, y 4–36)
  M.rect(1, 1, 28, 37, VITT[0]); M.rect(1, 1, 28, 1, 0xffffff); M.rect(28, 2, 1, 36, VITT[2]); M.rect(2, 2, 26, 1, VITT[1]); M.rect(4, 4, 22, 33, INNE); M.rect(1, 37, 28, 1, TRA[4]);
  M.rect(2, 38, 26, 2, 0xfff0c0, 0.35);
  // tavlor på väggen (inte under julen, s2: då står granen där)
  for(const [x, c] of [[40, 0], [58, 1]]){ if(x + 14 > b - 56 || utanTavlor) continue; M.rect(x, 7, 13, 12, TRA[3]); M.rect(x + 1, 8, 11, 10, c ? 0xd8f0d0 : 0xfde0d0); const H = Pix(13, 12); if(c) tassRit(H, 3, 2, TRA[2]); else hjartaRit(H, 4, 3); for(let i = 0; i < 13 * 12; i++) if(H.d[i] >= 0) M.px(x + (i % 13), 7 + ((i / 13) | 0), H.d[i]); M.rect(x, 19, 13, 1, 0x1e1a14, 0.18); }
  // disken med ringklocka och burk med hundkex
  const dx = b - 52, dyy = 30; for(let x = 0; x < 44; x++) for(let y = 6; y < 26; y++){ const m = x % 7; P.px(dx + x, dyy + y, y === 6 ? TRA[3] : m === 6 ? TRA[3] : y > 23 ? TRA[3] : TRA[2]); }
  P.rect(dx - 2, dyy, 48, 6, TRA[1]); P.rect(dx - 2, dyy, 48, 2, TRA[0]); P.rect(dx - 2, dyy + 5, 48, 1, TRA[3]); P.rect(dx + 4, dyy + 10, 36, 11, TRA[1]); P.ram(dx + 4, dyy + 10, 36, 11, TRA[3]); P.rect(dx + 5, dyy + 11, 34, 1, TRA[0]);
  tassRit(P, dx + 19, dyy + 12, 0xfff0d0, KRAM[2]);
  ringklocka(P, dx + 6, dyy - 5); kexburk(P, dx + 28, dyy - 11);
  P.kontur(); M.skugga(dx + 22, dyy + 26, 24, 2, 0.24);
  return lager(b, 64, M, P); }); }
// s11: lamporna i lobbyns tak (b × 22 bp, läggs över lobbyn): två lyktor, tre rispappersklot, en ljusslinga som blinkar
// (fi 0/1) och en ljuskrona över mattan. Sladdarna är 1 bp, lamporna har kontur.
export function lampor(b, typ, fi){ b = Math.max(120, b | 0); const f = (fi | 0) & 1; return memo('lampor' + b + typ + (typ === 'slinga' ? f : 0), () => { const P = Pix(b, 22), S2 = Pix(b, 22), K = TRA[4];
  const sladd = (x, l) => S2.rect(x, 0, 1, l, K);
  if(typ === 'lykta') for(const x of [48, 112]){ sladd(x, 5); P.rect(x - 2, 5, 5, 1, MORK); P.rect(x - 3, 6, 7, 8, MORK); P.rect(x - 2, 7, 5, 6, 0xffe89c); P.rect(x - 2, 7, 2, 3, 0xfff8d8); P.rect(x + 2, 7, 1, 6, 0xf2c860); P.px(x, 10, 0xffb040); P.rect(x - 3, 14, 7, 1, MORK); P.px(x, 15, MORK); }
  if(typ === 'klot') for(const [x, l] of [[44, 4], [84, 7], [124, 5]]){ sladd(x, l); for(let y = -4; y <= 4; y++) for(let i = -4; i <= 4; i++){ const d = Math.hypot(i + 0.3, y + 0.3); if(d > 4.4) continue; P.px(x + i, l + 4 + y, d < 2.2 ? 0xfff6c8 : i + y < -3 ? 0xfffaf0 : i + y > 3 ? 0xead6b4 : 0xf8ead0); } P.rect(x - 1, l, 3, 1, VITT[2]); }
  if(typ === 'slinga'){ const C4 = [ROD[1], GUL[1], GRON[1], BLA[1], ROSA]; let n = 0;
    for(let x = 32; x < b - 2; x++){ const y = 2 + Math.round(Math.abs(Math.sin((x - 32) / 22 * Math.PI)) * 4); S2.px(x, y, K);
      if((x - 32) % 8 === 4){ const c = C4[n % 5], pa = ((n + f) & 1) === 0; P.rect(x, y + 1, 2, 3, pa ? mix(c, 0xffffff, 0.4) : mul(c, 0.7)); if(pa) P.px(x, y + 1, 0xffffff); n++; } } }
  if(typ === 'krona'){ const x = Math.round(b * 0.46); sladd(x, 4); P.rect(x - 1, 4, 3, 2, GUL[2]); P.rect(x - 8, 10, 17, 2, GUL[1]); P.rect(x - 8, 10, 17, 1, GUL[0]); P.rect(x - 1, 6, 3, 6, GUL[1]); P.px(x - 1, 6, GUL[0]);
    for(const i of [-8, -4, 0, 4, 8]){ P.rect(x + i - (i > 0 ? 1 : 0), 7, 2, 3, 0xfff8ec); P.px(x + i - (i > 0 ? 1 : 0), 5, 0xffd060); P.px(x + i - (i > 0 ? 1 : 0), 6, 0xffb040); P.px(x + i, 13, 0xc4ecf8); P.px(x + i, 14, 0x98d0f0); }
    P.rect(x - 2, 12, 5, 2, GUL[2]); P.px(x, 15, 0xc4ecf8); P.px(x, 16, 0x98d0f0); }
  P.kontur(); return lager(b, 22, S2, P); }); }
// s11: provbilden i Inredning (20×16 bp): en bit av tapeten, golvet, mattan eller lampan, i en träram
export function inredProv(kat, id){ return memo('iprov' + kat + id, () => { const P = Pix(20, 16);
  if(kat === 'tapet') for(let y = 0; y < 16; y++) for(let x = 0; x < 20; x++) P.px(x, y, vaggPx(x, y + 6, id));
  else if(kat === 'golv') golvYta(P, 0, 0, 20, 16, 0, 0, id);
  else if(kat === 'matta'){ golvYta(P, 0, 0, 20, 16); mattaRit(P, 10, 8, 8, 5, id); }
  // p7: Julkorgens gran som provbild – en liten gran med guldglitter och stjärna mot väggen
  else if(kat === 'gran'){ for(let y = 0; y < 16; y++) for(let x = 0; x < 20; x++) P.px(x, y, vaggPx(x, y + 6, ''));
    if(id === 'jul'){ for(let y = 3; y < 13; y++){ const hw = Math.min(6, 0.8 + ((y - 3) % 4) * 1.1 + ((y - 3) >> 2) * 1.4); for(let x = Math.ceil(9.5 - hw); x <= Math.floor(9.5 + hw); x++) P.px(x, y, x < 8 ? GRAN[0] : x > 11 ? GRAN[2] : GRAN[1]); }
      for(const [x, y] of [[8, 5], [11, 8], [7, 10], [12, 11]]) P.px(x, y, GUL[0]); for(const [x, y] of [[10, 6], [6, 11]]) P.px(x, y, ROD[1]);
      P.px(9, 1, GUL[0]); P.rect(8, 2, 3, 1, GUL[1]); P.px(9, 3, GUL[1]); P.rect(9, 13, 2, 1, TRA[3]); P.rect(7, 14, 6, 1, ROD[2]); } }
  else { for(let y = 0; y < 16; y++) for(let x = 0; x < 20; x++) P.px(x, y, vaggPx(x, y + 6, '')); if(id !== 'ingen'){ const L2 = lampor(120, id, 0), c = L2.getContext('2d').getImageData(0, 0, 120, 22).data, ox2 = id === 'lykta' ? 38 : id === 'klot' ? 74 : id === 'krona' ? 45 : 36;
    for(let y = 0; y < 16; y++) for(let x = 0; x < 20; x++){ const i = ((y + (id === 'krona' ? 2 : 0)) * 120 + x + ox2) * 4; if(c[i + 3] > 0) P.px(x, y, (c[i] << 16) | (c[i + 1] << 8) | c[i + 2]); } } }
  P.ram(0, 0, 20, 16, TRA[3]); P.rect(1, 15, 18, 1, TRA[4]); return P.canvas(); }); }

// s2: julgranen i lobbyn (26×42): stjärna, fyra våningar granris med kulor och ljusslinga som blinkar (fi 0/1), en röd
// kruka och två julklappar. Ljuset uppifrån vänster: ljusa grenspetsar till vänster, skugga till höger och under varje våning.
export function julgran(fi, lyx){ const f = (fi | 0) & 1; return memo('gran' + f + (lyx ? 'l' : ''), () => { const P = Pix(26, 42), cx = 12.5;
  for(let y = 5; y < 35; y++){ const t = Math.min(3, (y - 5) >> 3), ly = (y - 5) & 7, hw = Math.min(12, 1.6 + t * 2.4 + ly * 0.95);
    for(let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++){ const s = (x + 0.5 - cx) / hw; P.px(x, y, ly === 7 && t < 3 ? GRAN[3] : s < -0.5 ? GRAN[0] : s < 0.4 ? GRAN[1] : GRAN[2]); }
    if(ly === 6 || ly === 5) { P.px(Math.ceil(cx - hw), y, SNO[0]); } }
  karta(P, 10, 0, ['..G..', '.YGG.', 'YGGGg', '.Ggg.', '.g.g.']);
  // ljusslingan: en båge per våning, lamporna blinkar om vartannat
  for(let t = 0; t < 4; t++){ const y0 = 9 + t * 8; for(let i = 0; i < 5 + t * 2; i++){ const x = Math.round(cx - (2 + t * 2.4) + i * 1.2), y = y0 + Math.round(Math.sin(i / (4 + t * 2) * Math.PI) * 2); if(P.get(x, y) < 0) continue;
    P.px(x, y, (i + t + f) % 2 ? GUL[0] : i % 3 ? 0xfff0a0 : 0xf47a5e); } }
  for(const [x, y, c] of [[9, 13, ROD], [15, 17, GULR], [7, 22, BLAR], [17, 26, ROD], [11, 29, GULR], [5, 31, ROD], [19, 32, BLAR], [13, 21, ROD]]){ P.rect(x, y, 2, 2, c[1]); P.px(x, y, c[0]); P.px(x + 1, y + 1, c[2]); }
  // p7: Julkorgens gran – en guldglittergirlang snett över varje våning, guldkulor och en stjärna som gnistrar
  if(lyx){ for(let t = 0; t < 4; t++){ const y0 = 8 + t * 8; for(let i = 0; i < 6 + t * 3; i++){ const x = Math.round(cx - (3 + t * 2.6) + i * 1.1), y = y0 + Math.round(i * 0.55); if(P.get(x, y) < 0 || P.get(x, y) === GRAN[3]) continue; P.px(x, y, i & 1 ? GUL[1] : GUL[0]); } }
    for(const [x, y] of [[12, 15], [6, 26], [18, 23], [9, 33]]){ P.rect(x, y, 2, 2, GUL[1]); P.px(x, y, 0xfff0a0); P.px(x + 1, y + 1, GUL[2]); }
    for(const [x, y] of f ? [[8, 1], [17, 3]] : [[17, 0], [8, 3]]) P.px(x, y, 0xfff8ec); }
  P.rect(11, 35, 3, 2, TRA[3]); P.rect(11, 35, 1, 2, TRA[2]);
  bx(P, 8, 37, 9, 5, RODR); P.rect(8, 37, 9, 1, ROD[0]); P.rect(9, 39, 7, 1, 0xfff8ec);
  bx(P, 1, 36, 6, 6, BLAR); P.rect(3, 36, 2, 6, GUL[1]); P.rect(1, 38, 6, 1, GUL[1]); P.px(2, 35, GUL[1]); P.px(5, 35, GUL[1]);
  bx(P, 19, 38, 6, 4, R3(GRON)); P.rect(21, 38, 2, 4, ROD[1]); P.px(21, 37, ROD[1]); P.px(23, 37, ROD[1]);
  return ut(P, [12.5, 41, 12, 1]); }); }

// ---------- stationerna (92×52) ----------
const SW = 92, SH = 52, GRA = [0xe8e4dc, 0xc8c2b8, 0xa8a298, 0x888278];
export function platser(id, n){ n = Math.max(1, n | 0); const y = id === 'pool' ? 40 : id === 'sov' ? 42 : id === 'fon' ? 38 : 44, u = []; for(let i = 0; i < n; i++) u.push([Math.round((i + 0.5) * SW / n), y]); return u; }
const maxPl = id => ({ mat: 3, rast: 3, bad: 2, sov: 4, fon: 2, agility: 2, pool: 2, vet: 2 })[id] || 2;
// staketet runt rummet, med öppning nedtill mitt på
function rumStaket(P, V){ spjalRad(P, 0, SW - 1, 0, 6, V); P.rect(0, 5, 2, 42, V[1]); P.rect(1, 6, 1, 41, V[2]); P.rect(SW - 2, 5, 2, 42, V[1]); P.rect(SW - 1, 6, 1, 41, V[2]);
  for(let y = 12; y < 44; y += 8){ P.px(0, y, V[2]); P.px(SW - 2, y, V[2]); }
  spjalRad(P, 0, 30, 46, 6, V); spjalRad(P, 62, SW - 1, 46, 6, V); for(const x of [29, 61]){ P.rect(x, 43, 3, 9, V[1]); P.rect(x, 43, 3, 1, V[0]); P.rect(x + 2, 44, 1, 8, V[2]); } }
const rutgolv = (M, a, b, s = 8) => { for(let y = 3; y < 50; y++) for(let x = 1; x < SW - 1; x++){ const k = ((x / s | 0) + (y / s | 0)) & 1; M.px(x, y, k ? a : b); } };
const kakel = (M, R, s = 8) => { for(let y = 3; y < 50; y++) for(let x = 1; x < SW - 1; x++){ const mx = x % s, my = y % s; M.px(x, y, mx === 0 || my === 0 ? R[0] : mx === s - 1 || my === s - 1 ? R[2] : R[1]); } };
function skalRit(P, x, y, R, fylld = true){ P.rect(x, y + 1, 6, 3, R[1]); P.rect(x, y + 1, 6, 1, R[0]); P.rect(x + 1, y + 3, 4, 1, R[2]); P.px(x, y + 3, -1); if(fylld){ P.rect(x + 1, y, 4, 1, 0xa86a3a); P.px(x + 2, y - 1, 0xc98e52); P.px(x + 3, y, 0x7c4a2a); } else P.rect(x + 1, y + 1, 4, 1, R[2]); }
function bollRit(P, x, y, R){ P.rect(x + 1, y, 2, 4, R[1]); P.rect(x, y + 1, 4, 2, R[1]); P.px(x + 1, y, R[0]); P.px(x, y + 1, R[0]); P.px(x + 3, y + 2, R[2]); P.px(x + 2, y + 3, R[2]); P.px(x + 2, y + 1, 0xfff8ec); }
function badring(P, x, y){ karta(P, x, y, ['..RRWWRR..', '.RRWWWWRR.', 'WWR....RWW', 'WWr....rWW', '.RRWWWWRr.', '..rrwwrr..'], {}); }
// poolens form: ett hundben (en stång med två knölar i var ände)
function iPool(x, y, x0, x1){ if(x >= x0 + 7 && x <= x1 - 7 && y >= 19 && y <= 41) return true; for(const cx of [x0 + 8, x1 - 8]) for(const cy of [21, 39]) if((x - cx) ** 2 + (y - cy) ** 2 <= 56) return true; return false; }
const poolX = n => n > 1 ? [6, 85] : [17, 74];
const STN = {
  mat(M, P, n, f){ rutgolv(M, 0xf6e6c4, 0xe8d2a4); const C = [ROD, BLA, GRON];
    // säcken med hundmat, skopan och en hylla
    karta(P, 5, 9, ['..NNNNNNNN..', '.NnnnnnnnnM.', '.NNNNNNNNNM.', 'NNNNNNNNNNMm', 'NNWWWWWWNNMm', 'NNWTTWTWNNMm', 'NNWWTTWWNNMm', 'NNWTWTTWNNMm', 'NNWWWWWWNNMm', 'NNNNNNNNNNMm', 'NNNNNNNNNMMm', '.MMMMMMMMMm.'], {});
    for(const [x, y] of [[18, 20], [20, 21], [17, 22]]) P.px(x, y, 0xa86a3a); P.rect(24, 12, 6, 3, STAL[1]); P.rect(24, 12, 6, 1, STAL[0]); P.rect(30, 13, 4, 1, TRA[2]); P.px(25, 11, 0xa86a3a); P.px(27, 11, 0xc98e52);
    bx(P, 62, 9, 22, 3, TR); for(const [x, c] of [[64, ROD], [70, GUL], [77, BLA]]){ P.rect(x, 4, 4, 5, c[1]); P.rect(x, 4, 4, 1, c[0]); P.rect(x + 3, 5, 1, 4, c[2]); P.px(x + 1, 6, 0xfff8ec); }
    for(const [i, [x, y]] of platser('mat', n).entries()){ M.rect(x + 4, y - 1, 9, 3, 0x1e1a14, 0.14); skalRit(P, x + 6, y - 4, C[i % 3]); } },
  rast(M, P, n, f){ grasYta(M, 1, 3, SW - 2, 47, 3); for(const [x, y, c] of [[20, 14, ROSA], [50, 10, 0xfff8ec], [34, 30, GUL[1]], [80, 34, ROSA], [10, 36, 0xfff8ec]]){ M.px(x, y, c); M.px(x, y + 1, GRAS[3]); }
    // vattenskålen och ett tuggben
    P.rect(40, 12, 9, 4, BLA[1]); P.rect(40, 12, 9, 1, BLA[0]); P.rect(41, 15, 7, 1, BLA[2]); P.px(40, 15, -1); P.px(48, 15, -1); P.rect(41, 12, 7, 1, VATTEN[1]); P.px(42, 12, 0xffffff);
    // s3: leksakerna på platserna ritas av spelet (G.leksak), eftersom de byts varje dag och följer med hunden som leker
    void n; },
  bad(M, P, n, f){ kakel(M, [0xe6f6f8, 0xc4e6f0, 0xa8d4e4]);
    // hyllan med schampo och handduken över staketet
    bx(P, 60, 12, 24, 3, TR); for(const [x, c, h] of [[62, ROSA, 6], [68, 0x86c04a, 5], [74, 0xa874d0, 7], [79, 0xf6d050, 4]]){ P.rect(x, 12 - h, 3, h, c); P.rect(x, 12 - h, 1, h, mix(c, 0xffffff, 0.45)); P.px(x + 1, 11 - h, STAL[2]); }
    for(let y = 2; y < 14; y++){ P.rect(8, y, 9, 1, ((y >> 1) & 1) ? 0xfff8ec : BLA[1]); P.px(16, y, ((y >> 1) & 1) ? VITT[2] : BLA[2]); } P.rect(8, 14, 9, 1, VITT[2]);
    for(const [x] of platser('bad', n)){ const x0 = x - 17; M.rect(x0 + 1, 46, 32, 3, 0x1e1a14, 0.18);
      for(let i = 0; i < 34; i++){ const e = Math.min(i, 33 - i); P.rect(x0 + i, 29 + (e < 1 ? 1 : 0), 1, 10, i % 5 === 4 ? TRA[3] : TRA[2]); } P.rect(x0 + 1, 29, 32, 1, TRA[1]);
      P.rect(x0 + 2, 31, 30, 8, VATTEN[1]); P.rect(x0 + 2, 31, 30, 2, VATTEN[2]); for(let i = 0; i < 6; i++){ const bx0 = x0 + 4 + i * 5 + ((f + i) & 1); P.ellips(bx0, 33, 2, 1, 0xffffff); P.px(bx0 + 1, 32, 0xffffff); } } },
  sov(M, P, n, f){ golvYta(M, 1, 3, SW - 2, 47); const Mt = [0xe8d0f0, 0xcfb0e0, 0xb090c8]; for(let y = 9; y < 47; y++) for(let x = 6; x < SW - 6; x++){ const e = Math.min(x - 6, SW - 7 - x, y - 9, 46 - y); if(e === 0 && (x === 6 || x === SW - 7) && (y === 9 || y === 46)) continue; M.px(x, y, e === 0 ? Mt[2] : e === 2 ? 0xfff0f8 : ((x + y) % 7 === 0 && e > 3) ? Mt[0] : Mt[1]); }
    // månlampan på en tavla och stjärnor
    bx(P, 39, 4, 14, 13, [0x54508c, 0x3c3870, 0x2a2654]); karta(P, 42, 6, ['..YYY...', '.YYG....', 'YYG.....', 'YYG.....', 'YYG.....', '.YYG...Y', '..YYYYY.', '...GGG..'], {}); P.px(49, 7, 0xffffff); P.px(47, 10, GUL[0]);
    for(const [x, y] of [[36, 9], [55, 7], [57, 13], [35, 15]]) M.px(x, y, GUL[0], 0.7);
    const C = [ROSA, 0x8cc8f0, 0xf6d868, 0xa8d890];
    for(const [i, [x0, y]] of platser('sov', n).entries()){ const bw = (n > 3 ? 20 : 28) / 2, x = kl(x0, 3 + bw, SW - 4 - bw); M.skugga(x, y + 4, bw, 2, 0.2);
      oval(P, x, y - 4, bw, 7.5, (t, nx, ny, px, py) => ((px + py) & 1 ? TRA[1] : TRA[2])); oval(P, x, y - 3.5, bw - 2, 5.5, t => [mix(C[i % 4], 0xffffff, 0.5), C[i % 4], mul(C[i % 4], 0.86), mul(C[i % 4], 0.74)][t]); } },
  fon(M, P, n, f){ golvYta(M, 1, 3, SW - 2, 47); for(let y = 3; y < 50; y++) for(let x = 1; x < SW - 1; x++) M.px(x, y, 0xfff0e0, 0.28);
    // lådan med rosetter och en spegel
    bx(P, 5, 10, 14, 8, TR); P.rect(6, 10, 12, 2, TRA[4]); for(const [x, c] of [[7, ROSA], [11, BLA[1]], [15, GUL[1]]]){ P.px(x - 1, 9, c); P.px(x + 1, 9, c); P.px(x, 10, mul(c, 0.8)); P.px(x - 1, 8, mix(c, 0xffffff, 0.4)); P.px(x + 1, 8, mix(c, 0xffffff, 0.4)); }
    hjartaRit(P, 10, 13);
    for(const [x, y] of platser('fon', n)){ const x0 = x - 15; M.rect(x0 + 2, 46, 28, 2, 0x1e1a14, 0.2);
      P.rect(x0 + 2, 40, 2, 7, STAL[3]); P.rect(x0 + 26, 40, 2, 7, STAL[3]); P.rect(x0 + 4, 43, 22, 1, STAL[4]);
      P.rect(x0, 33, 30, 6, STAL[1]); P.rect(x0, 33, 30, 1, STAL[0]); P.rect(x0 + 2, 34, 26, 4, 0x4c7888); P.rect(x0 + 2, 34, 26, 1, 0x6a98a8); for(let i = 4; i < 28; i += 3) P.px(x0 + i, 36, 0x3a6070); P.rect(x0, 39, 30, 2, STAL[3]); P.rect(x0, 39, 30, 1, STAL[2]);
      // fönen på stativ
      const sx = x + 17; P.rect(sx + 1, 22, 1, 24, STAL[2]); P.rect(sx - 1, 46, 5, 1, STAL[3]); M.rect(sx - 2, 46, 7, 2, 0x1e1a14, 0.2);
      P.rect(sx - 2, 18, 6, 5, ROD[1]); P.rect(sx - 2, 18, 6, 1, ROD[0]); P.rect(sx + 3, 19, 1, 4, ROD[2]); P.rect(sx - 4, 19, 2, 3, STAL[3]); P.px(sx - 4, 19, STAL[1]); P.px(sx + 4, 20, MORK);
      for(let i = 0; i < 3; i++){ const lx = sx - 7 - ((f + i) & 3) * 2; P.px(lx, 19 + i, 0xffffff, 0.9); P.px(lx - 1, 19 + i, 0xd8f0f8, 0.9); } } },
  agility(M, P, n, f){ grasYta(M, 1, 3, SW - 2, 47, 5); for(let x = 6; x < SW - 6; x += 2) M.px(x, 38, 0xfff8ec, 0.5);
    // tunneln
    for(let x = 0; x < 28; x++) for(let y = 0; y < 13; y++){ const e = Math.min(y, 12 - y), v = (x >> 2) & 1; if(e === 0 && (x === 0)) continue; P.px(6 + x, 11 + y, y < 2 ? (v ? 0xffe890 : 0x8cb8f0) : y > 9 ? (v ? GUL[2] : BLA[2]) : v ? GUL[1] : BLA[1]); }
    P.ellips(33, 17, 3, 6, BLA[3]); P.ellips(33, 17, 2, 5, MORK); P.ellips(33, 18, 2, 4, 0x241a1c); M.skugga(20, 24, 14, 2, 0.2);
    // hopphindret
    const hind = (x, y, C) => { stod(P, x, y, y + 13, C); stod(P, x + 16, y, y + 13, C); bom(P, x + 2, y + 4, x + 15, y + 4, C); bom(P, x + 2, y + 8, x + 15, y + 8, C); M.skugga(x + 9, y + 14, 10, 1, 0.2); };
    hind(44, 10, R3(ROD)); if(n > 1) hind(6, 28, R3(BLA));
    // slalompinnarna
    for(let i = 0; i < (n > 1 ? 4 : 3); i++){ const x = 68 + i * 6, y = 12 + (i & 1) * 3; P.rect(x, y, 2, 13, 0xfff8ec); P.rect(x + 1, y, 1, 13, VITT[2]); for(let j = 0; j < 13; j += 4) P.rect(x, y + j, 2, 2, i & 1 ? BLA[1] : ROD[1]); M.skugga(x + 1, y + 13, 2, 1, 0.2); } },
  pool(M, P, n, f){ kakel(M, [0xfff4dc, 0xf2dcb0, 0xe0c490]); const [x0, x1] = poolX(n);
    for(let y = 10; y < 50; y++) for(let x = 2; x < SW - 2; x++){ if(!iPool(x, y, x0, x1)){ if(iPool(x - 1, y, x0, x1) || iPool(x + 1, y, x0, x1) || iPool(x, y - 1, x0, x1) || iPool(x, y + 1, x0, x1) || iPool(x - 1, y - 1, x0, x1) || iPool(x + 1, y + 1, x0, x1) || iPool(x + 1, y - 1, x0, x1) || iPool(x - 1, y + 1, x0, x1)) M.px(x, y, 0xfffaf0); continue; }
      const djup = !iPool(x, y - 2, x0, x1), v = (x + f * 2 + (y >> 2) * 5) % 13, r = (y + f) % 6; M.px(x, y, djup ? VATTEN[3] : r === 0 && v < 5 ? VATTEN[0] : r === 3 && v > 8 ? VATTEN[2] : VATTEN[1]); }
    for(const [x, y] of [[x0 + 16, 24], [x1 - 22, 36], [46, 30]]){ if(((f + x) & 3) < 2){ M.px(x, y, 0xffffff); M.px(x - 1, y, VATTEN[0]); M.px(x + 1, y, VATTEN[0]); M.px(x, y - 1, VATTEN[0]); M.px(x, y + 1, VATTEN[0]); } }
    badring(P, x1 - 24, 21 + (f & 1)); if(n > 1){ bollRit(P, x0 + 20, 23 - (f & 1), [0xfff8ec, ROD[1], ROD[2]]); }
    // handduken och parasollfoten på kaklet
    for(let x = 0; x < 12; x++){ P.rect(6 + x, 7, 1, 5, (x >> 1) & 1 ? 0xfff8ec : 0xf6a04a); } P.rect(6, 11, 12, 1, 0xd07428);
    karta(P, 70, 4, ['....R.....', '..RRWRR...', '.RRWWWRR..', 'RRWWRWWRR.', '....t.....', '....t.....', '....t.....'], {}); },
  vet(M, P, n, f){ kakel(M, [0xfafff8, 0xe8f6ec, 0xd0e6d8], 12);
    // skåpet med rött kors
    bx(P, 5, 5, 20, 22, [0xffffff, 0xf4f0e8, 0xc8c4bc]); P.rect(15, 6, 1, 20, 0xc8c4bc); P.rect(6, 25, 18, 1, 0xd8d4cc); kors(P, 8, 9, 6, R3(ROD)); P.px(17, 15, STAL[3]); P.px(13, 15, STAL[3]); P.rect(17, 8, 6, 5, 0xd8eef0); P.px(18, 9, 0xffffff); M.skugga(15, 27, 11, 1, 0.2);
    // vågen
    P.rect(66, 22, 18, 4, STAL[1]); P.rect(66, 22, 18, 1, STAL[0]); P.rect(66, 25, 18, 1, STAL[3]); P.rect(82, 10, 2, 12, STAL[2]); P.rect(78, 6, 8, 5, 0xfff8ec); P.ram(78, 6, 8, 5, STAL[3]); P.rect(80, 8, 3, 1, ROD[1]); P.px(84, 8, MORK); M.skugga(75, 26, 10, 1, 0.2);
    if(n > 1){ P.rect(42, 8, 10, 12, 0xfff8ec); P.ram(42, 8, 10, 12, TRA[2]); hjartaRit(P, 44, 10); P.rect(44, 16, 6, 1, VITT[2]); }
    for(const [x, y] of platser('vet', n)){ const x0 = x - 17; M.rect(x0 + 1, 47, 32, 2, 0x1e1a14, 0.18);
      P.rect(x0 + 1, 45, 32, 2, TRA[2]); P.rect(x0 + 1, 45, 32, 1, TRA[1]); P.rect(x0 + 2, 47, 2, 2, TRA[3]); P.rect(x0 + 30, 47, 2, 2, TRA[3]);
      P.rect(x0, 37, 34, 8, 0xa8dcd0); P.rect(x0, 37, 34, 1, 0xd0f0e8); P.rect(x0, 43, 34, 2, 0x80bcb0); P.rect(x0, 37, 6, 6, 0xfff8ec); P.rect(x0, 37, 6, 1, 0xffffff); P.rect(x0 + 5, 38, 1, 5, VITT[2]); for(let i = 10; i < 32; i += 6) P.px(x0 + i, 40, 0x80bcb0); } },
};
const STFRAM = {
  bad(P, n, f){ for(const [x] of platser('bad', n)){ const x0 = x - 17;
      for(let i = 0; i < 34; i++){ const e = Math.min(i, 33 - i); for(let y = 38; y < 48 - (e < 1 ? 1 : 0); y++) P.px(x0 + i, y, y === 38 ? TRA[0] : i % 5 === 4 ? TRA[3] : y === 39 ? TRA[1] : TRA[2]); }
      P.rect(x0, 41, 34, 1, STAL[2]); P.rect(x0, 45, 34, 1, STAL[3]); P.px(x0 + 6, 41, STAL[0]); P.px(x0 + 22, 45, STAL[1]);
      // skummet på kanten
      for(let i = 0; i < 7; i++){ const bx0 = x0 + 3 + i * 5 - ((f + i) & 1), by = 37 - ((f + i * 3) & 3 ? 0 : 1), r = (i + f) % 3 === 0 ? 2 : 1; P.ellips(bx0, by, r + 1, r, 0xffffff); P.px(bx0 + 1, by + 1, 0xd8eef8); P.px(bx0 - 1, by - r, 0xffffff); }
      P.px(x0 + 9 + f, 33 - f, 0xffffff, 0.9); P.px(x0 + 25 - f, 34 - ((f + 2) & 3), 0xd8f4fc, 0.9);
      // en gummianka
      karta(P, x0 + 27, 35, ['.GG..', 'YGKO.', 'YGGG.', '.ggg.'], {}); } P.kontur(); },
  sov(P, n, f){ for(const [x0, y] of platser('sov', n)){ const bw = (n > 3 ? 20 : 28) / 2, x = kl(x0, 3 + bw, SW - 4 - bw);
      oval(P, x, y - 4, bw, 7.5, (t, nx, ny, px, py) => py < y - 2 ? -1 : py === y - 2 ? TRA[0] : ((px >> 1) + py) & 1 ? TRA[1] : TRA[2]); for(let i = -bw + 2; i < bw - 1; i += 4) P.px(x + i, y + 2, TRA[3]); } P.kontur(); },
  pool(P, n, f){ const [x0, x1] = poolX(n); for(let y = 39; y < 50; y++) for(let x = 2; x < SW - 2; x++){ if(!iPool(x, y, x0, x1)) continue; const v = Math.round(Math.sin((x + f * 3) / 3.2) * 0.8), yy = y - 40 - v; if(yy < 0) continue;
      if(yy === 0) P.px(x, y, 0xffffff, 0.85); else P.px(x, y, (x + f * 2 + y * 3) % 11 === 0 ? VATTEN[0] : VATTEN[1], 0.62); } },
};
const stId = id => STN[id] ? id : 'mat';
export function station(id, n, fi){ id = stId(id); n = kl(n | 0, 1, maxPl(id)); const f = id === 'bad' || id === 'fon' || id === 'pool' ? (fi | 0) & 3 : 0; return memo('st' + id + n + f, () => { const M = Pix(SW, SH), P = Pix(SW, SH); STN[id](M, P, n, f); rumStaket(P, [0xffffff, VITT[0], VITT[2]]); P.kontur();
  const c = lager(SW, SH, M, P), g = c.getContext('2d'); if(id === 'rast'){ g.drawImage(buske(1), 4, 6); g.drawImage(trad(0), 62, -6); } return c; }); }
export function stationFram(id, n, fi){ id = stId(id); n = kl(n | 0, 1, maxPl(id)); const f = STFRAM[id] && id !== 'sov' ? (fi | 0) & 3 : 0; return memo('sf' + id + n + f, () => { const P = Pix(SW, SH); if(STFRAM[id]) STFRAM[id](P, n, f); return P.canvas(); }); }
// rummet i grått: låst station med en stor hänglåsskylt
export function stationLast(id){ return memo('stlast', () => { const M = Pix(SW, SH), P = Pix(SW, SH);
  for(let y = 3; y < 50; y++) for(let x = 1; x < SW - 1; x++){ const c = golvPx(x, y), l = (((c >> 16) & 255) * 0.4 + ((c >> 8) & 255) * 0.4 + (c & 255) * 0.2) | 0; M.px(x, y, mix((l << 16) | (l << 8) | l, 0xb0a898, 0.45)); }
  rumStaket(P, [GRA[0], GRA[1], GRA[2]]);
  P.rect(45, 30, 2, 12, STEN[3]); P.ellips(46, 22, 12, 12, STEN[4]); P.ellips(46, 22, 11, 11, STEN[1]); P.ellips(45, 21, 9, 9, STEN[0]);
  P.rect(42, 14, 8, 2, STAL[2]); P.rect(41, 15, 2, 6, STAL[2]); P.rect(49, 15, 2, 6, STAL[3]); P.px(42, 14, STAL[0]); P.px(41, 14, -1); bx(P, 39, 20, 14, 10, R3(GUL)); P.rect(40, 28, 12, 1, GUL[3]); P.rect(45, 23, 2, 2, MORK); P.rect(45, 25, 2, 3, GUL[3]);
  P.kontur(); M.skugga(46, 42, 6, 1, 0.24); return lager(SW, SH, M, P); }); }
// tomt golv där stationen kan byggas: en träskylt med stationens ikon och en hög brädor
export function stationTom(id){ id = stId(id); return memo('sttom' + id, () => { const M = Pix(SW, SH), P = Pix(SW, SH); golvYta(M, 1, 3, SW - 2, 47); rumStaket(P, [0xffffff, VITT[0], VITT[2]]);
  P.rect(45, 30, 2, 12, TRA[3]); P.rect(45, 30, 1, 12, TRA[2]); platta(P, 35, 9, 22, 22, [TRA[0], TRA[1], TRA[2]], TRA[4]); P.rect(37, 11, 18, 18, PAPPER[0]); P.rect(37, 28, 18, 1, PAPPER[2]); P.px(36, 10, STAL[1]); P.px(55, 10, STAL[1]);
  for(let i = 0; i < 3; i++){ P.rect(66 + i, 38 - i * 3, 18 - i * 2, 3, TRA[i & 1 ? 1 : 0]); P.rect(66 + i, 40 - i * 3, 18 - i * 2, 1, TRA[2]); P.px(66 + i, 38 - i * 3, TRA[0]); } P.rect(10, 36, 5, 4, STAL[2]); P.rect(10, 36, 5, 1, STAL[0]); P.rect(11, 34, 3, 2, ROD[1]);
  P.kontur(); M.skugga(46, 42, 6, 1, 0.24); M.skugga(75, 41, 10, 1, 0.22);
  const c = lager(SW, SH, M, P); c.getContext('2d').drawImage(ikon('st_' + id), 38, 12); return c; }); }

// ---------- växter och byggplats ----------
export function trad(v){ const k = ((v | 0) % 3 + 3) % 3; return memo('trad' + k, () => { const P = Pix(28, 36), G = k === 1 ? [0xc8ec78, 0x9cd45a, 0x74b446, 0x54923c] : [GRAS[0], GRAS[1], GRAS[2], GRAS[3]];
  if(k === 1){ P.rect(12, 16, 4, 18, 0xf4f0e4); P.rect(12, 16, 1, 18, 0xffffff); P.rect(15, 16, 1, 18, 0xc8c4bc); for(const y of [19, 23, 26, 30]) P.rect(12 + (y & 1), y, 2, 1, 0x5a4a50); P.px(11, 33, 0xd8d4c8); P.px(16, 33, 0xc8c4bc); }
  else { P.rect(12, 20, 4, 14, TRA[2]); P.rect(12, 20, 1, 14, TRA[1]); P.rect(15, 20, 1, 14, TRA[4]); P.px(11, 33, TRA[2]); P.px(16, 33, TRA[3]); P.px(13, 26, TRA[4]); P.px(14, 29, TRA[4]); }
  if(k === 1){ P.ellips(14, 11, 9, 10, G[3]); P.ellips(13, 10, 8, 9, G[2]); P.ellips(11, 8, 6, 6, G[1]); for(const [x, y, r] of [[8, 5, 2], [14, 3, 2], [17, 10, 3], [8, 14, 2], [13, 16, 2], [18, 16, 2]]){ P.ellips(x, y, r, r, G[1]); P.ellips(x - 1, y - 1, r - 1, r - 1, G[0]); } for(const [x, y] of [[7, 19], [11, 21], [19, 20], [16, 22], [9, 22]]){ P.px(x, y, G[2]); P.px(x, y + 1, G[3]); } }
  else { P.ellips(14, 13, 12, 11, G[3]); P.ellips(13, 12, 11, 10, G[2]); P.ellips(11, 10, 8, 7, G[1]); for(const [x, y, r] of [[7, 7, 3], [15, 5, 2], [19, 12, 3], [6, 15, 2], [13, 17, 2], [21, 18, 2]]){ P.ellips(x, y, r, r - 1, G[1]); P.ellips(x - 1, y - 1, r - 1, Math.max(1, r - 2), G[0]); } for(const [x, y] of [[20, 20], [9, 21], [22, 8], [16, 21], [4, 12]]) P.px(x, y, G[3]); }
  if(k === 2) for(const [x, y] of [[6, 9], [12, 5], [18, 9], [9, 15], [16, 16], [21, 14], [4, 14], [14, 11]]){ P.rect(x, y, 2, 2, ROD[1]); P.px(x, y, ROD[0]); P.px(x + 1, y + 1, ROD[2]); }
  return ut(P, [14, 33, 9, 2]); }); }
export function buske(v){ const k = ((v | 0) % 3 + 3) % 3; return memo('buske' + k, () => { const P = Pix(16, 12), G = [GRAS[0], GRAS[2], GRAS[3]];
  rnd(P, 5, 7, 4, 3, G); rnd(P, 11, 7, 4, 3, G); rnd(P, 8, 5, 5, 4, G); P.ellips(6, 4, 2, 1, GRAS[0]); P.px(11, 8, GRAS[4]); P.px(4, 9, GRAS[4]);
  if(k) for(const [x, y] of [[4, 5], [9, 3], [12, 6], [7, 8]]){ P.px(x, y, k === 1 ? ROD[1] : 0xfff8ec); if(k === 2) P.px(x + 1, y, GUL[1]); }
  return ut(P, [8, 10, 7, 1]); }); }
export function blommor(v){ const k = ((v | 0) % 3 + 3) % 3; return memo('blom' + k, () => { const P = Pix(10, 6), C = [[ROD[1], GUL[1]], [0xfff8ec, GUL[1]], [LILA[1], 0xfff0a0]][k];
  for(const [x, y] of [[2, 2], [5, 1], [8, 2]]){ P.px(x, y + 1, GRAS[3]); P.px(x, y + 2, GRAS[3]); P.px(x - 1, y + 2, GRAS[2]); P.px(x - 1, y, C[0]); P.px(x + 1, y, C[0]); P.px(x, y - 1, C[0]); P.px(x, y + 0, C[1]); }
  P.px(4, 4, GRAS[2]); P.px(6, 4, GRAS[3]); return ut(P); }); }
function jordYta(M, w, h, v){ const cx = (w - 1) / 2, cy = (h - 1) / 2 + 2; for(let y = 0; y < h; y++) for(let x = 0; x < w; x++){ const d = ((x - cx) / (w / 2 - 1)) ** 2 + ((y - cy) / (h / 2 - 3)) ** 2 + (hash(x >> 1, y >> 1, v) - 0.5) * 0.14; if(d > 1) continue; const t = hash(x, y, v + 1);
  M.px(x, y, d > 0.86 ? JORD[2] : t < 0.08 ? JORD[2] : t > 0.93 ? JORD[0] : JORD[1]); } }
export function byggplats(b, h, fi){ const f = (fi | 0) & 3; return memo('bp' + b + 'x' + h + f, () => { const P = Pix(b, h), M = Pix(b, h), cx = b >> 1, B = h - 5; jordYta(M, b, h, 7);
  // ställningen och en halvfärdig vägg
  const sw = Math.min(b - 20, 44), sx = cx - (sw >> 1), sh = Math.min(h - 16, 34), sy = B - sh;
  bradvagg(P, sx + 3, B - Math.round(sh * 0.5), sw - 6, Math.round(sh * 0.5), STALLR); for(let x = sx + 3; x < sx + sw - 3; x += 5) if(hash(x, 1, 3) < 0.5) P.rect(x, B - Math.round(sh * 0.5) - 3, 4, 3, TRA[1]);
  for(const x of [sx, sx + (sw >> 1) - 1, sx + sw - 3]){ P.rect(x, sy, 3, sh, TRA[1]); P.rect(x, sy, 1, sh, TRA[0]); P.rect(x + 2, sy, 1, sh, TRA[3]); }
  for(const y of [sy + 3, sy + Math.round(sh * 0.5)]){ P.rect(sx - 2, y, sw + 4, 2, TRA[0]); P.rect(sx - 2, y + 1, sw + 4, 1, TRA[2]); }
  P.linje(sx + 2, sy + 5, sx + (sw >> 1) - 2, sy + Math.round(sh * 0.5) - 1, TRA[3]); P.linje(sx + sw - 4, sy + 5, sx + (sw >> 1) + 1, sy + Math.round(sh * 0.5) - 1, TRA[3]);
  // brädstapel och avspärrning
  for(let i = 0; i < 3; i++){ P.rect(4 + i, B - 2 - i * 2, 12 - i * 2, 2, TRA[i & 1 ? 1 : 0]); P.rect(4 + i, B - 1 - i * 2, 12 - i * 2, 1, TRA[2]); }
  const ax = b - 20; for(let i = 0; i < 16; i++){ const v = (i >> 2) & 1; P.px(ax + i, B - 6, v ? 0xfff8ec : ROD[1]); P.px(ax + i, B - 5, v ? VITT[2] : ROD[2]); } P.rect(ax + 1, B - 7, 2, 8, TRA[2]); P.rect(ax + 13, B - 7, 2, 8, TRA[3]);
  // dammoln
  const D = [0xfff8ec, VITT[1], VITT[2]]; for(const [dx, dy, r] of [[-sw * 0.3, -2, 2], [sw * 0.2, -sh * 0.55, 2], [sw * 0.42, -4, 3]]){ const k = (f + Math.round(dx)) & 3; if(k === 3) continue; rnd(P, Math.round(cx + dx + k), Math.round(B + dy - k * 2), r + (k > 1 ? 0 : 1), r, D); }
  P.kontur(); const c = M.canvas(); c.getContext('2d').drawImage(P.canvas(), 0, 0); return c; }); }
export function tomt(b, h, last){ return memo('tomt' + b + 'x' + h + (last ? 1 : 0), () => { const P = Pix(b, h), M = Pix(b, h), cx = b >> 1, cy = (h >> 1) + 2; jordYta(M, b, h, last ? 13 : 9);
  for(let i = 0; i < 6; i++){ const x = 6 + ((hash(i, 1, 17) * (b - 14)) | 0), y = 8 + ((hash(i, 2, 17) * (h - 16)) | 0); if(M.get(x, y) >= 0){ M.px(x, y, GRAS[2]); M.px(x + 1, y - 1, GRAS[1]); M.px(x + 2, y, GRAS[3]); } }
  const T = last ? [STEN[0], STEN[1], STEN[3]] : TR; P.rect(cx - 1, cy - 2, 2, 9, last ? STEN[3] : TRA[3]); P.rect(cx - 1, cy - 2, 1, 9, last ? STEN[2] : TRA[2]); bx(P, cx - 8, cy - 11, 16, 10, T); P.px(cx - 6, cy - 9, T[2]); P.px(cx + 5, cy - 9, T[2]);
  if(last){ P.rect(cx - 2, cy - 9, 4, 1, STAL[4]); P.px(cx - 2, cy - 8, STAL[4]); P.px(cx + 1, cy - 8, STAL[4]); P.rect(cx - 3, cy - 7, 6, 4, STAL[3]); P.rect(cx - 3, cy - 7, 6, 1, STAL[2]); P.px(cx, cy - 5, MORK); }
  else { P.rect(cx - 1, cy - 9, 2, 6, GRON[1]); P.rect(cx - 3, cy - 7, 6, 2, GRON[1]); P.px(cx - 1, cy - 9, GRON[0]); P.px(cx - 3, cy - 7, GRON[0]); }
  P.kontur(); const S = Pix(b, h); S.skugga(cx, cy + 6, 5, 1, 0.26); const c = M.canvas(), g = c.getContext('2d'); g.drawImage(S.canvas(), 0, 0); g.drawImage(P.canvas(), 0, 0); return c; }); }

// =====================================================================================================================
// MÄNNISKORNA (från sidan, tittar åt höger, 18×32 med fötterna på nedersta raden)
// =====================================================================================================================
const FOLK = [
  { hud: 0, har: 0x8e5630, typ: 'kort', jacka: 0x3d6cb8, byxa: 0x7c5a3c },
  { hud: 1, har: 0xf2c860, typ: 'lang', jacka: 0xd04a3e, byxa: 0x5a6a8c },
  { hud: 3, har: 0x3a2a2c, typ: 'kort', jacka: 0x4c8a36, byxa: 0x4a4658, mossa: 0xe8b030 },
  { hud: 0, har: 0xd0642a, typ: 'svans', jacka: 0x7a4ca8, byxa: 0x5a6a8c, rygg: 0xe07a30 },
  { hud: 1, har: 0xc8c4c0, typ: 'kort', jacka: 0x9a6a44, byxa: 0x4a4658, keps: 0x3d6cb8 },
  { hud: 4, har: 0x2c2228, typ: 'lock', jacka: 0xe07a30, byxa: 0x3a4a6a, rygg: 0x2a9a9a },
  { hud: 2, har: 0x6a3c22, typ: 'knut', jacka: 0xec8aae, byxa: 0x7c5a3c },
  { hud: 0, har: 0xf2c860, typ: 'kort', jacka: 0x2a9a9a, byxa: 0x5a4a3c, mossa: 0xd04a3e },
];
const SKOTARE = { hud: 1, har: 0x9a5a30, typ: 'svans', jacka: 0xf4e4c4, byxa: 0x4a6a9c, forklade: 0x67a63e, skal: 1 };
function manniska(P, S, anim, f){ const H = PAL.hud[S.hud], J = ramp(S.jacka), Bx = ramp(S.byxa), Ha = [mix(S.har, 0xfff6dc, 0.35), S.har, mul(S.har, 0.78), mul(S.har, 0.6)], SK = [0x7c4a2a, 0x56321e];
  const walk = anim === 'walk', k = f & 3, yb = walk && !(k & 1) ? 1 : 0, vink = anim === 'vinka', hip = [8.5, 23 + yb];
  const benet = (d, lyft, far) => { const e = [8.5 + d, 30 - lyft]; ben(P, hip, e, 3, ton => Bx[Math.min(3, ton + (far ? 1 : 0))]); const x = Math.floor(e[0] - 1), y = Math.floor(e[1]); P.rect(x, y, 4, 2, far ? SK[1] : SK[0]); if(!far) P.px(x, y, 0x9a6a44); P.px(x + 3, y, -1); };
  if(walk){ benet([-3, 0, 3, 0][k], k === 1 ? 2 : 0, true); benet([3, 0, -3, 0][k], k === 3 ? 2 : 0, false); } else { benet(-1, 0, true); benet(1, 0, false); }
  if(S.rygg){ const R = ramp(S.rygg); P.rect(2, 14 + yb, 4, 8, R[1]); P.rect(2, 14 + yb, 4, 1, R[0]); P.rect(2, 21 + yb, 4, 1, R[2]); P.rect(2, 15 + yb, 1, 6, R[0]); P.px(3, 18 + yb, R[2]); P.px(4, 18 + yb, R[2]); }
  if(walk){ const hx = 7.5 + [2, 0, -2, 0][k]; ben(P, [7.5, 15 + yb], [hx, 21 + yb], 2, () => J[3]); }
  // håret bakom
  if(S.typ === 'lang'){ P.rect(3, 8 + yb, 3, 9, Ha[1]); P.rect(3, 8 + yb, 1, 9, Ha[0]); P.rect(3, 16 + yb, 3, 1, Ha[2]); }
  if(S.typ === 'svans'){ oval(P, 2.6, 9.5 + yb, 1.9, 3.4, t => Ha[t]); P.px(4, 8 + yb, ROD[1]); }
  if(S.typ === 'knut') oval(P, 4.3, 3.2 + yb, 2.3, 2.3, t => Ha[t]);
  if(S.typ === 'lock'){ oval(P, 5.5, 5 + yb, 3, 3, t => Ha[t]); oval(P, 9, 2.8 + yb, 4.6, 2.4, t => Ha[t]); oval(P, 4.8, 9.5 + yb, 2.2, 2.4, t => Ha[t]); }
  // bålen
  P.rect(8, 12 + yb, 3, 2, H[2]); P.rect(6, 13 + yb, 5, 1, J[0]); P.rect(5, 14 + yb, 7, 9, J[1]); P.rect(5, 14 + yb, 1, 9, J[0]); P.rect(11, 14 + yb, 1, 9, J[2]); P.rect(5, 22 + yb, 7, 1, J[2]);
  if(S.forklade){ const R = ramp(S.forklade); P.rect(8, 15 + yb, 4, 10, R[1]); P.rect(8, 15 + yb, 4, 1, R[0]); P.rect(11, 16 + yb, 1, 9, R[2]); P.px(8, 14 + yb, R[2]); P.px(7, 19 + yb, R[2]); P.px(6, 19 + yb, R[2]); P.rect(9, 19 + yb, 2, 2, R[0]); }
  else { P.px(9, 16 + yb, J[2]); P.px(9, 19 + yb, J[2]); }
  // huvudet
  const M = S.mossa ? ramp(S.mossa) : null, Kp = S.keps ? ramp(S.keps) : null;
  oval(P, 9, 7.5 + yb, 5.2, 5.3, (t, nx, ny) => M && ny < -0.3 ? (ny > -0.5 ? M[0] : M[Math.min(3, t)]) : Kp && ny < -0.42 ? Kp[Math.min(3, t)] : nx < -0.2 - ny * 0.25 || ny < -0.52 ? Ha[Math.min(3, t)] : H[Math.min(2, t)]);
  if(M) oval(P, 9, 1.4 + yb, 1.7, 1.5, t => [0xffffff, 0xfff8ec, VITT[1], VITT[2]][t]);
  if(Kp){ P.rect(12, 5 + yb, 5, 1, Kp[2]); P.rect(12, 4 + yb, 4, 1, Kp[1]); }
  P.px(7, 8 + yb, H[1]); P.px(7, 9 + yb, H[2]); P.px(14, 9 + yb, H[1]);
  P.rect(11, 7 + yb, 2, 2, OGA); P.px(11, 7 + yb, 0xffffff); P.px(10, 10 + yb, mix(H[1], ROSA, 0.55)); P.px(11, 10 + yb, mix(H[1], ROSA, 0.55)); P.px(12, 11 + yb, 0xb85a4a); P.px(13, 11 + yb, 0xb85a4a);
  // närmaste armen (och skålen)
  const hand = (x, y) => { P.rect(Math.floor(x - 0.5), Math.floor(y), 2, 2, H[0]); P.px(Math.floor(x - 0.5) + 1, Math.floor(y) + 1, H[2]); };
  if(S.skal){ skalRit(P, 12, 17 + yb, ROD); }
  if(vink){ const e = [15.5 + (f & 1) * 0.8, 10 - (f & 1) * 1.5]; ben(P, [10, 15 + yb], e, 2, () => J[2]); P.px(10, 14 + yb, J[0]); hand(e[0] + 0.6, e[1] - 2.2); }
  else if(S.skal){ ben(P, [9, 15 + yb], [12.5, 18.5 + yb], 2, () => J[2]); hand(12.6, 18 + yb); }
  else { const hx = 8.5 + (walk ? [-2, 0, 2, 0][k] : 0); ben(P, [8.5, 15 + yb], [hx, 20.5 + yb], 2, () => J[2]); P.px(8, 14 + yb, J[0]); hand(hx, 20 + yb); }
}
const folkAnim = (anim, fi) => anim === 'walk' ? ['walk', (fi | 0) & 3] : anim === 'vinka' ? ['vinka', (fi | 0) & 1] : ['sta', 0];
export function agare(v, anim, fi){ const i = (((v | 0) % 8) + 8) % 8, [a, f] = folkAnim(anim, fi); return memo('ag' + i + a + f, () => { const P = Pix(18, 32); manniska(P, FOLK[i], a, f); return ut(P, [8.5, 31, 6, 1]); }); }
export function skotare(anim, fi){ const [a, f] = folkAnim(anim, fi); return memo('sko' + a + f, () => { const P = Pix(18, 32); manniska(P, SKOTARE, a, f); return ut(P, [8.5, 31, 6, 1]); }); }
// s7: domaren på hundutställningen: grått hår och marinblå kavaj
const DOMARE = { hud: 2, har: 0xc8c4c0, typ: 'kort', jacka: 0x2c4a7c, byxa: 0x3a3a4c };
export function domare(anim, fi){ const [a, f] = folkAnim(anim, fi); return memo('dom' + a + f, () => { const P = Pix(18, 32); manniska(P, DOMARE, a, f); return ut(P, [8.5, 31, 6, 1]); }); }

// s7: utställningsringen (w×h bildpunkter): ett randigt tält med vimplar, ett träräcke och en grön matta med vita
// repstolpar. Bakgrund, så ingen kontur. pall(): prispallen med 2, 1 och 3 (30 bildpunkter breda block).
const VIMPEL = [ROD[1], GUL[1], BLA[1], GRON[1], ROSA];
export function utstRing(w, h){ w = Math.max(60, w | 0); h = Math.max(50, h | 0); return memo('uring' + w + 'x' + h, () => { const P = Pix(w, h), V = 24;
  for(let y = 0; y < V; y++) for(let x = 0; x < w; x++){ const r = ((x + 3) >> 3) & 1; P.px(x, y, r ? (y < 1 ? VITT[1] : 0xfff4dc) : (y < 1 ? ROD[2] : x % 8 === 4 ? ROD[2] : ROD[1])); }
  for(let x = 0; x < w; x++){ const y = 3 + Math.round(Math.abs(((x % 24) - 12) / 12) * -3 + 3); P.px(x, y, TRA[3]); }
  for(let i = 0, x = 2; x + 5 < w; x += 8, i++){ const y0 = 3 + Math.round(Math.abs((((x + 2) % 24) - 12) / 12) * -3 + 3), c = VIMPEL[i % VIMPEL.length];
    for(let j = 0; j < 5; j++) P.rect(x + (j >> 1), y0 + 1 + j, 5 - (j >> 1) * 2, 1, j === 0 ? mix(c, 0xffffff, 0.35) : c); }
  P.rect(0, V - 3, w, 2, TRA[1]); P.rect(0, V - 3, w, 1, TRA[0]); P.rect(0, V - 1, w, 1, TRA[3]);
  for(let x = 4; x < w; x += 12) P.rect(x, V - 1, 2, 1, TRA[4]);
  const M = [0x86c04a, 0x6cac40, 0x58963a];
  for(let y = V; y < h; y++) for(let x = 0; x < w; x++) P.px(x, y, y === V ? 0x4c7a30 : ((x + y * 3) % 11 === 0 ? M[0] : (y - V) % 6 === 5 ? M[2] : M[1]));
  for(let x = 0; x < w; x++){ P.px(x, V + 5, 0xfff8ec); P.px(x, V + 6, VITT[2]); }
  for(let x = 3; x < w; x += 20){ P.rect(x, V + 1, 2, 9, 0xfff8ec); P.rect(x + 1, V + 2, 1, 8, VITT[2]); P.rect(x, V, 2, 1, ROD[1]); P.px(x + 2, V + 10, 0x3a5a28); P.px(x + 3, V + 10, 0x3a5a28); }
  return P.canvas(); }); }
const SIFFRA = { 1: ['.a.', 'aa.', '.a.', '.a.', 'aaa'], 2: ['aa.', '..a', '.a.', 'a..', 'aaa'], 3: ['aa.', '..a', '.a.', '..a', 'aa.'] };
export function pall(){ return memo('pall', () => { const P = Pix(96, 24);
  for(const [i, plats, hh] of [[0, 2, 16], [1, 1, 22], [2, 3, 12]]){ const x = i * 32, y = 24 - hh, R = TRA;
    P.rect(x, y, 32, hh, R[2]); P.rect(x, y, 32, 3, R[0]); P.rect(x, y + 3, 32, 1, R[1]); P.rect(x, y, 1, hh, R[1]); P.rect(x + 31, y, 1, hh, R[3]); P.rect(x, 23, 32, 1, R[4]);
    const fx = x + 10, fy = y + 5, F = Math.min(2, Math.floor((hh - 6) / 5)); P.rect(fx - 1, fy - 1, 3 * F + 8, Math.min(hh - 6, 5 * F + 2), PAPPER[0]);
    SIFFRA[plats].forEach((r, j) => { for(let k = 0; k < 3; k++) if(r[k] === 'a') P.rect(fx + 3 + k * F, fy + j * F, F, F, plats === 1 ? GUL[2] : plats === 2 ? STAL[3] : 0xb4702e); }); }
  P.kontur(); return P.canvas(); }); }

// s10: kvällspromenaden på stranden. Spelaren (samma keps och förkläde som porträttet), himlen i solnedgång i platta
// band, havet med solens spegling och skum som rör sig, sanden som en ruta på 64 bildpunkter som upprepas när stranden
// rullar förbi, och sakerna hundarna hittar (pinne, snäcka, sjöstjärna). Himmel, hav och sand är mark: ingen kontur.
const SPELAREN = { hud: 0, har: 0x9a6a3e, typ: 'kort', jacka: 0xf4e4c4, byxa: 0x4a6a9c, keps: 0xb4502e, forklade: 0x67a63e };
export function spelare(anim, fi){ const [a, f] = folkAnim(anim, fi); return memo('spl' + a + f, () => { const P = Pix(18, 32); manniska(P, SPELAREN, a, f); return ut(P, [8.5, 31, 6, 1]); }); }
// var handen sitter (bildpunkter i figuren), för kopplet
export const spelareHand = (anim, fi) => { const k = (fi | 0) & 3, w = anim === 'walk'; return [8.5 + (w ? [-2, 0, 2, 0][k] : 0), 20.5 + (w && !(k & 1) ? 1 : 0)]; };
const HIMMEL = [0x6a5aa0, 0x8a5c9c, 0xb8648e, 0xe0786c, 0xf29a58, 0xf8bc6c, 0xffd88c];
export function himmel(w, h){ w = Math.max(16, w | 0); h = Math.max(16, h | 0); return memo('himmel' + w + 'x' + h, () => { const P = Pix(w, h), n = HIMMEL.length, sx = Math.round(w * 0.68);
  for(let y = 0; y < h; y++){ const b = Math.min(n - 1, Math.floor((y / h) ** 0.8 * n)); P.rect(0, y, w, 1, HIMMEL[b]); }
  for(let y = h - 12; y < h; y++) for(let x = sx - 12; x <= sx + 12; x++){ const d = Math.hypot(x + 0.5 - sx, y + 0.5 - h - 2); if(d <= 11) P.px(x, y, d < 9 ? (x < sx - 3 && y < h - 7 ? 0xfff6c8 : 0xffe89c) : 0xfcd070); }
  for(const [cx, cy, l] of [[0.18, 0.3, 22], [0.5, 0.18, 16], [0.86, 0.42, 18]]){ const x0 = Math.round(w * cx), y0 = Math.round(h * cy);
    P.rect(x0, y0, l, 2, 0xf6b0a0); P.rect(x0 + 3, y0 - 1, l - 8, 1, 0xffd0bc); P.rect(x0 - 3, y0 + 2, l + 4, 1, 0xd8889a); }
  for(const [x, y] of [[0.08, 0.08], [0.3, 0.05], [0.42, 0.12], [0.7, 0.07], [0.94, 0.14]]) P.px(Math.round(w * x), Math.round(h * y), 0xfff8ec);
  return P.canvas(); }); }
const HAV = [0x9ac4e4, 0x6a9cd0, 0x4a78b4, 0x34589a];
export function hav(w, h, fi){ w = Math.max(16, w | 0); h = Math.max(12, h | 0); const f = (fi | 0) & 1; return memo('hav' + w + 'x' + h + f, () => { const P = Pix(w, h), sx = Math.round(w * 0.68);
  for(let y = 0; y < h; y++) P.rect(0, y, w, 1, y < 2 ? HAV[0] : y < h * 0.4 ? HAV[1] : y < h * 0.75 ? HAV[2] : HAV[3]);
  for(let i = 0; i < w * h / 40; i++){ const x = (hash(i, 3, 5) * w) | 0, y = 2 + ((hash(i, 4, 5) * (h - 8)) | 0), l = 2 + ((hash(i, 6, 5) * 4) | 0); P.rect(x + (f ? 1 : 0), y, l, 1, y < h * 0.4 ? HAV[0] : HAV[1]); }
  for(let y = 1, i = 0; y < h - 6; y += 2, i++){ const l = Math.max(2, 14 - i * 1.4 + ((i + f) & 1) * 2); P.rect(Math.round(sx - l / 2), y, Math.round(l), 1, i < 3 ? 0xfff0a0 : 0xf8c870); }
  for(let x = 0; x < w; x++){ const y = h - 4 + Math.round(Math.sin((x + f * 5) * 0.4) * 1.2); P.rect(x, y, 1, h - y, 0xfff8ec); P.px(x, y - 1, VITT[1]); }
  return P.canvas(); }); }
export function sandRemsa(h){ h = Math.max(8, h | 0); return memo('sandr' + h, () => { const P = Pix(64, h);
  for(let y = 0; y < h; y++) P.rect(0, y, 64, 1, y < 4 ? SAND[2] : SAND[1]);
  for(let i = 0; i < 64 * h / 18; i++){ const x = (hash(i, 9, 2) * 64) | 0, y = 4 + ((hash(i, 8, 2) * (h - 4)) | 0), t = hash(i, 7, 2); P.px(x, y, t < 0.5 ? SAND[0] : SAND[2]); if(t > 0.85 && x < 63) P.px(x + 1, y, SAND[2]); }
  for(let x = 0; x < 64; x += 2) P.px(x + ((x >> 1) & 1), 4, SAND[1]);
  return P.canvas(); }); }
const STRANDSAK = {
  pinne: ['.........uT', '......uTTt.', '..uTTTTt...', 'uTUt.......', 'Tt.........'],
  snacka: ['...DDD...', '.DPDDDd..', 'DPDdDdDd.', 'DDdDdDdd.', '.DdDdDd..', '..dddd...', '...nn....'],
  stjarna: ['....O....', '....O....', '...OOo...', 'OOOOOOOOo', '.oOOOOoo.', '..OOOOo..', '.OOo.OOo.', '.Oo...oo.'],
};
export function strandSak(id){ return memo('ssak' + id, () => { const k = STRANDSAK[id] || STRANDSAK.pinne, P = Pix(k[0].length + 2, k.length + 3); karta(P, 1, 1, k);
  return ut(P, [(k[0].length + 1) / 2, k.length + 1, (k[0].length + 1) / 2, 1]); }); }
// spelarens figur: glad person med rödbrun keps och grönt förkläde med en tass på
export function agarePortratt(){ return memo('agp', () => { const P = Pix(24, 24), F = Pix(24, 24), K = PAPPER, H = PAL.hud[0], Kp = [0xd87048, 0xb4502e, 0x8c3a24], HAR = [0xc88c54, 0x9a6a3e, 0x74482c], Fk = [0x9ad070, 0x67a63e, 0x4c8a36];
  P.ellips(11.5, 11.5, 11, 11, K[4]); P.ellips(11.5, 11.5, 10, 10, K[1]); P.ellips(11, 11, 9, 9, K[0]); for(let x = 5; x < 19; x++) P.px(x, 21, K[2]);
  F.rect(4, 19, 16, 5, 0xfff8ec); F.rect(4, 19, 2, 5, VITT[1]); F.rect(18, 19, 2, 5, VITT[2]); F.rect(8, 19, 8, 5, Fk[1]); F.rect(8, 19, 8, 1, Fk[0]); F.rect(15, 20, 1, 4, Fk[2]); F.px(8, 18, Fk[2]); F.px(15, 18, Fk[2]);
  karta(F, 10, 20, ['a.a.', '.aa.', 'aaaa'], { a: 0xfff8ec });
  F.rect(6, 10, 2, 6, HAR[1]); F.rect(16, 10, 2, 6, HAR[2]); F.px(6, 16, HAR[2]);
  oval(F, 12, 12.5, 5.6, 5.6, t => H[Math.min(2, t)]); F.rect(10, 18, 4, 1, H[2]);
  F.rect(9, 11, 2, 3, OGA); F.px(9, 11, 0xffffff); F.rect(13, 11, 2, 3, OGA); F.px(13, 11, 0xffffff); F.rect(7, 14, 2, 1, mix(H[1], ROSA, 0.6)); F.rect(15, 14, 2, 1, mix(H[1], ROSA, 0.6));
  F.rect(11, 15, 2, 1, 0xb85a4a); F.px(10, 14, 0xb85a4a); F.px(13, 14, 0xb85a4a); F.px(12, 13, H[2]);
  for(let y = 2; y < 9; y++) for(let x = 4; x < 20; x++){ const d = ((x + 0.5 - 12) / 7) ** 2 + ((y + 0.5 - 9) / 6.6) ** 2; if(d <= 1) F.px(x, y, (x - 12) + (y - 9) * 1.4 < -7 ? Kp[0] : x > 16 ? Kp[2] : Kp[1]); }
  F.rect(5, 8, 15, 1, Kp[1]); F.rect(5, 9, 15, 1, Kp[2]); F.rect(4, 9, 2, 1, Kp[2]); F.rect(11, 2, 2, 1, Kp[0]); karta(F, 10, 4, ['a.a.', '.aa.', 'aaaa'], { a: 0xfff0d0 });
  F.kontur(); for(let y = 0; y < 24; y++) for(let x = 0; x < 24; x++){ const c = F.get(x, y); if(c >= 0 && (x - 11.5) ** 2 + (y - 11.5) ** 2 <= 10.6 ** 2) P.px(x, y, c); }
  return P.canvas(); }); }

// =====================================================================================================================
// SMÅ SAKER I DAGISET
// =====================================================================================================================
const GLYF = {
  mat: ['..........', '....TT....', '...TUTt...', '..TTTTTT..', 'RRRRRRRRRR', 'PRRRRRRRRr', '.RRRRRRRr.', '.RRWRRRRr.', '..rrrrrr..'],
  lek: ['..........', '...FFFF...', '..FFFFWE..', '.FFFFWEEE.', '.FFFWEEEE.', '.FWWEEEEe.', '.WEEEEEEe.', '..EEEEee..', '...eeee...'],
  bad: ['..........', '..AAA.....', '.AWAaA....', '.AAAaA.AA.', '.AaaA.AWAa', '..AA..AAaa', '...AA..aa.', '..AWAa....', '..AAaa....', '...aa.....'],
  sov: ['..........', '...YYY....', '..YYG.....', '.YYG....Y.', '.YYG...YYY', '.YYG....Y.', '.YYYG.....', '..YYYYYG..', '...GGGG...'],
  fon: ['..........', '.RRRRRR...', 'PRRRRRRSS.', 'RRRRRRRSs.', '.rrRRrr...', '...RR.....', '...RR..C..', '...Rr.C.C.', '...rr.....'],
  spring: ['..........', '.W......W.', '.R......R.', '.WRRWWRRW.', '.W......W.', '.WBBWWBBW.', '.W......W.', '.W......W.', 'vWv....vWv'],
  sim: ['..........', '...RRWWR..', '..RRWWWRR.', '.WWR...RWW', '.WW.....WW', '.RR.....RR', '.RRW...WRr', '..WWRRRWw.', '...wRRrw..'],
  vet: ['..........', '......HH..', '.....HHHh.', '....HNNHh.', '...HNWNHh.', '..HNWNHh..', '.HHNNHh...', '.HHHHh....', '..hhh.....'],
  godis: ['..........', '..........', '.UU....UU.', '.UUT..UUT.', '.UUUUUUUT.', '.TUUUUUTt.', '.UTt..UTt.', '.Tt....tt.'],
  hjarta: ['..........', '.RR...RR..', 'RPRR.RRRR.', 'RPRRRRRRR.', 'RRRRRRRRr.', '.RRRRRRr..', '..RRRRr...', '...RRr....', '....r.....'],
  utrop: ['....RR....', '....RR....', '....RR....', '....RR....', '....RR....', '....rr....', '..........', '....RR....', '....rr....'],
  // s3: favoritleksaken i bubblan när hunden vill leka (lek_boll = lek)
  lek_rep: ['..........', '.BB.......', 'BCBB......', 'BBBbW.....', '.bbWBW....', '....WBWB..', '.....BWCB.', '......BBBb', '.......bb.'],
  lek_anka: ['..........', '.....GG...', '....GYGG..', '....GKGOO.', '.G..GGGoo.', 'GYG.GGGg..', 'GYGGGGGGg.', '.GGGGGGGg.', '..gggggg..'],
  lek_ben: ['..........', '..........', '.vv....vv.', 'vWWv..vWWv', 'vWWWWWWWwv', 'vWwwwwwwwv', 'vwwv..vwwv', '.vv....vv.', '..........'],
  las: ['...SSSS...', '..S....S..', '..S....s..', '.GGGGGGGG.', '.GYGGGGGg.', '.GGGKKGGg.', '.GGGKKGGg.', '.GGGGGGGg.', '.gggggggg.'],
};
GLYF.lek_boll = GLYF.lek;
export const bubblaNamn = Object.keys(GLYF);
export function bubbla(namn, arg){ return memo('bub' + namn + (arg ? 1 : 0), () => { const P = Pix(18, 18), k = arg ? ROD[1] : undefined;
  platta(P, 2, 1, 14, 12, [0xfffaec, 0xfff8ec, VITT[1]], k); P.rect(3, 12, 12, 1, arg ? ROD[1] : VITT[2]); P.rect(7, 13, 4, 1, arg ? ROD[1] : 0xfff8ec); P.rect(8, 13, 2, 1, 0xfff8ec); P.rect(8, 14, 2, 1, arg ? ROD[1] : 0xfff8ec); if(!arg) P.px(8, 15, VITT[1]);
  karta(P, 4, 2, GLYF[namn] || GLYF.utrop); return ut(P); }); }
// m13: en liten röd lapp «+1» på bubblans hörn när hunden vill fler saker efter den här
const SIFFROR = { '+': ['...', '.a.', 'aaa', '.a.', '...'], 1: ['.a.', 'aa.', '.a.', '.a.', 'aaa'], 2: ['aa.', '..a', '.a.', 'a..', 'aaa'], 3: ['aa.', '..a', '.a.', '..a', 'aa.'] };
export function bubblaFler(n){ n = kl(n | 0, 1, 3); return memo('bubf' + n, () => { const P = Pix(11, 9);
  platta(P, 1, 1, 9, 7, [ROD[0], ROD[1], ROD[2]]); karta(P, 2, 2, SIFFROR['+'], { a: 0xfff8ec }); karta(P, 6, 2, SIFFROR[n], { a: 0xfff8ec }); return ut(P); }); }
export function skum(fi){ const f = (fi | 0) & 3; return memo('skum' + f, () => { const P = Pix(24, 10);
  for(let i = 0; i < 7; i++){ const x = 3 + i * 3 + ((i + f) & 1), y = 6 - ((i * 2 + f) % 3), r = (i + f) % 3 === 0 ? 2 : 1; P.ellips(x, y, r + 1, r, 0xffffff); P.px(x + 1, y + (r > 1 ? 1 : 0), 0xd0ecf8); }
  P.px(4 + f * 5, 1, 0xffffff); P.px(18 - f * 3, 2 - (f & 1), 0xd0ecf8); return ut(P); }); }
export function droppar(fi){ const f = (fi | 0) & 3; return memo('drop' + f, () => { const P = Pix(24, 14);
  for(let i = 0; i < 9; i++){ const a = rad(i * 22 + 4 + (f & 1) * 9), d = 3 + f * 2.4 + (i % 3), x = 12 + Math.cos(a) * d * 1.25, y = 12 - Math.sin(a) * d; if(f === 3 && i % 2) continue; P.px(x, y, VATTEN[0]); P.px(x, y + 1, VATTEN[1]); if(i % 3 === 0) P.px(x + (x < 12 ? -1 : 1), y, 0xffffff); }
  return P.canvas(); }); }
export function zzz(fi){ const f = (fi | 0) & 3; return memo('zzz' + f, () => { const P = Pix(10, 12), s = ['BBB', '.B.', 'BBB'], b = ['BBBB', '..B.', '.B..', 'BBBB'];
  if(f < 2) karta(P, 1 + f, 8 - f * 2, s); else { karta(P, 4 + (f - 2), 3 - (f - 2) * 2, b); karta(P, 1 + (f - 2), 8 - (f - 2) * 2, s); } return ut(P); }); }
export function boll(fi){ const f = (fi | 0) & 3; return memo('boll' + f, () => { const P = Pix(6, 6); bollRit(P, 1, 1, [0xe8f060, 0xc0d840, 0x90a830]); P.px(3, 2, 0xc0d840);
  for(const [x, y] of [[[2, 1], [1, 2]], [[3, 1], [4, 2]], [[4, 3], [3, 4]], [[1, 3], [2, 4]]][f]) P.px(x, y, 0xfff8ec); return ut(P); }); }
// s3: favoritleksakerna på rastgårdens platser (och på hundbokens kort): bollen, repet, gummiankan och tuggbenet.
// Bollen har fyra bilder (den rullar), de andra en. Ljuset uppifrån vänster, kontur via ut().
const LEKKARTA = {
  rep: ['.BB.......BB.', 'BCBb.....BCBb', 'BBBWBWBWBWBBb', 'bBbBWBWBWBbBb', '.bb.......bb.'],
  anka: ['....YGg.', '....GKGO', 'Y...GGgo', 'YG.GGGg.', 'GGGGGGg.', '.ggggg..'],
  ben: ['WW.....Ww', 'WWWWWWWWw', 'wwwwwwwwv', 'wv.....vv'],
};
export const LEKNAMN = ['boll', ...Object.keys(LEKKARTA)];
export function leksak(id, fi){ if(!LEKKARTA[id]) return boll(fi); return memo('lek' + id, () => { const k = LEKKARTA[id], P = Pix(k[0].length + 2, k.length + 2); karta(P, 1, 1, k); return ut(P); }); }
export function luft(fi){ const f = (fi | 0) & 3; return memo('luft' + f, () => { const P = Pix(14, 10);
  for(let i = 0; i < 3; i++){ const y = 1 + i * 3 + ((f + i) & 1), x = (f * 3 + i * 4) % 9; P.rect(x, y, 4, 1, 0xffffff, 0.9); P.px(x + 4, y, 0xd0ecf8, 0.8); P.px(x - 1, y, 0xd0ecf8, 0.6); } return P.canvas(); }); }
export function godisBen(){ return memo('gben', () => { const P = Pix(10, 6); karta(P, 1, 1, ['UT....UT', 'UUUUUUUT', 'TTTTTTTt', 'Tt....Tt']); return ut(P); }); }
export function tassavtryck(){ return memo('tassav', () => { const P = Pix(5, 5); ['.a.a.', 'a...a', '.aaa.', 'aaaaa', '.aaa.'].forEach((r, j) => { for(let i = 0; i < 5; i++) if(r[i] === 'a') P.px(i, j, 0x5a3a28, 0.4); }); return P.canvas(); }); }
export function ring(b){ b = Math.max(8, b | 0); return memo('ring' + b, () => { const P = Pix(b, 5), cx = (b - 1) / 2;
  for(let x = 0; x < b; x++){ const nx = (x - cx) / (b / 2 - 0.5), h = Math.sqrt(Math.max(0, 1 - nx * nx)) * 2, y0 = Math.round(2 - h), y1 = Math.round(2 + h); P.px(x, y0, GUL[0]); P.px(x, y1, GUL[1]); if(Math.abs(nx) > 0.9) for(let y = y0; y <= y1; y++) P.px(x, y, GUL[1]); }
  return P.canvas(); }); }

// =====================================================================================================================
// GRÄNSSNITTET (Drömgårdens pergament och trä)
// =====================================================================================================================
const FARG = { rod: ROD, gron: GRON, gul: GUL, bla: BLA, gra: [STAL[1], STAL[2], STAL[3], STAL[4]], vit: [0xffffff, 0xfff8ec, 0xd8c8ac, 0x9c7a48], brun: [TRA[0], TRA[1], TRA[3], TRA[4]] };
export function panel(w, h, typ){ return memo('pa' + typ + w + 'x' + h, () => { const P = Pix(w, h);
  if(typ === 'mork'){ platta(P, 0, 0, w, h, [0x5e4a4c, 0x3e2e30, 0x302224], 0x241a1c); return P.canvas(); }
  if(typ === 'gron'){ platta(P, 0, 0, w, h, [GRON[0], GRON[1], GRON[2]], GRON[3]); for(const [x, y] of [[3, h >> 1], [w - 4, h >> 1]]) P.px(x, y, 0xfff8ec); return P.canvas(); }
  if(typ === 'tra'){ platta(P, 0, 0, w, h, [TRA[0], TRA[1], TRA[2]], TRA[4]); for(let y = 5; y < h - 3; y += 5) for(let x = 2; x < w - 2; x++) if(hash(x >> 3, y, 3) < 0.5) P.px(x, y, TRA[2]);
    P.rect(1, 2, 1, h - 4, TRA[0]); P.rect(w - 2, 2, 1, h - 4, TRA[3]); for(const [x, y] of [[3, 3], [w - 4, 3], [3, h - 4], [w - 4, h - 4]]){ P.px(x, y, STAL[1]); P.px(x, y + 1, TRA[4]); } return P.canvas(); }
  const K = PAPPER; platta(P, 0, 0, w, h, [0xfffaec, K[0], K[2]], K[4]); P.rect(w - 2, 2, 1, h - 4, K[1]);
  if(w >= 24 && h >= 24){ P.ram(3, 3, w - 6, h - 6, K[2]); for(const [sx, sy] of [[0, 0], [1, 0], [0, 1], [1, 1]]){ const x = sx ? w - 4 : 3, y = sy ? h - 4 : 3, dx = sx ? -1 : 1, dy = sy ? -1 : 1;
      P.px(x, y, K[0]); P.px(x + dx, y + dy, K[3]); P.px(x + dx * 2, y, K[3]); P.px(x, y + dy * 2, K[3]); P.px(x + dx * 2, y + dy * 2, K[2]); } }
  return P.canvas(); }); }
export function rundKnapp(d, farg, nere){ return memo('rk' + d + farg + (nere ? 1 : 0), () => { const P = Pix(d, d), F = FARG[farg] || FARG.gron, lip = d >= 14 ? 2 : 1, r = (d - lip) / 2, cx = (d - 1) / 2;
  const skiva = (oy, fyll) => { const cy = r - 0.5 + oy; for(let y = 0; y < d; y++) for(let x = 0; x < d; x++){ const q = Math.hypot(x - cx, y - cy); if(q > r + 0.1) continue;
    if(!fyll){ P.px(x, y, F[3]); continue; }
    const kant = q > r - 1, ljus = q > r - 2.4 && !kant && (x - cx) + (y - cy) < -r * 0.5, sk = q > r - 2.4 && !kant && (x - cx) + (y - cy) > r * 0.7;
    P.px(x, y, kant ? F[3] : ljus ? F[0] : sk ? F[2] : F[1]); } };
  if(!nere){ skiva(lip, false); skiva(0, true); } else skiva(lip, true);
  return P.canvas(); }); }
export function knapp(w, h, farg, nere){ return memo('kn' + w + 'x' + h + farg + (nere ? 1 : 0), () => { const P = Pix(w, h), F = FARG[farg] || FARG.gron, lip = h >= 12 ? 2 : 1;
  if(!nere){ platta(P, 0, lip, w, h - lip, [F[3], F[3], F[3]]); P.px(1, h - 1, F[3]); }
  platta(P, 0, nere ? lip : 0, w, h - lip, [F[0], F[1], F[2]], F[3]);
  const y0 = nere ? lip : 0; P.px(1, y0 + 1, F[3]); P.px(w - 2, y0 + 1, F[3]); P.px(1, y0 + h - lip - 2, F[3]); P.px(w - 2, y0 + h - lip - 2, F[3]);
  return P.canvas(); }); }
export function flik(w, h, aktiv){ return memo('fl' + w + 'x' + h + (aktiv ? 1 : 0), () => { const P = Pix(w, h), K = PAPPER, y0 = aktiv ? 0 : 2, c = aktiv ? [0xfffaec, K[0], K[0]] : [K[1], K[2], K[3]];
  for(let y = y0; y < h; y++) for(let x = 0; x < w; x++){ if(y === y0 && (x === 0 || x === w - 1)) continue; const kant = x === 0 || x === w - 1 || y === y0 || (y === y0 + 1 && (x === 1 || x === w - 2)) || (!aktiv && y === h - 1);
    P.px(x, y, kant ? K[4] : y === y0 + 1 ? c[0] : c[1]); }
  if(aktiv) P.rect(2, y0 + 2, w - 4, 2, ROD[1]);
  return P.canvas(); }); }
export function prick(){ return memo('prick', () => { const P = Pix(7, 7); P.ellips(3, 3, 3, 3, ROD[3]); P.ellips(3, 3, 2, 2, ROD[1]); P.px(2, 2, ROD[0]); P.px(4, 4, ROD[2]); return P.canvas(); }); }
const css = c => '#' + c.toString(16).padStart(6, '0');
export function matare(g, x, y, w, h, andel, farg){ const F = FARG[farg] || FARG.gron, a = Math.max(0, Math.min(1, andel || 0));
  x = Math.round(x / 2) * 2; y = Math.round(y / 2) * 2; w = Math.round(w / 2) * 2; h = Math.round(h / 2) * 2;
  g.fillStyle = css(TRA[4]); g.fillRect(x + 2, y, w - 4, h); g.fillRect(x, y + 2, w, h - 4);
  g.fillStyle = '#8a6a4c'; g.fillRect(x + 2, y + 2, w - 4, h - 4); g.fillStyle = '#74563c'; g.fillRect(x + 2, y + 2, w - 4, 2);
  const fw = Math.round((w - 4) * a / 2) * 2; if(fw <= 0) return;
  g.fillStyle = css(F[1]); g.fillRect(x + 2, y + 2, fw, h - 4); g.fillStyle = css(F[0]); g.fillRect(x + 2, y + 2, fw, 2);
  if(h >= 10){ g.fillStyle = css(F[2]); g.fillRect(x + 2, y + h - 4, fw, 2); } }
export function bricka(w, h){ return memo('br' + w + 'x' + h, () => { const P = Pix(w, h);
  for(let y = 4; y < h; y++) for(let x = 0; x < w; x++){ const n = (y - 4) % 9, m = (x + ((y - 4) / 9 | 0) * 13) % 37; let c = n === 8 ? TRA[4] : n === 0 ? TRA[2] : m === 0 ? TRA[4] : TRA[3]; if(y < 6) c = mul(c, 0.85); P.px(x, y, c); }
  P.rect(0, 0, w, 1, TRA[0]); P.rect(0, 1, w, 2, TRA[1]); P.rect(0, 3, w, 1, TRA[4]); for(let x = 11; x < w; x += 24){ P.px(x, 1, STAL[1]); P.px(x, 2, TRA[3]); }
  return P.canvas(); }); }
export function skylt(w, h){ return memo('sk' + w + 'x' + h, () => { const P = Pix(w, h), kx = Math.max(6, Math.round(w * 0.14));
  platta(P, 0, 3, w, h - 3, [TRA[0], TRA[1], TRA[2]], TRA[4]); for(let y = 8; y < h - 3; y += 6) for(let x = 2; x < w - 2; x++) if(hash(x >> 3, y, 7) < 0.55) P.px(x, y, TRA[2]);
  P.rect(1, 5, 1, h - 7, TRA[0]); P.rect(w - 2, 5, 1, h - 7, TRA[3]); P.rect(2, h - 3, w - 4, 1, TRA[3]);
  for(const x of [kx, w - kx - 3]){ P.rect(x, 0, 3, 1, STAL[1]); P.rect(x, 1, 1, 4, STAL[2]); P.rect(x + 2, 1, 1, 4, STAL[3]); P.rect(x, 5, 3, 2, STAL[3]); P.px(x + 1, 5, STAL[0]); P.px(x, 0, STAL[0]); }
  for(const [x, y] of [[3, 6], [w - 4, 6], [3, h - 5], [w - 4, h - 5]]){ P.px(x, y, STAL[1]); P.px(x, y + 1, TRA[4]); }
  return P.canvas(); }); }

// ---------- ikonerna 16×16 ----------
const HUDR = PAL.hud[0], BLAR = R3(BLA), RODR = R3(ROD), GULR = R3(GUL), BRUN = [TRA[1], TRA[2], TRA[4]];
function kors(P, x, y, s, R){ const a = Math.round(s * 0.3), b = s - 2 * a;
  P.rect(x + a, y, b, s, R[1]); P.rect(x, y + a, s, b, R[1]);
  P.rect(x + a, y, b, 1, R[0]); P.rect(x + a, y, 1, a, R[0]); P.rect(x, y + a, a, 1, R[0]); P.rect(x, y + a, 1, b, R[0]);
  P.rect(x + a, y + s - 1, b, 1, R[2]); P.rect(x + s - 1, y + a, 1, b, R[2]); P.rect(x + a + b - 1, y + a + b, 1, a, R[2]); P.rect(x + a + b, y + a + b - 1, a, 1, R[2]); }
const TROJA_IK = ['...BBB..BBB...', '..BBBBCCBBBB..', '.BBBBBBBBBBBB.', 'BBBBBBBBBBBBBb', 'BBbBBBBBBBbBBb', 'CC.BWWWWWWb.Cc', '...BBBBBBBb...', '...BWWWWWWb...', '...BBBBBBBb...', '...BBBBBBBb...', '...CCCCCCCc...'];
const LUVA_IK = ['................', '...........WW...', '..........WwwW..', '.........rRWwv..', '........RRRr....', '.......RRRRr....', '......PRRRRr....', '.....PRRRRRRr...', '....PRRRRRRRr...', '...PRRRRRRRRRr..', '...RRRRRRRRRRq..', '..WWWWWWWWWWWWw.', '..WWWWWWWWWWWWw.', '..wvvvvvvvvvvvv.'];
const HDUK_IK = ['................', '...RRRRRRRRRR...', '..RReRRReRRReR..', '..RRrrrrrrrrRr..', '..RRr......RRr..', '..RRrr....rRRr..', '...RRRRRRRRRr...', '....RReRRRRr....', '....RRRr........', '....eeef........', '....RRRr........', '....RRRr........', '....eeef........', '....RRRr........', '....W.W.........'];
const IK = {
  mynt: P => { rnd(P, 8, 8, 6, 6, GULR); P.rect(6, 5, 4, 1, GUL[0]); P.rect(5, 6, 2, 5, GUL[0]); P.rect(9, 6, 2, 5, GUL[0]); P.px(5, 11, GUL[2]); P.px(10, 11, GUL[2]); P.px(12, 10, GUL[3]); },
  stjarna: P => karta(P, 0, 0, ['................', '.......GG.......', '.......YG.......', '......YYGG......', '......YYGG......', '.YYYYYYYGGGGGGG.', '..YYYYYYGGGGGg..', '...YYYYYGGGGg...', '....YYYYGGGg....', '....YYYYGGGg....', '...YYYYGGGGGg...', '...YYYG..GGGg...', '..YYG......Ggg..', '..Y..........g..']),
  hjarta: P => { P.ellips(5, 6, 3, 3, ROD[1]); P.ellips(11, 6, 3, 3, ROD[1]); for(let i = 0; i < 7; i++) P.rect(2 + i, 7 + i, 13 - 2 * i, 1, ROD[1]); P.rect(4, 4, 2, 2, ROD[0]); P.px(3, 6, ROD[0]); P.linje(13, 8, 8, 13, ROD[2]); P.px(14, 7, ROD[2]); },
  meny: P => { for(const y of [3, 7, 11]){ P.rect(2, y, 12, 3, TRA[3]); P.rect(2, y, 12, 1, TRA[2]); P.rect(2, y + 2, 12, 1, TRA[4]); } },
  stang: P => { for(let i = 0; i < 9; i++){ P.rect(3 + i, 3 + i, 2, 2, ROD[1]); P.rect(11 - i, 3 + i, 2, 2, ROD[1]); } P.px(3, 3, ROD[0]); P.px(12, 3, ROD[0]); P.px(12, 12, ROD[2]); P.px(4, 12, ROD[2]); },
  ok: P => { for(let i = 0; i < 4; i++) P.rect(2 + i, 8 + i, 2, 3, GRON[1]); for(let i = 0; i < 8; i++) P.rect(6 + i, 11 - i, 2, 3, GRON[1]); P.px(2, 8, GRON[0]); P.px(13, 4, GRON[0]); P.px(6, 13, GRON[2]); P.px(7, 13, GRON[2]); },
  las: P => { P.rect(5, 2, 6, 2, STAL[1]); P.rect(4, 3, 2, 5, STAL[1]); P.rect(10, 3, 2, 5, STAL[2]); P.px(5, 2, STAL[0]); bx(P, 3, 7, 10, 8, GULR); P.rect(7, 9, 2, 2, MORK); P.rect(7, 11, 2, 2, GUL[3]); },
  gava: P => { bx(P, 2, 7, 12, 7, RODR); bx(P, 1, 4, 14, 3, RODR); P.rect(7, 4, 2, 10, GUL[1]); P.rect(7, 4, 1, 10, GUL[0]); P.rect(4, 2, 3, 2, GUL[1]); P.rect(9, 2, 3, 2, GUL[1]); P.px(5, 1, GUL[0]); P.px(10, 1, GUL[1]); P.rect(7, 3, 2, 1, GUL[2]); },
  uppdrag: P => { bx(P, 2, 2, 12, 13, TR); P.rect(3, 4, 10, 10, 0xfff8ec); bx(P, 6, 1, 4, 3, R3(STAL)); for(let k = 0; k < 3; k++){ P.rect(7, 6 + k * 3, 5, 1, VITT[2]); P.px(4, 6 + k * 3, k < 2 ? GRON[1] : VITT[2]); P.px(5, 5 + k * 3, k < 2 ? GRON[1] : VITT[2]); } },
  kompisar: P => { rnd(P, 5, 9, 3, 3, HUDR); P.rect(2, 6, 7, 2, 0xb87a48); rnd(P, 11, 9, 3, 3, PAL.hud[3]); P.rect(8, 6, 7, 2, MORK); P.rect(2, 13, 6, 2, ROD[1]); P.rect(9, 13, 6, 2, BLA[1]); P.px(7, 2, ROD[1]); P.px(9, 2, ROD[1]); P.rect(7, 3, 3, 1, ROD[1]); P.px(8, 4, ROD[1]); P.px(4, 9, MORK); P.px(6, 9, MORK); P.px(10, 9, MORK); P.px(12, 9, MORK); },
  butik: P => { for(let i = 0; i < 14; i++){ P.rect(1 + i, 3, 1, 4, (i >> 1) & 1 ? 0xfff8ec : ROD[1]); P.px(1 + i, 7, (i >> 1) & 1 ? VITT[2] : ROD[2]); } P.rect(1, 2, 14, 1, ROD[0]); bx(P, 2, 8, 12, 6, TR); P.rect(4, 9, 4, 3, VATTEN[0]); P.rect(10, 9, 3, 5, TRA[3]); P.px(5, 10, GUL[1]); },
  bygg: P => karta(P, 0, 0, ['................', '......SSSSSS....', '.....ZSSSSSSs...', '.....ZSSSSSSs...', '.....ZSSssSSs...', '......sTT..ss...', '......TUt.......', '.....TUt........', '....TUt.........', '...TUt..........', '..TUt...........', '.TUt............', '.Ut.............']),
  klocka: P => { P.ellips(8, 8, 6, 6, TRA[3]); P.ellips(8, 8, 5, 5, 0xfff8ec); P.ellips(7, 7, 4, 4, 0xffffff); P.rect(8, 4, 1, 5, MORK); P.rect(8, 8, 4, 1, ROD[1]); P.px(8, 3, TRA[3]); P.px(13, 8, TRA[3]); P.px(3, 8, TRA[3]); P.px(8, 13, TRA[3]); },
  ljud: P => karta(P, 0, 0, ['................', '........S.......', '.......SS...B...', '......SSS....B..', '..SSSSSSS..B.B..', '..SZSSSSS...B.B.', '..SZSSSSS.B.B.B.', '..SSSSSSS.B.B.B.', '..SSSSSSS...B.B.', '..sssSSSS..B.B..', '......SSS....B..', '.......SS...B...', '........s.......']),
  musik: P => karta(P, 0, 0, ['................', '......LLLLLLLL..', '......LLLLLLLL..', '......L......L..', '......L......L..', '......L......L..', '......L......L..', '......L......L..', '...LLLL...LLLL..', '..LLLLL..LLLLL..', '..LLLLL..LLLLL..', '...lll....lll...']),
  notis: P => karta(P, 0, 0, ['................', '.......GG.......', '......GGGG......', '.....GYGGGG.....', '....GYGGGGGg....', '....GYGGGGGg....', '....GYGGGGGg....', '...GYGGGGGGGg...', '...GYGGGGGGGg...', '..GGGGGGGGGGGg..', '..gggggggggggg..', '.......GG.......', '.......gg.......']),
  sprak: P => { rnd(P, 8, 8, 6, 6, BLAR); P.rect(4, 5, 4, 3, GRON[1]); P.rect(5, 8, 2, 2, GRON[1]); P.rect(10, 7, 3, 4, GRON[1]); P.px(9, 4, GRON[1]); P.px(10, 4, GRON[1]); P.px(4, 5, GRON[0]); P.px(11, 11, GRON[2]); },
  guide: P => { rnd(P, 8, 8, 6, 6, BLAR); karta(P, 5, 4, ['.WWWW.', 'WW..WW', '....WW', '...WW.', '..WW..', '......', '..WW..', '..WW..']); },
  fler: P => { bx(P, 2, 2, 5, 5, RODR); bx(P, 9, 2, 5, 5, GULR); bx(P, 2, 9, 5, 5, R3(GRON)); bx(P, 9, 9, 5, 5, BLAR); },
  dela: P => karta(P, 0, 0, ['................', '.......BB.......', '......BBBB......', '.....BBBBBB.....', '....BB.BB.BB....', '.......BB.......', '.......BB.......', '..BB...BB...BB..', '..BB...BB...BB..', '..BB........BB..', '..BB........BB..', '..BB........BB..', '..BBBBBBBBBBBB..', '..bbbbbbbbbbbb..']),
  betyg: P => { rnd(P, 8, 8, 6, 6, BLAR); P.rect(7, 4, 2, 9, GUL[1]); P.rect(4, 7, 8, 2, GUL[1]); P.rect(6, 6, 4, 4, GUL[0]); P.px(5, 11, GUL[1]); P.px(10, 11, GUL[2]); P.px(6, 10, GUL[1]); P.px(9, 10, GUL[1]); },
  aterstall: P => karta(P, 0, 0, ['................', '......BBBB......', '....BBBBBBBB.B..', '...BBB....BBBB..', '..BBB......BBB..', '..BB.....BBBBB..', '..BB............', '..BB............', '..BB........BB..', '..BBB......BBB..', '...BBB....BBB...', '....BBBBBBBB....', '......BBBB......']),
  info: P => { rnd(P, 8, 8, 6, 6, [PAPPER[0], PAPPER[1], PAPPER[3]]); P.rect(7, 4, 2, 2, TRA[3]); P.rect(7, 7, 2, 5, TRA[3]); P.px(6, 7, TRA[3]); P.rect(6, 12, 4, 1, TRA[3]); },
  plus: P => kors(P, 2, 2, 12, R3(GRON)),
  pil: P => { P.rect(2, 6, 8, 4, GRON[1]); P.rect(2, 6, 8, 1, GRON[0]); for(let i = 0; i < 6; i++) P.rect(9 + i, 2 + i, 1, 12 - 2 * i, i ? GRON[1] : GRON[0]); P.rect(2, 9, 8, 1, GRON[2]); },
  skjut: P => { for(const x0 of [2, 8]) for(let i = 0; i < 6; i++) P.rect(x0 + i, 3 + i, 1, 11 - 2 * i, i === 0 ? GRON[0] : i > 3 ? GRON[2] : GRON[1]); },
  // ---------- nya i Puppy Hotel ----------
  bok: P => { bx(P, 2, 2, 12, 12, RODR); P.rect(2, 2, 2, 12, ROD[3]); P.rect(4, 13, 10, 1, 0xfff8ec); P.rect(4, 14, 10, 1, ROD[2]); karta(P, 6, 4, ['.a.a.', 'a...a', '.aaa.', 'aaaaa', '.aaa.'], { a: GUL[1] }); },
  hund: P => huvudFram(P, 8, 7, 'golden', 0, 0.8),
  tass: P => { const R = [0xc98e52, 0xa46a3a, 0x7c4a2a, 0x56321e]; oval(P, 8, 10.6, 4.3, 3.4, t => R[t]); for(const [x, y] of [[3.1, 6.8], [6.1, 3.7], [9.9, 3.7], [12.9, 6.8]]) oval(P, x, y, 1.6, 2.1, t => R[t]); },
  dorr: P => { bx(P, 2, 1, 12, 14, VR); for(const x of [3, 8]){ P.rect(x, 2, 5, 13, STALLR[1]); P.rect(x + 4, 2, 1, 13, STALLR[2]); P.rect(x + 1, 3, 3, 4, 0xa8e0f0); P.px(x + 1, 3, 0xffffff); P.linje(x, 9, x + 4, 14, VITT[0]); P.linje(x + 4, 9, x, 14, VITT[0]); P.rect(x, 8, 5, 1, VITT[0]); } P.px(7, 10, GUL[1]); P.px(8, 10, GUL[1]); },
  sol: P => { for(const [x, y] of [[8, 1], [8, 2], [8, 13], [8, 14], [1, 8], [2, 8], [13, 8], [14, 8], [3, 3], [4, 4], [12, 3], [11, 4], [3, 12], [4, 11], [12, 12], [11, 11]]) P.px(x - (x > 8 ? 0 : 0), y, GUL[1]); P.ellips(8, 8, 3, 3, GUL[2]); P.ellips(8, 8, 3, 3, GUL[1]); P.ellips(7, 7, 2, 2, GUL[0]); P.px(10, 10, GUL[2]); P.px(9, 11, GUL[2]); },
  kvall: P => { const O = [0xffc070, 0xf6a04a, 0xd07428]; for(let y = 5; y < 11; y++) for(let x = 3; x < 14; x++){ const d = ((x + 0.5 - 8) / 5) ** 2 + ((y + 0.5 - 11) / 5.6) ** 2; if(d <= 1) P.px(x, y, (x - 8) + (y - 11) * 1.2 < -5 ? O[0] : x > 10 ? O[2] : O[1]); }
    for(const [x, y] of [[8, 2], [8, 3], [3, 5], [13, 5], [1, 9], [15, 9]]) P.px(x, y, GUL[1]); P.rect(1, 11, 14, 2, LILA[2]); P.rect(1, 11, 14, 1, LILA[1]); P.rect(5, 13, 6, 1, O[1]); P.rect(6, 14, 4, 1, O[0]); },
  godis: P => { karta(P, 2, 4, ['.UU......UU.', 'UUUT....UUUT', 'UUUUUUUUUUUT', '.UUUUUUUUUT.', 'TUUUUUUUUUUt', 'UUUT....UUTt', '.TT......tt.']); P.px(6, 7, TRA[2]); P.px(8, 6, TRA[2]); P.px(10, 7, TRA[2]); P.px(3, 5, 0xfff0d0); },
  halsband: P => { for(let y = 1; y < 12; y++) for(let x = 1; x < 15; x++){ const a = ((x + 0.5 - 8) / 6.5) ** 2 + ((y + 0.5 - 6.5) / 4.6) ** 2, b = ((x + 0.5 - 8) / 4.4) ** 2 + ((y + 0.5 - 6.5) / 2.5) ** 2; if(a <= 1 && b > 1) P.px(x, y, y < 4 ? ROD[0] : y > 8 ? ROD[2] : ROD[1]); }
    P.rect(11, 3, 2, 2, STAL[1]); P.px(12, 4, STAL[3]); P.px(5, 4, ROD[2]); rnd(P, 8, 13, 2, 2, GULR); P.px(8, 11, GUL[2]); },
  rosett: P => karta(P, 1, 3, ['.DD........DD.', 'DpDD......DDDD', 'DpDDD.DD.DDDDd', 'DDDDDDddDDDDDd', 'DDDDDDddDDDDDd', 'DDDDD.DD.DDDDd', 'DDDD..dD..DDDd', '.DD..dD.Dd.dd.', '....dD...Dd...'], { p: 0xffc8dc }),
  troja: P => karta(P, 1, 2, TROJA_IK),
  skal: P => { P.rect(4, 5, 8, 3, 0xa86a3a); P.rect(5, 4, 6, 1, 0xc98e52); P.px(6, 5, 0xc98e52); P.px(9, 6, 0x7c4a2a); P.px(7, 3, 0xc98e52); P.rect(2, 8, 12, 5, ROD[1]); P.rect(2, 8, 12, 1, ROD[0]); P.rect(3, 13, 10, 1, ROD[2]); P.rect(13, 9, 1, 4, ROD[2]); karta(P, 6, 9, ['a.a.', '.aa.', 'aaaa'], { a: 0xfff8ec }); },
  st_mat: P => { karta(P, 5, 1, ['UT..UT', 'UUUUUT', 'Tt..Tt']); P.rect(4, 7, 8, 2, 0xa86a3a); P.rect(5, 6, 6, 1, 0xc98e52); P.px(9, 7, 0x7c4a2a); P.rect(2, 9, 12, 4, BLA[1]); P.rect(2, 9, 12, 1, BLA[0]); P.rect(3, 13, 10, 1, BLA[2]); P.rect(13, 10, 1, 3, BLA[2]); P.rect(5, 11, 6, 1, 0xfff8ec); },
  st_rast: P => { const R = [0xf0f870, 0xc8e048, 0x98b034, 0x708828]; oval(P, 8, 7.5, 5.5, 5.5, t => R[t]); for(const [x, y] of [[4, 5], [5, 7], [6, 9], [8, 10], [10, 11]]) P.px(x, y, 0xfff8ec); for(const [x, y] of [[2, 14], [3, 13], [4, 14], [11, 14], [12, 13], [13, 14]]) P.px(x, y, GRAS[2]); },
  st_bad: P => { for(let x = 2; x < 14; x++) for(let y = 8; y < 14; y++) P.px(x, y, (x - 2) % 4 === 3 ? TRA[3] : y === 8 ? TRA[0] : TRA[1]); P.rect(2, 10, 12, 1, STAL[2]); P.rect(3, 14, 10, 1, TRA[3]);
    for(const [x, y, r] of [[4, 6, 2], [8, 5, 2], [12, 6, 2], [6, 7, 1], [10, 7, 1]]){ P.ellips(x, y, r, r - (r > 1 ? 1 : 0), 0xffffff); P.px(x + 1, y + 1, 0xd0ecf8); } P.px(13, 2, 0xd0ecf8); P.px(3, 2, 0xffffff); P.px(8, 1, 0xffffff); },
  st_sov: P => { oval(P, 8, 10.5, 6.5, 4, (t, nx, ny, px, py) => (px + py) & 1 ? TRA[1] : TRA[2]); oval(P, 8, 9.5, 5, 2.6, t => [0xffc8dc, ROSA, 0xd87aa0, 0xc06088][t]); karta(P, 10, 1, ['.YY.', 'YG..', 'YG..', '.YY.']); P.px(4, 3, GUL[0]); },
  st_fon: P => karta(P, 1, 3, ['..RRRRRRR.....', '.PRRRRRRRSS...', '.RRRRRRRRSs.C.', '.RRRRRRRRSs...', '..rrRRRrr...C.', '....RRR.......', '....RRR....C..', '....RRr.......', '....rrr.......']),
  st_agility: P => { P.rect(2, 3, 2, 12, 0xfff8ec); P.rect(3, 3, 1, 12, VITT[2]); P.rect(12, 3, 2, 12, 0xfff8ec); P.rect(13, 3, 1, 12, VITT[2]); P.rect(2, 2, 2, 2, ROD[1]); P.rect(12, 2, 2, 2, ROD[1]); bom(P, 4, 6, 11, 6, RODR); bom(P, 4, 10, 11, 10, BLAR); P.rect(1, 14, 4, 1, VITT[1]); P.rect(11, 14, 4, 1, VITT[1]); },
  st_pool: P => { oval(P, 8, 8, 6.5, 6.5, t => [VATTEN[0], VATTEN[1], VATTEN[2], VATTEN[3]][t]); P.rect(3, 4, 3, 1, 0xffffff); P.rect(10, 12, 3, 1, VATTEN[0]); karta(P, 4, 6, ['.RRWWRR.', 'WWR..RWW', 'WWr..rWW', '.RRWWRr.']); },
  st_vet: P => { platta(P, 2, 2, 12, 12, [0xffffff, 0xfff8ec, VITT[1]], VITT[2]); kors(P, 4, 4, 8, RODR); },
  garderob: P => { P.px(8, 1, STAL[2]); P.px(9, 2, STAL[2]); P.px(8, 3, STAL[3]); P.linje(8, 4, 3, 6, TRA[3]); P.linje(8, 4, 13, 6, TRA[3]);
    P.rect(4, 6, 9, 8, ROSA); P.rect(2, 6, 2, 6, ROSA); P.rect(13, 6, 2, 6, 0xd0648e); P.rect(4, 6, 1, 8, 0xffc8dc); P.rect(12, 7, 1, 7, 0xd0648e); P.rect(4, 13, 9, 1, 0xd0648e); P.rect(7, 6, 3, 1, 0xfff8ec); P.rect(5, 9, 7, 1, 0xfff8ec); P.rect(2, 11, 2, 1, 0xfff8ec); P.rect(13, 11, 2, 1, 0xfff8ec); },
  kop_tassbo: P => { P.rect(3, 8, 10, 7, STALLR[1]); P.rect(3, 8, 1, 7, VITT[0]); P.rect(12, 8, 1, 7, VITT[2]); for(let j = 0; j < 5; j++) P.rect(7 - j - 1, 3 + j, 2 * j + 4, 1, j === 0 ? TEGEL[0] : TEGEL[1]); P.rect(1, 7, 14, 1, VITT[0]); P.rect(6, 10, 4, 5, INNE); P.rect(6, 10, 4, 1, VITT[0]);
    karta(P, 9, 0, ['..G..', 'YGGGg', '.GGg.', '.G.g.']); P.px(4, 10, STALLR[0]); P.px(11, 12, STALLR[2]); karta(P, 6, 11, ['a.a.', '.aa.', 'aaaa'], { a: 0xfff0d0 }); },
  kop_skotare: P => { const H = PAL.hud[1], Ha = [0xc07a48, 0x9a5a30, 0x744024]; oval(P, 13, 8, 1.8, 3, t => Ha[Math.min(2, t)]); P.rect(3, 12, 9, 3, GRON[1]); P.rect(3, 12, 9, 1, GRON[0]); P.rect(11, 13, 1, 2, GRON[2]); P.rect(6, 11, 3, 1, H[2]);
    oval(P, 7.5, 7, 4.6, 4.6, (t, nx, ny) => ny < -0.45 || (nx > 0.55 && ny < 0.2) ? Ha[Math.min(2, t)] : H[Math.min(2, t)]); P.rect(5, 6, 1, 2, OGA); P.rect(8, 6, 1, 2, OGA); P.px(4, 8, ROSA); P.px(9, 8, ROSA); P.rect(6, 9, 2, 1, 0xb85a4a); karta(P, 6, 13, ['a.a', 'aaa'], { a: 0xfff8ec }); },
  kop_spa: P => { const R = [0xf0fcff, VATTEN[0], VATTEN[1], VATTEN[2]]; oval(P, 6, 10, 4.5, 4.5, t => R[t]); oval(P, 11.5, 5, 3, 3, t => R[t]); oval(P, 12.5, 12.5, 2, 2, t => R[t]); P.px(4, 8, 0xffffff); P.px(5, 8, 0xffffff); P.px(4, 9, 0xffffff); P.px(10, 4, 0xffffff); P.px(12, 12, 0xffffff);
    for(const [x, y] of [[3, 1], [3, 2], [3, 3], [3, 4], [1, 2], [2, 2], [4, 2], [5, 2]]) P.px(x, y + 0, GUL[1]); P.px(3, 2, GUL[0]); },
  kop_garderob: P => { for(const [y, c] of [[10, ROD], [6, GUL], [2, BLA]]){ P.rect(2, y, 12, 4, c[1]); P.rect(2, y, 12, 1, c[0]); P.rect(2, y + 3, 12, 1, c[2]); P.rect(2, y, 1, 4, 0xfff8ec); P.rect(13, y, 1, 4, 0xfff8ec); } P.px(11, 3, GUL[1]); P.px(11, 7, 0xfff8ec); P.px(11, 11, GUL[1]); },
  kop_valpkorg: P => { const R = hundPals('golden', 0, false).R; kap(P, [3.5, 4], 1.4, [3, 8], 1.6, t => R[Math.min(3, t + 1)]); kap(P, [11.5, 4], 1.4, [12, 8], 1.6, t => R[Math.min(3, t + 1)]); oval(P, 7.5, 6, 4.2, 3.8, t => R[t]);
    P.rect(5, 5, 1, 2, OGA); P.rect(9, 5, 1, 2, OGA); P.rect(7, 7, 2, 1, OGA); P.px(5, 5, 0xffffff); P.px(9, 5, 0xffffff);
    for(let y = 9; y < 15; y++) for(let x = 2 + (y > 12 ? 1 : 0); x < 14 - (y > 12 ? 1 : 0); x++) P.px(x, y, y === 9 ? TRA[0] : ((x >> 1) + y) & 1 ? TRA[1] : TRA[2]); P.rect(1, 9, 14, 1, TRA[0]); P.rect(3, 8, 2, 1, R[0]); P.rect(10, 8, 2, 1, R[0]); karta(P, 11, 0, ['R.R', 'RRR', '.r.']); },
  kop_kakburk: P => { P.rect(4, 5, 8, 10, 0xd8eef0); P.rect(4, 5, 1, 10, 0xf4fcfc); P.rect(11, 5, 1, 10, 0xa8ccd4); P.rect(5, 14, 6, 1, 0xa8ccd4); for(const [x, y] of [[5, 8], [8, 7], [6, 11], [9, 10], [7, 12], [9, 12]]){ P.rect(x, y, 2, 2, 0xe0a860); P.px(x, y, 0xf4c888); P.px(x + 1, y + 1, 0xb87c3c); }
    P.rect(3, 3, 10, 2, ROD[1]); P.rect(3, 3, 10, 1, ROD[0]); P.rect(7, 2, 2, 1, ROD[2]); P.px(5, 6, 0xffffff); },
  kop_godis: P => { for(let j = 0; j < 9; j++) P.rect(3, 6 + j, 10, 1, j === 0 ? PAPPER[1] : j > 6 ? PAPPER[3] : PAPPER[2]); P.rect(3, 6, 1, 9, PAPPER[1]); P.rect(12, 6, 1, 9, PAPPER[4]); P.rect(5, 9, 6, 4, 0xfff8ec); karta(P, 5, 10, ['T.TT.T', 'TTTTTT']);
    for(const [x, c] of [[4, 0], [7, 1], [10, 0]]){ P.rect(x, 4 - c, 3, 2 + c, 0xe0a860); P.px(x, 4 - c, 0xf4c888); P.px(x + 2, 5, 0xb87c3c); } },
  // s5: Game Center-knappen i Menyn (en pokal)
  pokal: P => karta(P, 0, 0, ['................', '...YGGGGGGGGg...', '.GgYGGGGGGGGgGg.', 'G..YGGGGGGGGg..g', 'G..YGGGGGGGGg..g', '.G.YGGGGGGGGg.g.', '..gYYGGGGGGggg..', '....YGGGGGGg....', '.....YGGGGg.....', '......YGgg......', '.......Gg.......', '.......Gg.......', '.....UTTTTt.....', '....UTTTTTTt....', '....tttttttt....', '................']),
  // ---------- s2: julveckan ----------
  julklapp: P => { bx(P, 2, 7, 12, 8, R3(GRON)); bx(P, 1, 5, 14, 3, R3(GRON)); P.rect(7, 5, 2, 10, ROD[1]); P.rect(7, 5, 1, 10, ROD[0]); P.rect(8, 8, 1, 7, ROD[2]);
    karta(P, 3, 1, ['.RR....RR.', 'RPRr..RPRr', '.RRRrrRRr.', '...rRRr...']); for(const [x, y] of [[3, 9], [11, 11], [4, 13], [12, 8]]) P.px(x, y, 0xfff8ec); },
  tomteluva: P => karta(P, 0, 0, LUVA_IK),
  // ---------- s7: pokalen (hundutställningen) ----------
  pokal: P => karta(P, 0, 0, ['................', '...YYYYYYYYYg...', '.GGYWGGGGGGGgGg.', 'G..YWGGGGGGGg..g', 'G..YGGGGGGGGg..g', '.G.YGGGGGGGgg.g.', '..GGYGGGGGGggg..',
    '....YGGGGGgg....', '.....YGGGgg.....', '......GGgg......', '.......Gg.......', '.......Gg.......', '.....YGGGgg.....', '....UTTTTTTt....', '....TTTTTTTt....', '....tttttttu....']),
  // ---------- s10: kopplet (kvällspromenaden) ----------
  // handtaget uppe till vänster, kopplet snett ner och ett halsband med en guldbricka längst ner
  koppel: P => karta(P, 0, 0, ['................', '.PRRR...........', 'R...Rr..........', 'R...Rr..........', '.rrRr...........', '....rR..........', '.....rR.........',
    '......rR........', '.......rS.......', '......BBsBB.....', '....BB.....Bb...', '...B.........b..', '...B.........b..', '....bb.....bb...', '......bbGbb.....', '........gg......']),
  // ---------- s9: de rullande temaveckornas gåvor ----------
  strandboll: P => { const S = [[0xfff8ec, 0xe0d4bc], [0xe8604c, 0xc23e3a], [0xf6d050, 0xd8a030], [0x5a90dc, 0x3d6cb8]];
    for(let y = 1; y < 16; y++) for(let x = 1; x < 15; x++){ const dx = x + 0.5 - 8, dy = y + 0.5 - 8.5, d = Math.hypot(dx, dy); if(d > 6.6) continue;
      const k = Math.floor((Math.atan2(dy, dx) + Math.PI) / (Math.PI / 2) + 0.35) & 3; P.px(x, y, d < 1.5 ? 0xfff8ec : S[k][dx * 0.5 + dy * 0.86 > 2.4 ? 1 : 0]); }
    P.px(5, 4, 0xffffff); P.px(4, 5, 0xffffff); },
  valppaket: P => { const RS = [0xffb4cc, 0xf592b8, 0xd0648e]; bx(P, 2, 7, 12, 8, RS); bx(P, 1, 5, 14, 3, RS); tassRit(P, 5, 8, 0xfff8ec, 0xf0e4cc);
    karta(P, 3, 1, ['.WW....WW.', 'WvWw..WvWw', '.WWWwwWWw.', '...wWWw...']); },
  paraply: P => { for(let y = 2; y <= 8; y++) for(let x = 1; x < 15; x++){ const dx = x + 0.5 - 8, dy = y + 0.5 - 8.6; if(dx * dx / 46 + dy * dy / 40 > 1) continue;
      const k = Math.floor((x - 1) / 3.5) & 1, sk = dx > 2 ? 1 : 0; P.px(x, y, k ? [0xfff0a0, 0xf6d050][sk] : [0x5a90dc, 0x3d6cb8][sk]); }
    for(const x of [2, 6, 10, 14]) P.d[8 * P.w + x] = -1; P.px(8, 1, 0x7c4a2a); P.rect(8, 9, 1, 5, 0x7c4a2a); P.px(7, 14, 0x7c4a2a); P.px(6, 13, 0x7c4a2a); },
  julhalsduk: P => karta(P, 0, 0, HDUK_IK),
  // p8: säsongspasset – en guldbiljett med urtag i kanterna, en tass och en perforering
  pass: P => { const T = [0xfff0a0, 0xf6d050, 0xd8a030, 0xa87828];
    for(let y = 3; y < 13; y++) for(let x = 1; x < 15; x++){ if((x === 1 || x === 14) && (y === 7 || y === 8)) continue; P.px(x, y, y === 3 ? T[0] : y === 12 || x === 14 ? T[2] : x === 1 ? T[0] : T[1]); }
    for(let y = 4; y < 12; y += 2) P.px(11, y, T[3]); tassRit(P, 3, 4, 0xfff8ec, 0xf0e4cc); P.px(13, 5, 0xfff8ec); P.px(12, 10, T[0]); },
  kop_sasongspass: P => IK.pass(P),
  // p7: Julkorgen – en flätad korg med granris, guldtomteluvan och en polkagris
  kop_julkorg: P => { const K = [0xe8b878, 0xc98e52, 0xa46a3a, 0x7c4a2a];
    for(let y = 9; y < 15; y++) for(let x = 2; x < 14; x++){ const k = (x + (y >> 1)) % 3 === 0; P.px(x, y, y === 9 ? K[0] : x > 11 || y === 14 ? K[2] : k ? K[2] : K[1]); }
    P.rect(1, 8, 14, 1, K[1]); P.rect(1, 8, 14, 1, K[0]); for(let x = 3; x < 13; x += 3) P.px(x, 11, K[3]);
    for(let x = 2; x < 7; x++) P.px(x, 7, GRAN[(x & 1) + 1]); P.px(3, 6, GRAN[1]); P.px(5, 6, GRAN[0]);
    karta(P, 6, 1, ['....WW', '...gGW', '..gGGg', '.gGGGg', 'gGGGGg', 'WWWWWW', 'vvvvvv']);
    for(let j = 0; j < 6; j++) P.px(13, 2 + j, j & 1 ? 0xfff8ec : ROD[1]); P.px(12, 2, ROD[1]); P.px(11, 3, 0xfff8ec); },
};
export function ikon(namn){ return memo('ik' + namn, () => { const P = Pix(16, 16); (IK[namn] || IK.info)(P); return ut(P); }); }
export const ikonNamn = Object.keys(IK);
// små ikoner (9×9 bildpunkter) där en 16-ikon inte får plats: ritas ×2 som allt annat, aldrig en 16-ikon i skala 1
const MINI = {
  hjarta: ['.........', '..RR.RR..', '.RPRRRRR.', '.RPRRRRr.', '.RRRRRRr.', '..RRRRr..', '...RRr...', '....r....', '.........'],
  stjarna: ['.........', '....Y....', '...YGg...', '.YYGGGgg.', '..YGGGg..', '...GGg...', '..Gg.gg..', '..g...g..', '.........'],
  tass: ['.........', '...T.T...', '.T.T.T.T.', '.T.....T.', '...TTT...', '..TTTTt..', '..TTTtt..', '...t.t...', '.........'],
  mynt: ['.........', '...GGG...', '..GYYGg..', '.GYGGGGg.', '.GYGGGGg.', '.GGGGGGg.', '..GGGGg..', '...ggg...', '.........'],
  klocka: ['.........', '...ttt...', '..tWWWt..', '.tWWKWWt.', '.tWWKKWt.', '.tWWWWWt.', '..tWWWt..', '...ttt...', '.........'],
};
export const miniNamn = Object.keys(MINI);
export function mini(namn){ return memo('mini' + namn, () => { const P = Pix(9, 9); karta(P, 0, 0, MINI[namn] || MINI.stjarna); return ut(P); }); }
export function hand(fi){ const f = (fi | 0) & 1; return memo('hand' + f, () => { const P = Pix(16, 16);
  karta(P, f ? -1 : 0, f ? -1 : 0, ['................', '.....WW.........', '....WWWw........', '....WWWw........', '....WWWw........', '....WWWwWW......', '....WWWWWWWW....', '..WWWWWWWWWWw...', '.WWwWWWWWWWWw...', '.WWWWWWWWWWWw...', '..WWWWWWWWWWw...', '...WWWWWWWWw....', '....WWWWWWWw....', '....BBBBBBB.....', '....BCBBBBb.....']);
  if(f){ P.px(1, 1, GUL[1]); P.px(8, 1, GUL[1]); } return ut(P); }); }
export function konfetti(i){ const k = ((i | 0) % 6 + 6) % 6; return memo('konf' + k, () => { const P = Pix(3, 3), c = [ROD[1], GUL[1], GRON[1], BLA[1], LILA[1], ROSA][k];
  if(k % 3 === 0) P.rect(0, 0, 3, 2, c); else if(k % 3 === 1){ P.rect(0, 0, 2, 3, c); } else { P.px(0, 0, c); P.px(1, 1, c); P.px(2, 2, c); P.px(1, 0, c); } P.px(0, 0, mix(c, 0xffffff, 0.5)); return P.canvas(); }); }
export function smaMynt(fi){ const f = (fi | 0) & 3; return memo('sm' + f, () => { const P = Pix(7, 7), w = [3, 2, 1, 2][f]; P.ellips(3, 3, w, 3, GUL[3]); if(w > 1){ P.ellips(3, 3, w - 1, 2, GUL[1]); P.px(3 - w + 1, 2, GUL[0]); P.px(3, 4, GUL[2]); } else P.rect(3, 1, 1, 5, GUL[1]); return P.canvas(); }); }
// a12: glansen bakom dagens gåva – åtta strålar i gult och gräddvitt som byter läge (fi 0–1), ingen kontur
export function glans(fi){ const f = (fi | 0) & 1; return memo('glans' + f, () => { const P = Pix(24, 24), c = 11.5;
  P.ellips(12, 12, 8, 8, GUL[1]); P.ellips(12, 12, 7, 7, GUL[0]); P.ellips(12, 12, 5, 5, 0xfff8ec);
  for(let i = 0; i < 8; i++){ const v = (i * 45 + f * 22.5) * Math.PI / 180, lang = i & 1 ? 10 : 12; for(let r = 8; r <= lang; r++) P.px(Math.round(c + Math.cos(v) * r), Math.round(c + Math.sin(v) * r), r > lang - 2 ? GUL[1] : GUL[2]); }
  return P.canvas(); }); }
export function hjartaLiten(){ return memo('hjl', () => { const P = Pix(7, 7); karta(P, 0, 0, ['.RR.RR.', 'RPRRRRR', 'RPRRRRr', 'RRRRRRr', '.RRRRr.', '..RRr..', '...r...']); return P.canvas(); }); }
export function puff(fi){ const f = (fi | 0) & 3; return memo('puff' + f, () => { const P = Pix(24, 16), R = [0xfff8ec, VITT[1], VITT[2]];
  const s = [2, 4, 6, 8][f], r = [3, 4, 3, 2][f];
  for(const [dx, dy] of [[-1, 0.3], [1, 0.2], [0, -0.6], [-0.5, -0.4], [0.6, -0.35]]) rnd(P, Math.round(12 + dx * s), Math.round(9 + dy * s * 0.7), Math.max(1, r - (dy < -0.3 ? 1 : 0)), Math.max(1, r - 1), R);
  if(f > 1){ P.px(3, 4, VITT[1]); P.px(20, 3, VITT[1]); P.px(12, 1, 0xfff8ec); }
  return ut(P); }); }
// appikonen: en goldenvalp med rosa rosett som tittar fram över halvdörren i det röda stallet, ett hjärta i hörnet
export function appikon(){ return memo('appikon', () => { const P = Pix(64, 64), H = Pix(64, 64), D = Pix(64, 64), R = STALLR, T = TEGEL;
  P.rect(0, 0, 64, 64, 0xfdeed8); P.rect(0, 0, 64, 12, 0xfff6e6); P.ellips(8, 12, 6, 2, 0xffffff); P.ellips(13, 14, 5, 2, 0xffffff);
  for(let x = 0; x < 64; x++){ const y = Math.round(42 + 3 * Math.sin(x / 10 + 1)); for(let yy = y; yy < 64; yy++) P.px(x, yy, yy === y ? GRAS[0] : yy < 54 ? GRAS[1] : GRAS[2]); }
  for(let i = 0; i < 16; i++){ const x = (hash(i, 1, 99) * 62) | 0, y = 47 + ((hash(i, 2, 99) * 15) | 0), t = hash(i, 3, 99); P.px(x, y, t < 0.5 ? GRAS[0] : GRAS[3]); P.px(x + 1, y - 1, t < 0.5 ? GRAS[0] : GRAS[3]); if(t > 0.8) P.px(x, y, 0xfff0a0); }
  // stallets gavel
  for(let y = 2; y < 62; y++) for(let x = 6; x < 58; x++){ const hw = y < 22 ? 3 + (y - 2) * 1.2 : 25, k = hw - Math.abs(x + 0.5 - 32); if(k < 0) continue; const m = (x - 6) % 5;
    P.px(x, y, y < 22 && k < 2.4 ? (k < 1.2 ? T[1] : T[0]) : y < 22 && k < 3.6 ? 0xfff8ec : y >= 22 && k < 3 ? (k < 1 ? VITT[2] : 0xfff8ec) : y < 24 && y >= 22 ? R[2] : m === 4 ? R[2] : m === 0 && hash(x, y >> 2, 9) < 0.25 ? R[0] : R[1]); }
  P.rect(7, 59, 50, 3, STEN[1]); P.rect(7, 59, 50, 1, STEN[0]); P.rect(6, 62, 52, 1, 0x1e1a14, 0.26);
  // dörröppningen med vit karm
  P.rect(14, 15, 36, 47, 0xfff8ec); P.rect(14, 15, 36, 1, 0xffffff); P.rect(49, 16, 1, 46, VITT[2]); P.rect(17, 18, 30, 44, INNE); P.rect(17, 18, 30, 3, INNE2); P.rect(17, 18, 2, 44, INNE2);
  // valpen
  huvudFram(H, 32, 35, 'golden', 0, 2.3, { rosett: '#f07aa8', tunga: 1 }); H.kontur();
  // halvdörren framför, med tassarna på kanten, och hjärtat
  for(let y = 51; y < 62; y++) for(let x = 17; x < 47; x++) D.px(x, y, (x - 17) % 5 === 4 ? R[2] : R[1]); D.rect(17, 51, 30, 2, 0xfff8ec); D.rect(17, 53, 30, 1, VITT[2]); D.linje(18, 54, 31, 61, 0xfff8ec); D.linje(31, 54, 18, 61, 0xfff8ec); D.linje(32, 54, 45, 61, 0xfff8ec); D.linje(45, 54, 32, 61, 0xfff8ec); D.rect(31, 53, 2, 9, 0xfff8ec);
  const G = hundPals('golden', 0, false).L; for(const x of [22, 38]){ oval(D, x + 2.5, 51, 3.4, 2.6, t => G[Math.min(3, t)]); D.px(x + 1, 52, G[3]); D.px(x + 3, 52, G[3]); }
  karta(D, 49, 3, ['.RRR...RRR.', 'RPPRR.RRRRR', 'RPRRRRRRRRR', 'RRRRRRRRRRr', 'RRRRRRRRRRr', '.RRRRRRRRr.', '..RRRRRRr..', '...RRRRr...', '....RRr....', '.....r.....']);
  D.kontur();
  const c = P.canvas(), g = c.getContext('2d'); g.drawImage(H.canvas(), 0, 0); g.drawImage(D.canvas(), 0, 0); return c; }); }
