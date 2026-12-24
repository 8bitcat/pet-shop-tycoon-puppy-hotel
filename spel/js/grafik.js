// fönstret med gardiner och en blomlåda (26×22)
function lobbyFonster(M, P, x, y){ P.rect(x, y, 26, 17, VITT[0]); P.rect(x + 25, y + 1, 1, 16, VITT[2]); P.rect(x + 2, y + 2, 22, 13, 0xb0e4f4); P.rect(x + 2, y + 10, 22, 5, 0x9cd49c); for(let i = 0; i < 22; i++){ const h = Math.round(1.5 + Math.sin(i / 3) * 1.4); P.rect(x + 2 + i, y + 10 - h, 1, h + 1, 0xa8dca0); }
  P.rect(x + 13, y + 3, 5, 2, 0xffffff); P.rect(x + 12, y + 4, 8, 1, 0xffffff); P.rect(x + 12, y + 2, 2, 13, VITT[0]); P.rect(x + 2, y + 8, 22, 1, VITT[0]);
  for(const s of [0, 1]) for(let j = 0; j < 13; j++){ const w = j < 7 ? 6 - (j >> 2) : j < 9 ? 3 : 4; for(let i = 0; i < w; i++) P.px(s ? x + 23 - i : x + 2 + i, y + 2 + j, j === 7 ? GUL[1] : i % 3 === (s ? 0 : 2) ? ROD[2] : i % 3 === 1 ? ROD[1] : ROD[0]); }
  P.rect(x - 2, y - 1, 30, 2, TRA[1]); P.rect(x - 2, y - 1, 30, 1, TRA[0]); P.px(x - 3, y - 1, GUL[1]); P.px(x + 28, y - 1, GUL[2]);
  P.rect(x - 1, y + 17, 28, 3, TRA[1]); P.rect(x - 1, y + 17, 28, 1, TRA[0]); P.rect(x - 1, y + 19, 28, 1, TRA[3]); for(let i = 0; i < 26; i += 2){ P.px(x + i, y + 16, GRAS[2]); P.px(x + i + 1, y + 16, GRAS[3]); if(i % 4 === 0){ const c = [ROSA, 0xfff8ec, GUL[1]][(i >> 2) % 3]; P.rect(x + i, y + 14, 2, 2, c); P.px(x + i, y + 14, mix(c, 0xffffff, 0.5)); } } void M; }
function krukvaxt(P, x, y){ for(const [dx, dy, l] of [[-3, -8, 3], [3, -9, 3], [0, -12, 4], [-2, -11, 3], [3, -5, 3], [-4, -5, 2]]){ P.linje(x, y - 3, x + dx, y + dy, GRAS[3]); P.ellips(x + dx, y + dy, l - 1, 1, GRAS[2]); P.rect(x + dx - l + 2, y + dy - 1, l, 1, GRAS[0]); } P.rect(x - 3, y - 4, 7, 2, 0xe89868); P.rect(x - 3, y - 4, 7, 1, 0xf8b890); P.rect(x - 2, y - 2, 5, 4, 0xd07c50); P.rect(x + 2, y - 2, 1, 4, 0xa85c3c); }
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
const SVART = [0x6c6078, 0x463c4e, 0x322a38, 0x221c28], VITP = [0xffffff, 0xfaf2e6, 0xdcccbc, 0xb4a09c];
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
  tax:        { ox: 14.4, L: 4.7, rh: 3.1, rc: 3.3, ll: 2.4, lw: 2, gap: 1, hr: 4.6, hx: 3.6, hy: -4.1, nl: 2.8, nr: 1.5, ny: 1.4, ora: 'hang', ol: 5.7, orr: 1.9, sv: { l: 5.6, a: 52, k: 6, r0: 1.2, r1: 0.7, w: 26 } },
  mops:       { ox: 15.5, L: 2.4, rh: 4.1, rc: 4.3, ll: 2.4, lw: 2, gap: 1, hr: 5.4, hx: 2.8, hy: -4.3, nl: 0.8, nr: 2.1, ny: 1.8, ora: 'vik', sv: { l: 5.5, a: 75, k: 70, r0: 1.1, r1: 1.0, w: 12 } },
  golden:     { ox: 15.0, L: 3.7, rh: 4.8, rc: 5.1, ll: 4.6, lw: 3, gap: 1, hr: 5.7, hx: 3.9, hy: -6.3, nl: 2.3, nr: 2.1, ny: 1.9, ora: 'hang', ol: 5.9, orr: 2.2, og: 3, brost: 1, sv: { l: 6.0, a: 62, k: 6, r0: 1.7, r1: 1.1, w: 24, typ: 'fjader' } },
  beagle:     { ox: 15.5, L: 3.5, rh: 4.1, rc: 4.3, ll: 3.2, lw: 2, gap: 1, hr: 5.3, hx: 4, hy: -5.5, nl: 2.5, nr: 1.9, ny: 1.6, ora: 'hang', ol: 6.8, orr: 2.2, sv: { l: 6.5, a: 72, k: -4, r0: 1.1, r1: 0.8, w: 24 } },
  vallhund:   { ox: 15.5, L: 4.5, rh: 3.7, rc: 3.9, ll: 2.6, lw: 2, gap: 1, hr: 5, hx: 3.8, hy: -5.1, nl: 2.5, nr: 1.7, ny: 1.6, ora: 'sta', ol: 5.5, ow: 4.4, sv: { l: 2.6, a: 35, k: 0, r0: 1.3, r1: 1.0, w: 30 } },
  pudel:      { ox: 15.5, L: 3.2, rh: 3.4, rc: 4.4, ll: 4.6, lw: 2, gap: 1, hr: 4.5, hx: 3.6, hy: -6.3, nl: 2.9, nr: 1.4, ny: 1.2, ora: 'pom', pom: 1, sv: { l: 4.2, a: 68, k: 0, r0: 0.8, r1: 0.8, w: 24, typ: 'tofs' } },
  dalmatiner: { ox: 15.0, L: 3.9, rh: 4.1, rc: 4.4, ll: 5, lw: 2, gap: 2, hr: 5.2, hx: 3.8, hy: -6.3, nl: 2.5, nr: 1.9, ny: 1.6, ora: 'hang', ol: 5.1, orr: 2, og: 3, sv: { l: 6.2, a: 54, k: 7, r0: 1.1, r1: 0.7, w: 24 } },
  husky:      { ox: 14.6, L: 3.9, rh: 4.8, rc: 5.0, ll: 4, lw: 3, gap: 1, hr: 5.6, hx: 3.9, hy: -5.3, nl: 2.5, nr: 1.9, ny: 1.8, ora: 'sta', ol: 4.8, ow: 4.8, og: 3, sv: { l: 9, a: 100, k: 36, r0: 1.9, r1: 1.5, w: 12, typ: 'yvig' } },
  // s8: corgin låg och lång med stora stående öron och en liten stubbsvans, chihuahuan liten med stort huvud och jätteöron,
  // schäfern stor med sluttande hängande svans, bernhardinern störst med tungt huvud och bred nos
  corgi:      { ox: 15.4, L: 4.4, rh: 3.8, rc: 4.0, ll: 2.4, lw: 2, gap: 1, hr: 5.1, hx: 3.8, hy: -4.9, nl: 2.4, nr: 1.7, ny: 1.6, ora: 'sta', ol: 6.2, ow: 5.3, sv: { l: 2.2, a: 40, k: 0, r0: 1.4, r1: 1.1, w: 30 } },
  chihuahua:  { ox: 15.6, L: 2.2, rh: 2.7, rc: 2.9, ll: 2.8, lw: 2, gap: 1, hr: 5, hx: 2.7, hy: -4.5, nl: 1.3, nr: 1.2, ny: 1.4, ora: 'sta', ol: 5.1, ow: 5.3, og: 3, sv: { l: 4.8, a: 84, k: 26, r0: 0.8, r1: 0.6, w: 26 } },
  schafer:    { ox: 15.4, L: 4.1, rh: 4.3, rc: 5.0, ll: 4.6, lw: 3, gap: 1, hr: 5.3, hx: 4, hy: -6.5, nl: 2.9, nr: 1.9, ny: 1.8, ora: 'sta', ol: 5.3, ow: 4.6, sv: { l: 6.4, a: -48, k: 14, r0: 1.7, r1: 1.2, w: 10, typ: 'yvig' } },
  bernhardiner: { ox: 14.8, L: 4.1, rh: 5.2, rc: 5.5, ll: 4, lw: 3, gap: 1, hr: 6, hx: 3.9, hy: -5.7, nl: 2.1, nr: 2.4, ny: 2.2, ora: 'hang', ol: 5.3, orr: 2.4, brost: 1, sv: { l: 6.0, a: -30, k: 16, r0: 1.8, r1: 1.3, w: 12, typ: 'fjader' } },
};

// ---------- pälsarna ----------
// K = { R (huvudrampen), L (ljusa tofsar), kropp, hals, skalle (från sidan), fram (framifrån), nos, mule, ora, ben, svans }
function hundPals(ras, v, vat){ return memo('hp' + ras + v + (vat ? 1 : 0), () => {
  const T = vat ? c => mix(mul(c, 0.8), 0x3c4c68, 0.16) : c => c, rp = R => R.map(T), ljus = R => [mix(R[0], 0xfffaf0, 0.55), R[0], R[1], R[2]];
  const tass = (t, tl, len) => Math.min(3, t + (tl > len - 1.3 ? 1 : 0));
  const en = R => ({ R, kropp: t => R[t], hals: t => R[t], skalle: t => R[t], fram: t => R[t], nos: t => R[t], mule: ljus(R), ora: t => R[Math.min(3, t + 1)], ben: (t, tl, len) => R[tass(t, tl, len)], svans: t => R[t] });
  const Wt = rp(VITP), D = rp(SVART); let K;
  if(ras === 'tax'){
    if(!v) K = en(rp([0xf6ac64, 0xd87c3e, 0xac5430, 0x7e3a2c]));
    else { const R = D, Tn = rp([0xf8b868, 0xdc8c44, 0xb06434, 0x84442c]); K = en(R); K.kropp = (t, tf, of) => tf > 0.84 && of < 0.15 ? Tn[t] : R[t]; K.hals = (t, tf, of) => of < -0.1 ? Tn[t] : R[t];
      K.skalle = (t, nx, ny) => nx > 0.1 && ny > 0.35 ? Tn[t] : R[t]; K.nos = (t, tf, of) => of < 0.3 ? Tn[t] : R[t]; K.ben = (t, tl, len) => tl > len - 2.4 ? Tn[t] : R[t]; K.ora = t => R[t]; K.bryn = Tn[1]; K.mork = 1; K.mule = Tn; }
  } else if(ras === 'mops'){
    if(!v){ const R = rp([0xffe8bc, 0xf4cc92, 0xd4a26c, 0xa87a58]); K = en(R); K.skalle = (t, nx, ny) => nx > 0.4 && ny > -0.3 ? D[t] : R[t]; K.nos = t => D[t]; K.ora = t => D[t]; K.mule = [D[0], D[0], D[1], D[2]]; }
    else { const R = rp([0x7a7090, 0x4c445c, 0x352e42, 0x241f2e]); K = en(R); K.mork = 1; K.ora = t => R[t]; K.mule = [R[0], R[0], R[1], R[2]]; }
  } else if(ras === 'beagle'){
    const Bn = rp(v ? [0xffeab0, 0xf8d082, 0xdea85c, 0xb4844c] : [0xf0a45c, 0xd4803c, 0xa85a30, 0x7c402c]), Sd = v ? Bn : D, Si = v ? Wt : Bn; K = en(Wt); K.R = Bn;
    K.kropp = (t, tf, of) => of < -0.3 || tf > 0.88 ? Wt[t] : of > -0.05 && tf > 0.06 && tf < 0.8 ? Sd[t] : Si[t];
    K.hals = (t, tf, of) => of < 0.05 ? Wt[t] : Bn[t]; K.skalle = (t, nx, ny) => nx > 0.5 && ny > -0.8 ? Wt[t] : Bn[t]; K.fram = (t, nx) => Math.abs(nx) < 0.2 ? Wt[t] : Bn[t];
    K.nos = t => Wt[t]; K.mule = Wt; K.ora = t => Bn[Math.min(3, t + 1)]; K.ben = (t, tl, len) => Wt[tass(t, tl, len)]; K.svans = (t, tf) => tf > 0.5 ? Wt[t] : Sd[t]; K.L = Wt;
  } else if(ras === 'vallhund'){
    const R = rp(v ? [0xf8b468, 0xdc8c44, 0xb06434, 0x84442c] : [0xc8c4c0, 0xa09a9c, 0x7a727c, 0x585060]), C = rp([0xfff4e0, 0xf0e0c4, 0xd4c0a0, 0xb09c7c]); K = en(R);
    K.kropp = (t, tf, of) => of < -0.45 || (tf > 0.86 && of < 0.2) ? C[t] : of > 0.5 ? R[Math.min(3, t + 1)] : R[t]; K.hals = (t, tf, of) => of < -0.05 ? C[t] : R[t];
    K.skalle = (t, nx, ny) => nx > -0.25 && ny > 0.3 ? C[t] : R[t]; K.fram = (t, nx, ny) => ny > 0.2 && Math.abs(nx) > 0.3 ? C[t] : R[t]; K.nos = (t, tf, of) => of < 0.25 ? C[t] : R[t]; K.mule = C; K.oraIn = C[2];
    K.ben = (t, tl, len) => tl > len * 0.5 ? C[tass(t, tl, len)] : R[t];
  } else if(ras === 'pudel'){
    const R = rp(v ? [0xffdcac, 0xf8b87c, 0xdc9058, 0xb06a48] : [0xffffff, 0xf8eee0, 0xdccabc, 0xb8a4a4]); K = en(R); K.kropp = t => R[Math.min(3, t + 1)]; K.hals = K.kropp; K.ben = t => R[Math.min(3, t + 1)];
    K.L = [mix(R[0], 0xffffff, 0.5), R[0], R[1], R[2]]; K.mule = R;
  } else if(ras === 'dalmatiner'){
    const S = T(v ? 0x9a643c : 0x3a2e36), SR = [mix(S, 0xffffff, 0.22), S, mul(S, 0.82), mul(S, 0.66)];
    const prick = (a, b, id) => { a = Math.floor(a); b = Math.floor(b); const h = hash(a >> 1, b >> 1, id); if(h > 0.4) return false; const k = (h * 50) | 0; return (a & 1) === (k & 1) && (b & 1) === ((k >> 1) & 1); };
    K = en(Wt); K.kropp = (t, tf, of, tl, ol) => prick(tl, ol + 40, 1) ? S : Wt[t]; K.hals = (t, tf, of, tl, ol) => prick((tl || 0) + 40, (ol || 0) + 40, 5) ? S : Wt[t];
    K.skalle = (t, nx, ny, px, py) => nx < 0.45 && nx > -0.8 && prick(px + 40, py + 40, 2) ? S : Wt[t]; K.fram = (t, nx, ny, px, py) => (Math.abs(nx) > 0.3 || ny < -0.45) && prick(px + 40, py + 40, 2) ? S : Wt[t];
    K.ora = t => SR[t]; K.ben = (t, tl, len, bak, far) => prick(tl, far ? 9 : 3, bak ? 6 : 7) ? S : Wt[tass(t, tl, len)]; K.svans = (t, tf) => tf > 0.35 && tf < 0.5 ? S : Wt[t]; K.mule = Wt; K.L = Wt;
  } else if(ras === 'husky'){
    const R = rp(v ? [0xf4ac68, 0xd88444, 0xac5c34, 0x80402c] : [0xc0c0d0, 0x9090a8, 0x686884, 0x4a4864]); K = en(R);
    K.kropp = (t, tf, of) => of < -0.2 || (tf > 0.84 && of < 0.35) ? Wt[t] : of > 0.6 ? R[Math.min(3, t + 1)] : R[t]; K.hals = (t, tf, of) => of < 0.15 ? Wt[t] : R[t];
    K.skalle = (t, nx, ny) => (ny > 0.08 && nx > -0.5) || (nx > 0.55 && ny > -0.45) ? Wt[t] : R[t]; K.fram = (t, nx, ny) => ny > 0.05 || (Math.abs(nx) < 0.17 && ny > -0.65) ? Wt[t] : R[t];
    K.nos = t => Wt[t]; K.mule = Wt; K.oraIn = Wt[2]; K.ora = t => R[t]; K.ben = (t, tl, len) => Wt[tass(t, tl, len)]; K.svans = (t, tf, of) => of > 0.2 ? Wt[t] : R[t]; K.oga = T(0x8ad4f8); K.bryn = Wt[0]; K.L = Wt;
  } else if(ras === 'corgi'){
    // s8: röd och vit (v0) eller trefärgad med svart sadel (v1). Vitt på bröst, mage, nos, bläs och ben
    const R = rp(v ? [0xfcc884, 0xe8a058, 0xc07640, 0x905034] : [0xffb45c, 0xee8c38, 0xc46430, 0x90442c]); K = en(R);
    K.kropp = (t, tf, of) => of < -0.4 || (tf > 0.84 && of < 0.25) ? Wt[t] : v && of > -0.1 && tf < 0.82 ? D[t] : R[t]; K.hals = (t, tf, of) => of < -0.05 ? Wt[t] : R[t];
    K.skalle = (t, nx, ny) => (ny > 0.22 && nx > -0.3) || (nx > 0.6 && ny > -0.4) ? Wt[t] : R[t]; K.fram = (t, nx, ny) => Math.abs(nx) < 0.16 || (ny > 0.28 && Math.abs(nx) < 0.75) ? Wt[t] : R[t];
    K.nos = (t, tf, of) => of < 0.3 ? Wt[t] : R[t]; K.mule = Wt; K.ben = (t, tl, len) => tl > len * 0.35 ? Wt[tass(t, tl, len)] : R[t]; K.svans = t => (v ? D : R)[t]; K.L = Wt;
  } else if(ras === 'chihuahua'){
    // s8: ljus (v0) eller choklad (v1) med ljusare nos och bröst
    const R = rp(v ? [0xc48858, 0x9c6040, 0x744230, 0x522e2a] : [0xffe8b0, 0xf6c880, 0xd89c5c, 0xac7448]), Lj = ljus(R); K = en(R);
    K.kropp = (t, tf, of) => tf > 0.82 && of < 0.1 ? Lj[t] : R[t]; K.hals = (t, tf, of) => of < -0.2 ? Lj[t] : R[t]; K.nos = (t, tf, of) => of < 0.2 ? Lj[t] : R[t]; K.mule = Lj;
    K.fram = (t, nx, ny) => ny > 0.35 && Math.abs(nx) < 0.45 ? Lj[t] : R[t]; if(v) K.bryn = Lj[1];
  } else if(ras === 'schafer'){
    // s8: svart och tan (v0) med svart sadel, svart nos och svarta öron, eller helsvart (v1)
    const Tn = rp([0xfab868, 0xde9044, 0xb26634, 0x86462c]), Sv = rp([0x6c647c, 0x464054, 0x322c3e, 0x231e2c]);
    if(v){ K = en(Sv); K.mork = 1; K.mule = [Sv[0], Sv[0], Sv[1], Sv[2]]; K.oraIn = Sv[1]; K.ora = t => Sv[Math.min(3, t + 1)]; }
    else { K = en(Tn); K.kropp = (t, tf, of) => of > -0.15 && tf > 0.08 && tf < 0.86 ? Sv[t] : Tn[t]; K.hals = (t, tf, of) => of > 0.35 ? Sv[t] : Tn[t];
      K.skalle = (t, nx, ny) => nx > 0.35 && ny > -0.5 ? Sv[Math.min(3, t)] : nx < -0.4 && ny < -0.2 ? Sv[t] : Tn[t]; K.fram = (t, nx, ny) => ny > -0.05 && Math.abs(nx) < 0.42 ? Sv[t] : Tn[t];
      K.nos = t => Sv[t]; K.mule = [Sv[0], Sv[0], Sv[1], Sv[2]]; K.ora = t => Sv[Math.min(3, t + 1)]; K.oraIn = Sv[1]; K.svans = (t, tf) => tf > 0.3 ? Sv[t] : Tn[t]; K.bryn = Tn[0]; }
  } else if(ras === 'bernhardiner'){
    // s8: röd och vit (v0) eller mahogny och vit (v1): vit nos, bläs, bröst, mage, ben och svanstipp
    const R = rp(v ? [0xcc6c40, 0xa44c2e, 0x7c3428, 0x582424] : [0xf69c50, 0xd87434, 0xac502c, 0x7e382a]); K = en(R);
    K.kropp = (t, tf, of) => of < -0.3 || (tf > 0.78 && of < 0.45) ? Wt[t] : R[t]; K.hals = (t, tf, of) => of < 0.2 ? Wt[t] : R[t];
    K.skalle = (t, nx, ny) => (ny > 0.15 && nx > -0.35) || (nx > 0.5 && ny > -0.6) ? Wt[t] : R[t]; K.fram = (t, nx, ny) => Math.abs(nx) < 0.2 || (ny > 0.25 && Math.abs(nx) < 0.8) ? Wt[t] : R[t];
    K.nos = t => Wt[t]; K.mule = Wt; K.ben = (t, tl, len) => Wt[tass(t, tl, len)]; K.svans = (t, tf) => tf > 0.72 ? Wt[t] : R[t]; K.L = Wt;
  } else K = en(rp(v ? [0xffffee, 0xfceccc, 0xe6cca0, 0xc0a07c] : [0xffe08c, 0xf8bc58, 0xda8c3c, 0xac6434]));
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
  else if(B.nl > 1.2){ const m = R2(hr * 0.4 + B.nl * 0.3, B.ny + B.nr * 0.55); P.px(m[0], m[1], K.mun); P.px(m[0] + 1, m[1] + 0.4, K.mun); }
  // nosen: en svart tryffel längst fram
  const t = R2(hr * 0.4 + B.nl + B.nr * 0.5, B.ny - B.nr * 0.3), tx = Math.floor(t[0] - 0.5), ty = Math.floor(t[1] - 0.6); P.rect(tx, ty, 2, 2, OGA); P.px(tx, ty, 0x5c4a54);
  // ögat: stort och mörkt med en vit glimt
  const e = R2(hr * 0.22, -hr * 0.24), ex = Math.floor(e[0] - 0.5), eh = 3, ey = Math.floor(e[1] - 1);
  if(p.slut || p.blink){ P.rect(ex - 1, ey + eh - 1, 4, 1, K.mork ? K.R[0] : K.mun); P.px(ex - 1, ey + eh - 2, K.mork ? K.R[0] : K.mun); }
  else { P.rect(ex, ey, 2, eh, OGA); P.px(ex, ey, 0xffffff); P.px(ex + 1, ey + eh - 1, K.oga || 0x7a4c40); if(K.oga) P.px(ex, ey + eh - 1, K.oga);
    if(K.mork){ P.px(ex - 1, ey + 1, K.R[0]); P.px(ex, ey + eh, K.R[0]); P.px(ex + 1, ey + eh, K.R[0]); }
    if(K.bryn){ P.px(ex, ey - 1, K.bryn); P.px(ex + 1, ey - 1, K.bryn); } }
  if(!K.mork){ const q = R2(-hr * 0.02, hr * 0.42), c0 = P.get(Math.floor(q[0]), Math.floor(q[1])); if(c0 >= 0){ P.px(q[0], q[1], mix(c0, 0xf0708c, 0.5)); P.px(q[0] + 1, q[1], mix(c0, 0xf0708c, 0.34)); } }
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
const ROSETT_IK = ['.DDD........DDd.', 'DpDDD......DDmDd', 'DpDmDD.DD.DDDDDd', 'DDDDDDDpDdDDDDDd', 'DmDddDDDDdDddDmd', 'DDDDDDDDDdDDDDDd', 'DDDmD.DdD.DmDDdd', '.DDd..DddD.Ddd..', '.....Dd..Dd.....', '....DDd..DDd....', '....Dd....Dd....'];
// s9: temaplagget som ikon i Garderoben, temarutan och uppdragen (16×16): en stor rosett eller ett halsband med bricka
export function kladIkon(typ, s){ return memo('kik' + typ + s, () => { const P = Pix(16, 16), R = typ === 'luva' || typ === 'halsduk' ? null : kladR(s);
  // p7/p8: luvan och halsduken (s = id: guld, polka, strand …) och tröjan (s = 'hex' eller 'hex/hex') som Garderobens ikoner
  if(typ === 'luva'){ const L = luvaF(s); karta(P, 0, 0, LUVA_IK, { R: L[1], r: L[2], P: L[0], q: L[3] }); return ut(P); }
  if(typ === 'halsduk'){ const [A, B] = hdukF(s); karta(P, 0, 0, HDUK_IK, { R: A[1], r: A[2], e: B[1], f: B[2] }); return ut(P); }
  if(typ === 'troja'){ karta(P, 1, 2, TROJA_IK, { B: R[1], b: R[2], C: R[0], c: R[3], W: R.m != null ? R.m : R[0] }); return ut(P); }
  if(typ === 'rosett'){ karta(P, 0, 2, ROSETT_IK, { p: R[0], D: R[1], d: R[2], m: R.m != null ? R.m : R[1] }); return ut(P); }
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
    if(!simma){ const sk = (x, y) => { const c = P.get(Math.floor(x), Math.floor(y)); if(c >= 0) P.px(x, y, mix(mul(c, 0.84), 0x5a2a4a, 0.16)); };
      const bage = (c, r, a0, a1) => { let fx = -9, fy = -9; for(let a = a0; a <= a1; a += 12){ const x = Math.floor(c[0] + Math.cos(rad(a)) * r), y = Math.floor(c[1] + Math.sin(rad(a)) * r); if(x === fx && y === fy) continue; fx = x; fy = y; sk(x, y); } };
      if(B.rh > 2.6) bage([Hd[0] - B.rh * 0.1, Hd[1] + B.rh * 0.12], B.rh * (p.sitt ? 0.95 : 0.86), -52, 50);
      if(B.rc > 3.2 && !p.sitt) bage([Ch[0] + B.rc * 0.2, Ch[1] + B.rc * 0.2], B.rc * 0.8, 130, 205); }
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
  oval(P, cx, cy + ry + 3.6 * s, rx * (s > 2 ? 0.98 : 0.8), 5.2 * s, (t, nx, ny, px, py) => TR ? (py < ry2 + 2.6 * s && py > ry2 + 1.2 * s ? TR[0] : TR.m != null && py > ry2 + 3.4 * s && Math.floor((py - ry2) / (1.2 * s)) % 2 === 1 ? TR.m : TR[Math.min(3, t + 1)]) : K.hals(Math.min(3, t + 1), 0.5, -0.5, px, py));
  if(B.ora === 'hang') for(const d of [-1, 1]) kap(P, [cx + d * rx * 0.78, cy - ry * 0.5], 2.0 * s, [cx + d * rx * 1.02, cy - ry * 0.5 + B.ol * 1.35 * s], 2.2 * s, t => K.ora(Math.min(3, t + (d > 0 ? 1 : 0)), 0.5));
  if(B.ora === 'sta') for(const d of [-1, 1]){ const h = Math.round(6 * s * (FR.orh || 1)), bx0 = cx + d * rx * (FR.orx || 0.58), by = cy - ry * 0.55; for(let j = 0; j < h + Math.round(2 * s); j++){ const hw = (j + 1) * 0.46, mx = bx0 + d * (h - j) * (FR.orl ?? 0.1), y = Math.floor(by - h + j);
      for(let x = Math.round(mx - hw); x < Math.round(mx + hw); x++) P.px(x, y, j > h * 0.3 && Math.abs(x + 0.5 - mx) < hw - 1.1 * s ? (K.oraIn || mix(K.R[2], ROSA, 0.4)) : K.ora(d < 0 ? 0 : 1, 0)); } }
  oval(P, cx, cy, rx, ry, (t, nx, ny, px, py) => K.fram(t, nx, ny, px - fx, py - fy));
  if(B.ora === 'vik') for(const d of [-1, 1]) oval(P, cx + d * rx * 0.8, cy - ry * 0.62, 2.0 * s, 2.4 * s, t => K.ora(Math.min(3, t + (d > 0 ? 1 : 0)), 0));
  if(B.ora === 'pom'){ oval(P, cx, cy - ry * 0.85, 4.4 * s, 3.4 * s, t => K.L[t]); for(const d of [-1, 1]) oval(P, cx + d * rx * 1.0, cy + ry * 0.3, 2.8 * s, 3.9 * s, t => K.L[Math.min(3, t + 1)]); }
  // mulen, nosen och munnen
  oval(P, cx, cy + ry * my0, rx * ((FR.mw ?? 0.5) + 0.06), ry * ((FR.mh ?? 0.42) + 0.04), t => K.mule[Math.max(0, t - 1)]);
  if(FR.rynkor){ const rc = mix(K.R[2], OGA, 0.35); for(const d of [-1, 1]) P.rect(Math.round(cx + d * rx * 0.16 - (d < 0 ? 2 * s : 0)), Math.round(cy - ry * 0.6), Math.round(2 * s), Math.max(1, Math.round(s * 0.6)), rc); P.rect(Math.round(cx - 0.5 * s), Math.round(cy - ry * 0.45), Math.max(1, Math.round(s)), Math.max(1, Math.round(s * 0.6)), rc); }
  const nw = Math.round(3 * s), nh = Math.round(2 * s), nx0 = Math.round(cx - nw / 2), ny0 = Math.round(cy + ry * (my0 - 0.32)), mun = mix(K.mule[3], OGA, 0.5);
  P.rect(nx0, ny0, nw, nh, OGA); P.rect(nx0 + (nw > 3 ? 1 : 0), ny0, Math.max(1, q - 1), 1, 0x6a5862); if(nw > 4){ const m = P.get(nx0 - 1, ny0 + nh); P.px(nx0, ny0 + nh - 1, m); P.px(nx0 + nw - 1, ny0 + nh - 1, m); }
  const t1 = Math.max(1, Math.round(s / 2.2)), mx = Math.round(cx - q / 2), my = ny0 + nh, mm = Math.round(cx - t1 / 2); P.rect(mm, my, t1, q, mun); if(s < 2){ P.rect(mx - q, my + q, q, q, mun); P.rect(mx + q, my + q, q, q, mun); } else { P.rect(mm - 2 * q, my + q, 2 * q + t1, t1, mun); P.rect(mm + t1, my + q, 2 * q, t1, mun); P.rect(mm - 2 * q - t1, my + q - t1, t1, t1, mun); P.rect(mm + 2 * q + t1, my + q - t1, t1, t1, mun); }
  if(o.tunga){ P.rect(mx, my + q, q, q + (q > 1 ? q - 1 : 1), TUNGA[0]); P.rect(mx, my + q + q, q, Math.max(1, q - 1), TUNGA[1]); }
  // ögonen
  const ew = Math.max(2, Math.round(2.3 * s * (FR.oga || 1))), eh = Math.max(3, Math.round(3.4 * s * (FR.oga || 1))), ey = Math.round(cy - ry * 0.2 - eh / 2), g = Math.max(1, Math.round(s * 0.9));
  for(const d of [-1, 1]){ const ex = Math.round(cx + d * rx * 0.46 - ew / 2); P.rect(ex, ey, ew, eh, OGA); if(K.oga) P.rect(ex, ey + eh - g, ew, g, K.oga); P.rect(ex, ey, g, s > 1.2 && s < 2 ? 2 : g, 0xffffff); if(!K.oga) P.rect(ex + ew - g, ey + eh - g, g, g, 0x7a4c40); if(s >= 2){ P.px(ex, ey + eh - 1, -1); P.rect(ex + ew - 2, ey + eh - 2, 1, 1, 0xb07c5c); }
    if(K.mork) P.rect(ex, ey + eh, ew, 1, K.R[0]); if(K.bryn) P.rect(ex + (d < 0 ? ew - g : 0), ey - g - (q > 1 ? 1 : 0), g, g, K.bryn);
    if(!K.mork){ const bx0 = Math.round(cx + d * rx * 0.74 - q / 2), by = Math.round(cy + ry * 0.3), c = P.get(bx0, by); if(c >= 0) P.rect(bx0, by, q, q, mix(c, 0xf0708c, 0.5)); if(s < 2) P.px(bx0 + d, by, mix(c, 0xf0708c, 0.32)); } }
  if(o.halsband && !o.halsduk){ const R = kladR(o.halsband), y0 = Math.round(cy + ry * 0.98); for(let x = Math.round(cx - rx * 0.62); x <= cx + rx * 0.62; x++) for(let j = 0; j < q; j++) if(P.get(x, y0 + j) >= 0) P.px(x, y0 + j, R.m != null && Math.floor(x / q) % 3 === 0 && (q < 2 || j < q - 1) ? R.m : j ? R[2] : R[1]); P.rect(Math.round(cx - q / 2), y0 + q, q, q, GUL[1]); }
  // s2: julhalsduken – ett tjockt randigt band under hakan och en snibb som hänger ner till höger
  if(o.halsduk){ const [HDUK, HDUKG] = hdukF(o.halsduk), y0 = Math.round(cy + ry * 0.9), t = 2 * q, x0 = Math.round(cx - rx * 0.7), x1 = Math.round(cx + rx * 0.7);
    for(let x = x0; x <= x1; x++) for(let j = 0; j < t; j++){ const R = Math.floor((x - x0) / (2 * q)) % 3 === 1 ? HDUKG : HDUK; P.px(x, y0 + j, j < q * 0.6 ? R[0] : x > x1 - q ? R[2] : R[1]); }
    const sx = Math.round(cx + rx * 0.28); for(let j = 0; j < 3 * q; j++) for(let i = 0; i < 2 * q; i++){ const R = Math.floor(j / q) === 1 ? HDUKG : HDUK; P.px(sx + i, y0 + t + j, i >= q ? R[2] : R[1]); }
    for(let i = 0; i < 2 * q; i += Math.max(1, q)) P.rect(sx + i, y0 + t + 3 * q, Math.max(1, q - (q > 1 ? 1 : 0)), q, KANT[i ? 1 : 0]); }
  // s2: tomteluvan – vit kant över pannan, röd strut som lutar åt höger och en vit tofs
  if(o.luva){ const LUVA = luvaF(o.luva), y0 = Math.round(cy - ry * 0.86), h = Math.round(4 * s), x0 = Math.round(cx - rx * 0.86), x1 = Math.round(cx + rx * 0.86);
    for(let j = 1; j <= h; j++){ const a = Math.round(x0 + (j * rx * 0.8) / h), b = Math.round(x1 - (j * rx * 1.2) / h + j * 0.8); for(let x = a; x <= Math.max(a, b); x++) P.px(x, y0 - j, x <= a + (q > 1 ? 1 : 0) ? LUVA[0] : x >= b - (q > 1 ? 1 : 0) ? LUVA[2] : LUVA[1]); }
    const tx = Math.round(x1 - rx * 0.4 + h * 0.8), ty = y0 - h; P.rect(tx - q, ty, 2 * q, q, LUVA[1]); P.rect(tx + q, ty + q - (q > 1 ? 0 : 0), q, q, LUVA[2]);
    P.rect(tx + q, ty + 2 * q, 2 * q, 2 * q, KANT[0]); P.rect(tx + 2 * q, ty + 3 * q, q, q, KANT[2]);
    for(let j = 0; j < Math.max(2, 2 * q); j++) for(let x = x0 - q; x <= x1 + q; x++) P.px(x, y0 + j, j < q ? KANT[0] : x > x1 ? KANT[2] : KANT[1]); }
  else if(o.rosett) rosettRit(P, cx - rx * 0.7, cy - ry * 0.84, kladR(o.rosett), q); }
// u7: bysten i Garderoben – samma huvud som porträttet men ritat med 2,5 gånger så många bildpunkter (s = 2,5), så att hunden
// blir större utan att pixelstorleken ändras (1 bildpunkt = 2×2 överallt). Visar rosett, halsband och tröja.
export function hundByst(o){ o = o || {}; return memo('hby' + [o.ras, o.v & 1, o.rosett || 0, o.halsband || 0, o.troja || 0, o.luva || 0, o.halsduk || 0, o.tunga ? 1 : 0].join('|'), () => { const P = Pix(50, 60); huvudFram(P, 25, 25, o.ras, o.v | 0, 2.5, o); return ut(P); }); }
export function hundPortratt(o){ o = o || {}; return memo('hpo' + [o.ras, o.v & 1, o.rosett || 0, o.halsband || 0, o.luva || 0, o.halsduk || 0, o.okand ? 1 : 0].join('|'), () => { const P = Pix(24, 24), H = Pix(24, 24), K = PAPPER;
  P.ellips(11.5, 11.5, 11, 11, o.okand ? K[4] : TRA[3]); P.ellips(11.5, 11.5, 10, 10, o.okand ? K[2] : 0x9cd4e4); P.ellips(11, 11, 9, 9, o.okand ? K[2] : 0xc0ecf4); if(!o.okand){ P.rect(4, 5, 4, 1, 0xffffff); P.rect(5, 4, 2, 1, 0xffffff); } for(let y = 19; y < 23; y++) for(let x = 1; x < 23; x++) if(!o.okand && (x - 11.5) ** 2 + (y - 11.5) ** 2 <= 100) P.px(x, y, y === 19 ? GRAS[0] : GRAS[1]);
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
// en golvpunkt: breda plankor med ljus överkant, fog, skarvar i förband, ådring och en kvist ibland
function golvPx(x, y, GV = GOLV){ const r = y >> 3, m = y & 7, X = x + (r & 1) * 16, xs = X & 31, pl = X >> 5, t = hash(pl, r, 3), B = hash(pl, r, 9) < 0.35 ? mix(GV[1], GV[0], 0.45) : hash(pl, r, 9) > 0.8 ? mix(GV[1], GV[2], 0.4) : GV[1];
  if(m === 7) return GV[3]; if(xs === 31) return GV[2]; if(xs === 0) return mix(B, GV[0], 0.6); if(m === 0) return GV[0];
  const kx = 7 + ((hash(r, pl, 5) * 16) | 0); if(t < 0.3 && m >= 3 && m <= 4 && xs >= kx && xs <= kx + 2) return m === 3 && xs === kx + 1 ? GV[3] : GV[2];
  if(m === 6) return mix(B, GV[2], 0.5); const s = hash(r, pl, 11); if((m === 2 || m === 5) && xs > 3 + s * 12 && xs < 11 + s * 16) return mix(B, m === 2 ? GV[2] : GV[0], 0.38); return B; }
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
  P.ellips(c, c, 15, 15, o.okand ? K[4] : GRAS[3]); P.ellips(c, c, 14, 14, o.okand ? K[2] : GRAS[1]); P.ellips(c, c, 13, 13, o.okand ? K[2] : 0x9cd4e4); P.ellips(c - 0.5, c - 0.5, 12, 12, o.okand ? K[2] : 0xc0ecf4);
  if(!o.okand){ P.rect(5, 8, 6, 1, 0xffffff); P.rect(6, 7, 3, 1, 0xffffff); P.rect(22, 6, 4, 1, 0xffffff); for(let y = 25; y < 30; y++) for(let x = 2; x < 30; x++) if((x - c) ** 2 + (y - c) ** 2 <= 169) P.px(x, y, y === 25 ? GRAS[0] : GRAS[1]); }
  huvudFram(H, 16, 14.5, o.ras, o.v | 0, 1.35, {}); H.kontur();
  for(let y = 0; y < 32; y++) for(let x = 0; x < 32; x++){ const q = H.get(x, y); if(q < 0 || (x - c) ** 2 + (y - c) ** 2 > 13.6 ** 2) continue; P.px(x, y, o.okand ? K[3] : q); }
  if(o.okand) karta(P, 14, 9, ['.NNN.', 'N...N', '...N.', '..N..', '.....', '..N..'], { N: K[1] });
  return P.canvas(); }); }
function stalldorr(P, x, y, w, h){ const R = STALLR, m = y + (h >> 1) - 1; for(let j = 0; j < h; j++) for(let i = 0; i < w; i++) P.px(x + i, y + j, i % 3 === 0 ? R[2] : i % 3 === 1 ? R[0] : R[1]);
  P.ram(x, y, w, h, VITT[0]); P.rect(x + w - 1, y + 1, 1, h - 1, VITT[2]); P.rect(x + 1, y + h - 1, w - 1, 1, VITT[2]); P.rect(x + 1, m, w - 2, 2, VITT[0]); P.rect(x + 1, m + 1, w - 2, 1, VITT[2]);
  P.rect(x + 2, y + 3, w - 4, m - y - 5, 0x9cdcf0); P.rect(x + 2, y + 3, w - 4, 3, 0xc8f0fa); P.linje(x + 3, y + 8, x + w - 4, y + 4, 0xffffff); P.ram(x + 2, y + 2, w - 4, m - y - 4, VITT[0]); P.rect(x + (w >> 1), y + 3, 1, m - y - 6, VITT[0]);
  P.linje(x + 1, m + 3, x + w - 2, y + h - 2, VITT[0]); P.linje(x + w - 2, m + 3, x + 1, y + h - 2, VITT[0]); }
// vinter (s2): snö på marken och på kullarna utanför, snöigt glas i den stängda dörren och en julkrans på den
const SNO = [0xfffaf0, 0xf0e8e0, 0xd8d4d8, 0xc0bcc8], GRAN = [0x86c04a, 0x4c8a36, 0x386c2e, 0x285a2c];
// a10: 'glipa' och 'halv' är de två bilderna när dörren slås upp på morgonen (bladen 8 och 5 bildpunkter breda)
const DORRBLAD = { glipa: 8, halv: 5 };
function dorrbladSmal(P, x, w, R){ for(let j = 0; j < 32; j++) for(let i = 0; i < w; i++) P.px(x + i, j, i % 3 === 0 ? R[2] : i % 3 === 1 ? R[0] : R[1]);
  P.ram(x, 0, w, 32, VITT[0]); P.rect(x + w - 1, 1, 1, 31, VITT[2]); P.rect(x + 1, 31, w - 1, 1, VITT[2]); P.rect(x + 1, 15, w - 2, 2, VITT[0]); P.rect(x + 1, 16, w - 2, 1, VITT[2]);
  if(w >= 5){ P.rect(x + 2, 3, w - 4, 9, 0x9cdcf0); P.rect(x + 2, 3, w - 4, 3, 0xc8f0fa); P.px(x + 2, 4, 0xffffff); } P.linje(x + 1, 18, x + w - 2, 30, VITT[0]); }
export function dorr(lage, vinter){ lage = lage === 'oppen' || lage === 'kvall' || DORRBLAD[lage] ? lage : 'stangd'; const regn = vinter === 'regn'; vinter = !!vinter && !regn; return memo('dorr' + lage + vinter + regn, () => { const P = Pix(22, 32), kv = lage === 'kvall';   // s9: vinter = 'regn' ger grå regnhimmel
  if(lage === 'stangd'){ stalldorr(P, 0, 0, 11, 32); stalldorr(P, 11, 0, 11, 32); for(const x of [9, 12]){ P.rect(x, 18, 1, 3, GUL[1]); P.px(x, 18, GUL[0]); P.px(x, 20, GUL[3]); }
    if(vinter){ for(const x of [3, 14]){ P.rect(x, 9, 5, 2, SNO[0]); P.px(x + 1, 8, SNO[0]); P.px(x, 5, 0xffffff); P.px(x + 3, 6, 0xffffff); P.px(x + 4, 4, 0xffffff); }
      for(let y = 18; y < 29; y++) for(let x = 5; x < 17; x++){ const d = Math.hypot(x + 0.5 - 11, y + 0.5 - 23); if(d > 2.4 && d < 5.4) P.px(x, y, GRAN[(x - 11) + (y - 23) * 1.2 < -3 ? 0 : (x - 11) + (y - 23) > 3 ? 2 : (x + y) & 1 ? 1 : 2]); }
      for(const [x, y] of [[7, 21], [14, 20], [8, 26], [15, 25], [11, 18]]) P.px(x, y, ROD[1]); karta(P, 9, 27, ['RR.RR', '.Rrr.', 'R...r'], {}); }
    return P.canvas(); }
  const H = kv ? [0xc87898, 0xec8c7c, 0xf8b070, 0xffd890] : vinter ? [0xc0d4ec, 0xd0def0, 0xe0e8f4, 0xf0f4fa] : regn ? [0x8490a8, 0x94a0b4, 0xa4b0c2, 0xb8c2d0] : [0x84d0f0, 0xa0dcf4, 0xbce8f6, 0xdcf6fa];
  const Gr = vinter ? (kv ? [0xfff0e0, 0xf4dcc8, 0xd8bca8] : [SNO[0], SNO[1], SNO[2]]) : kv ? [0xc8c464, 0x9ca850, 0x748844] : [GRAS[0], GRAS[1], GRAS[2]];
  for(let y = 0; y < 20; y++) P.rect(0, y, 22, 1, H[Math.min(3, y / 5 | 0)]);
  if(kv){ P.ellips(11, 18, 5, 5, 0xffe89c); P.ellips(11, 18, 4, 4, 0xfff8d0); P.rect(3, 6, 6, 1, 0xffc8b0); P.rect(13, 10, 6, 1, 0xffd8a8); }
  else { P.ellips(7, 5, 3, 1, 0xffffff); P.rect(4, 6, 8, 1, 0xffffff); P.rect(6, 3, 3, 1, 0xffffff); P.rect(4, 7, 8, 1, H[3]); P.rect(14, 10, 5, 1, 0xffffff); P.rect(15, 9, 3, 1, 0xffffff); }
  const kulle = vinter ? [0xffffff, 0xe0e8f2] : kv ? [0xb89c68, 0x9c8458] : [0x9cd49c, 0x7cbc84]; for(let x = 0; x < 22; x++){ const h = Math.round(3 + 1.8 * Math.sin(x / 3.2 + 0.6)); P.rect(x, 20 - h, 1, h, kulle[1]); P.px(x, 20 - h, kulle[0]); }
  // träden vid vägen: lövträd på sommaren, snöiga granar på vintern
  for(const x of [3, 18]) if(vinter){ for(let j = 0; j < 7; j++) P.rect(x - (j >> 1), 12 + j, 1 + 2 * (j >> 1), 1, j & 1 ? GRAN[2] : SNO[0]); P.px(x, 19, TRA[3]); } else { P.rect(x, 17, 1, 4, TRA[3]); P.ellips(x, 15, 2, 2, kv ? 0x6c7c3c : GRAS[3]); P.ellips(x - 1, 14, 1, 1, kv ? 0x98a44c : GRAS[1]); }
  P.rect(0, 20, 22, 12, Gr[1]); P.rect(0, 20, 22, 1, Gr[0]); for(let i = 0; i < 9; i++){ const x = (hash(i, 1, 77) * 20) | 0, y = 22 + ((hash(i, 2, 77) * 9) | 0); P.px(x, y, i & 1 ? Gr[0] : Gr[2]); P.px(x + 1, y - 1, i & 1 ? Gr[0] : Gr[2]); }
  const V = vinter ? (kv ? [0xf4e0cc, 0xdcc0a8] : [0xece4dc, 0xccc4c4]) : kv ? [0xf0d098, 0xc89c60] : [SAND[0], SAND[2]]; for(let y = 20; y < 32; y++){ const w = 2 + ((y - 20) * 0.6 | 0), cx = 11 + Math.round(Math.sin((31 - y) / 4) * 1.2); P.rect(cx - w, y, w * 2, 1, V[0]); P.px(cx - w, y, V[1]); P.px(cx + w - 1, y, V[1]); if(y % 4 === 1) P.px(cx + 1, y, V[1]); }
  if(!vinter) for(const [x, y, c] of [[4, 24, ROSA], [18, 23, 0xfff8ec], [3, 28, GUL[1]], [19, 28, ROSA]]){ P.px(x, y, c); P.px(x, y + 1, Gr[2]); }
  // a10: på väg upp syns bladen snett, smalare för varje bild
  if(DORRBLAD[lage]){ const w = DORRBLAD[lage]; dorrbladSmal(P, 0, w, STALLR); dorrbladSmal(P, 22 - w, w, [STALLR[0], STALLR[2], STALLR[3]]); P.rect(w - 2, 18, 1, 2, GUL[1]); P.rect(23 - w, 18, 1, 2, GUL[1]); return P.canvas(); }
  for(const x of [0, 19]){ P.rect(x, 0, 3, 32, STALLR[x ? 1 : 2]); P.rect(x ? 21 : 0, 0, 1, 32, VITT[x ? 2 : 0]); P.rect(x ? 19 : 2, 0, 1, 32, STALLR[3]); P.rect(x, 0, 3, 1, VITT[0]); P.rect(x, 15, 3, 2, VITT[0]); P.rect(x, 16, 3, 1, VITT[2]); P.rect(x, 31, 3, 1, VITT[2]); }
  return P.canvas(); }); }
function ringklocka(P, x, y){ karta(P, x, y, ['...G...', '..YGg..', '.YYGGg.', '.YGGGg.', 'uUTTTtu'], {}); }
function kexburk(P, x, y){ P.rect(x, y + 2, 10, 9, 0xd4eef2); P.rect(x, y + 3, 1, 7, 0xffffff); P.rect(x + 9, y + 2, 1, 9, 0x9cc4d0); P.rect(x + 1, y + 10, 8, 1, 0x9cc4d0);
  for(const [dx, dy] of [[1, 6], [4, 5], [6, 7], [2, 8], [5, 9], [7, 5]]){ P.rect(x + dx, y + dy, 2, 2, 0xdc9c54); P.px(x + dx, y + dy, 0xf8cc8c); P.px(x + dx + 1, y + dy + 1, 0xb07438); }
  P.rect(x, y, 10, 2, ROD[1]); P.rect(x, y, 10, 1, ROD[0]); P.rect(x + 9, y, 1, 2, ROD[2]); P.rect(x + 4, y - 1, 2, 1, ROD[2]); P.rect(x + 2, y + 3, 1, 2, 0xffffff); }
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
  if(typ === 'ben'){ const W2 = [0xffffff, 0xfff4dc, 0xe8d4ac, 0xcdb082]; const inne = (x, y, k) => (Math.abs(x) <= rx * 0.8 && Math.abs(y) <= ry * 0.5 - k) || (((Math.abs(x) - rx * 0.78) / (rx * 0.22 - k)) ** 2 + ((Math.abs(y) - ry * 0.45) / (ry * 0.55 - k)) ** 2 <= 1);
    for(let y = -ry; y <= ry + 1; y++) for(let x = -rx; x <= rx; x++){ if(!inne(x, y, 0)){ if(inne(x, y - 1, 0)) M.px(mx + x, my + y, W2[3]); continue; } M.px(mx + x, my + y, !inne(x, y, 1) ? W2[2] : (x + y * 2) % 5 === 0 ? W2[2] : y < -ry * 0.2 ? W2[0] : W2[1]); } return; }
  const F = typ === 'bla' ? [BLA[3], BLA[1], 0xfff8ec, BLA[2], BLA[0]] : typ === 'mossa' ? [GRON[3], GRON[1], 0xfff0c8, GRON[2], 0xa8e07c] : [ROD[3], ROD[1], 0xfff0d0, ROD[2], 0xf8b08c];
  const RAND = [ROD[1], 0xf6a04a, GUL[1], GRON[1], BLA[1], LILA[1]];
  if(rx > 12) for(let x = -rx + 1; x < rx; x += 2){ const y = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2)); M.px(mx + x, my + Math.round(y) + 1, typ === 'randig' ? 0x8c5a3c : F[3]); }   // fransarna
  for(let y = -ry; y <= ry; y++) for(let x = -rx; x <= rx; x++){ const d = Math.sqrt((x / rx) ** 2 + (y / ry) ** 2); if(d > 1) continue;
    if(typ === 'randig'){ const i = Math.min(5, Math.floor(d * 6)); M.px(mx + x, my + y, d > 0.94 ? 0x8c5a3c : (x + y) % 4 === 0 ? mul(RAND[5 - i], 0.88) : RAND[5 - i]); continue; }
    const v = Math.abs(Math.floor((x + (y > 0 ? 2 : 0)) / 3)) & 1; M.px(mx + x, my + y, d > 0.95 ? F[0] : d > 0.82 ? F[1] : d > 0.74 ? F[2] : d > 0.6 ? (v && rx > 12 ? F[4] : F[1]) : d > 0.52 ? F[2] : d > 0.46 ? F[3] : F[1]); }
  if(typ === 'mossa'){ for(let i = -4; i <= 4; i++) M.px(mx + i, my + Math.round(i * 0.4), F[2]); for(const s of [-1, 1]) for(let i = 0; i < 3; i++) M.rect(mx - 2 + i * 2, my + s * 2 - (i > 1 ? s : 0), 2, 1, F[4]); return; }
  if(typ !== 'randig' && rx >= 20) tassRit(M, mx - 3, my - 3, F[2], F[2]); }
const vaggPx = (x, y, tapet) => { const V = KRAM, m = x % 8;
  if(y === 0) return TRA[1]; if(y === 1) return TRA[0]; if(y === 2) return TRA[3];
  if(y < 24){ const c = TAPET[tapet] ? TAPET[tapet](x, y) : m === 7 ? V[2] : m === 0 ? 0xfffaec : y === 13 && hash(x >> 3, 1, 8) < 0.4 && m > 1 && m < 5 ? V[1] : V[0]; return y === 3 ? mix(c, 0x3a2036, 0.16) : c; }
  if(y === 24) return TRA[0]; if(y === 25) return TRA[1]; if(y === 26) return TRA[3]; if(y === 36) return TRA[1]; if(y === 37) return TRA[4];
  const p = x % 14; if(p === 0) return TRA[1]; if(p === 13) return TRA[3]; if(y === 28 || y === 34) return p > 1 && p < 12 ? (y === 28 ? TRA[3] : TRA[1]) : TRA[2]; if((p === 2 || p === 11) && y > 28 && y < 34) return p === 2 ? TRA[3] : TRA[1]; return p > 2 && p < 11 && y > 28 && y < 34 ? mix(TRA[2], TRA[1], 0.3) : TRA[2]; };
export function lobby(b, utanTavlor, tapet, golvTyp, matta){ b = Math.max(120, (b | 0) || 187); return memo('lobby' + b + (utanTavlor ? 'u' : '') + [tapet || '', golvTyp || '', matta || ''].join('|'), () => { const M = Pix(b, 64), P = Pix(b, 64);
  for(let y = 0; y < 38; y++) for(let x = 0; x < b; x++) M.px(x, y, vaggPx(x, y, tapet));
  golvYta(M, 0, 38, b, 26, 0, 0, golvTyp); M.rect(0, 38, b, 1, 0x1e1a14, 0.26); M.rect(0, 39, b, 1, 0x1e1a14, 0.12);
  // solen genom fönstret
  for(let y = 41; y < 62; y++) for(const d of [0, 12]) for(let i = 0; i < 10; i++) M.px(82 + d + i + ((y - 41) >> 1), y, 0xfff4c8, 0.18);
  mattaRit(M, Math.round(b * 0.46), 52, 36, 9, matta);
  // dörrkarmen (öppningen x 4–26, y 4–36), dörrmattan och krokarna med koppel
  M.rect(0, 0, 30, 38, VITT[0]); M.rect(0, 0, 30, 1, 0xffffff); M.rect(29, 1, 1, 37, VITT[2]); M.rect(2, 2, 26, 1, VITT[2]); M.rect(4, 4, 22, 33, INNE); M.rect(30, 3, 1, 35, 0x1e1a14, 0.2);
  M.rect(4, 38, 23, 4, 0xb87c48); M.rect(4, 38, 23, 1, 0xd89c60); M.rect(4, 41, 23, 1, 0x8c5a34); for(let x = 6; x < 26; x += 3) M.px(x, 40, 0xe8b878);
  if(!utanTavlor) for(const [x, c] of [[37, 0], [55, 1]]){ if(x + 14 > b - 56) continue; P.rect(x, 7, 14, 13, c ? TRA[2] : GUL[2]); P.rect(x, 7, 14, 1, c ? TRA[0] : GUL[0]); P.rect(x + 2, 9, 10, 9, c ? 0xd8f4d0 : 0xffe4dc); if(c) tassRit(P, x + 4, 10, GRON[2], GRON[3]); else hjartaRit(P, x + 5, 11); P.px(x + 3, 10, 0xffffff); M.rect(x, 20, 15, 1, 0x1e1a14, 0.16); }
  if(b > 170){ lobbyFonster(M, P, 78, 4);
    M.rect(109, 9, 20, 2, TRA[2]); M.rect(109, 9, 20, 1, TRA[0]); for(const [x, C, l] of [[111, ROD, 9], [117, BLA, 11], [123, GRON, 8]]){ P.px(x + 1, 11, GUL[1]); for(let j = 0; j < l; j++){ P.px(x, 12 + j, C[1]); P.px(x + 2, 12 + j, C[2]); } P.px(x + 1, 12 + l, C[1]); P.px(x + 1, 11, GUL[1]); }
    // hyllan bakom disken med handdukar, en bok och en liten pokal
    M.rect(b - 48, 13, 40, 2, TRA[1]); M.rect(b - 48, 13, 40, 1, TRA[0]); M.rect(b - 48, 15, 40, 1, TRA[3]); M.rect(b - 48, 16, 40, 1, 0x1e1a14, 0.14); for(const [i, C] of [ROSA, 0x8cc8f0, 0xfff0a0].entries()){ P.rect(b - 46, 11 - i * 2, 9, 2, C); P.rect(b - 46, 12 - i * 2, 9, 1, mul(C, 0.84)); }
    for(const [x, C, h] of [[b - 34, ROD, 7], [b - 31, BLA, 8], [b - 28, GRON, 6]]){ P.rect(x, 13 - h, 3, h, C[1]); P.rect(x, 13 - h, 1, h, C[0]); P.px(x + 1, 15 - h, 0xfff8ec); }
    karta(P, b - 21, 5, ['GYYYGGg', 'g.YGg.g', '.gYGgg.', '..YGg..', '...G...', '..GGg..', '.TTTTt.', '.ttttt.'], {}); }
  krukvaxt(P, 34, 38);
  // disken: skiva, infällda speglar och en tass i mässing
  const dx = b - 52, dy = 30; P.rect(dx, dy + 6, 44, 20, TRA[2]); P.rect(dx, dy + 6, 44, 1, TRA[4]); P.rect(dx, dy + 6, 1, 20, TRA[1]); P.rect(dx + 43, dy + 6, 1, 20, TRA[3]); P.rect(dx, dy + 24, 44, 2, TRA[3]);
  for(const [x, w] of [[2, 11], [15, 14], [31, 11]]){ P.ram(dx + x, dy + 9, w, 13, TRA[3]); P.rect(dx + x + 1, dy + 10, w - 2, 11, TRA[1]); P.rect(dx + x + 1, dy + 10, w - 2, 1, TRA[3]); P.rect(dx + x + 1, dy + 20, w - 2, 1, TRA[0]); P.rect(dx + x + w - 1, dy + 9, 1, 13, TRA[0]); }
  tassRit(P, dx + 19, dy + 12, GUL[1], GUL[2]);
  P.rect(dx - 2, dy, 48, 6, TRA[1]); P.rect(dx - 2, dy, 48, 3, TRA[0]); P.rect(dx - 2, dy, 48, 1, 0xf6d09c); P.rect(dx - 2, dy + 5, 48, 1, TRA[3]);
  P.rect(dx + 16, dy + 1, 9, 3, 0xfff8ec); P.rect(dx + 20, dy + 1, 1, 3, VITT[2]); P.rect(dx + 17, dy + 2, 2, 1, BLA[1]); P.rect(dx + 22, dy + 2, 2, 1, ROD[1]);
  ringklocka(P, dx + 6, dy - 4); kexburk(P, dx + 31, dy - 10);
  P.kontur(); M.skugga(dx + 22, dy + 26, 25, 2, 0.26); M.skugga(34, 40, 5, 1, 0.24);
  return lager(b, 64, M, P); }); }
// s11: lamporna i lobbyns tak (b × 22 bp, läggs över lobbyn): två lyktor, tre rispappersklot, en ljusslinga som blinkar
// (fi 0/1) och en ljuskrona över mattan. Skenet är två platta ringar i ljust gult.
export function lampor(b, typ, fi){ b = Math.max(120, b | 0); const f = (fi | 0) & 1; return memo('lampor' + b + typ + (typ === 'slinga' ? f : 0), () => { const P = Pix(b, 22), S2 = Pix(b, 22), K = TRA[4];
  const sladd = (x, l) => S2.rect(x, 0, 1, l, K), sken = (x, y, r) => { S2.ellips(x, y, r, r, 0xfff0a0, 0.16); S2.ellips(x, y, r - 3, r - 3, 0xfff0a0, 0.3); };
  if(typ === 'lykta') for(const x of [48, 112]){ sken(x, 10, 9); sladd(x, 4); P.rect(x - 1, 3, 3, 1, GUL[2]); P.rect(x - 2, 4, 5, 1, GUL[1]); P.rect(x - 3, 5, 7, 1, GUL[2]); P.rect(x - 3, 6, 7, 8, GUL[3]); P.rect(x - 2, 6, 5, 7, 0xffe89c); P.rect(x - 2, 6, 2, 4, 0xfffbe4); P.rect(x + 2, 6, 1, 7, 0xf2c860); P.rect(x, 8, 1, 3, 0xff9c40); P.px(x, 7, 0xffd060); P.rect(x - 3, 13, 7, 2, GUL[2]); P.rect(x - 3, 13, 7, 1, GUL[1]); }
  if(typ === 'klot') for(const [x, l] of [[44, 4], [84, 7], [124, 5]]){ sken(x, l + 4, 8); sladd(x, l); for(let y = -5; y <= 4; y++) for(let i = -5; i <= 4; i++){ const d = Math.hypot(i + 0.5, y + 0.5); if(d > 4.9) continue; P.px(x + i, l + 4 + y, y % 2 === 0 && d > 2.4 ? (i > 1 ? 0xe0c8a0 : 0xf4e4c4) : d < 2.6 ? 0xfffbe0 : i + y > 3 ? 0xeed8b0 : 0xfff4dc); } P.rect(x - 2, l - 1, 4, 1, TRA[2]); }
  if(typ === 'slinga'){ const C4 = [ROD[1], GUL[1], GRON[1], BLA[1], ROSA]; let n = 0;
    for(let x = 32; x < b - 2; x++){ const y = 2 + Math.round(Math.abs(Math.sin((x - 32) / 22 * Math.PI)) * 4); S2.px(x, y, K);
      if((x - 32) % 8 === 4){ const c = C4[n % 5], pa = ((n + f) & 1) === 0; if(pa) S2.ellips(x, y + 3, 3, 3, mix(c, 0xffffff, 0.6), 0.4); P.rect(x, y + 1, 2, 1, TRA[3]); P.rect(x, y + 2, 2, 3, pa ? mix(c, 0xffffff, 0.35) : mul(c, 0.72)); if(pa) P.px(x, y + 2, 0xffffff); n++; } } }
  if(typ === 'krona'){ const x = Math.round(b * 0.46); sken(x, 8, 12); sladd(x, 4); P.rect(x - 1, 3, 3, 9, GUL[1]); P.px(x - 1, 4, GUL[0]); P.px(x + 1, 8, GUL[3]); for(const s of [-1, 1]){ P.linje(x + s, 10, x + s * 4, 12, GUL[2]); P.linje(x + s * 4, 12, x + s * 9, 9, GUL[1]); } P.rect(x - 9, 9, 19, 1, GUL[1]);
    for(const i of [-9, -5, 0, 5, 9]){ const a = x + i - (i > 0 ? 1 : 0); P.rect(a, 6, 2, 3, 0xfff8ec); P.rect(a, 4, 1, 2, 0xffb040); P.px(a, 4, 0xfff0a0); if(i){ P.px(a, 13, 0xd4f4fc); P.px(a, 14, 0x98d0f0); } }
    P.rect(x - 2, 12, 5, 2, GUL[2]); P.rect(x - 2, 12, 3, 1, GUL[0]); P.px(x, 14, 0xd4f4fc); P.px(x, 15, 0x98d0f0); }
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

// s2: julgranen i lobbyn (26×42): fyra våningar granris med snötyngda spetsar, kulor och ljus som blinkar (fi 0/1), en
// flätad korg som fot och tre klappar. lyx = Julkorgens gran med guldgirlang och guldkulor (p7).
export function julgran(fi, lyx){ const f = (fi | 0) & 1; return memo('gran' + f + (lyx ? 'l' : ''), () => { const P = Pix(26, 42), cx = 12.5;
  for(let t = 3; t >= 0; t--){ const y0 = 5 + t * 7, h = 10, bas = 5 + t * 2.3; for(let j = 0; j < h; j++){ const hw = Math.min(12, 0.8 + (bas - 0.8) * Math.pow(j / (h - 1), 0.8)), y = y0 + j; for(let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++){ const s = (x - cx) / hw, tagg = j === h - 1 && ((x + t) & 1); if(tagg) continue; P.px(x, y, j >= h - 2 ? GRAN[3] : s < -0.45 ? GRAN[0] : s < 0.25 ? GRAN[1] : GRAN[2]); if(j > 2 && j < h - 2 && (x * 3 + y * 5) % 7 === 0) P.px(x, y, s < 0 ? GRAN[1] : GRAN[3]); } if(j === h - 3){ P.px(Math.ceil(cx - hw), y, SNO[0]); P.px(Math.ceil(cx - hw) + 1, y, SNO[0]); P.px(Math.floor(cx + hw), y, SNO[1]); } } }
  for(let t = 0; t < 4; t++){ const y0 = 10 + t * 7, n = 5 + t * 2; for(let i = 0; i < n; i++){ const x = Math.round(cx - n * 0.62 + i * 1.3), y = y0 + Math.round(Math.sin(i / (n - 1) * Math.PI) * 2); if(P.get(x, y) < 0) continue; if(lyx) P.px(x, y, i & 1 ? GUL[1] : GUL[0]); else if(!(i & 1)) P.px(x, y, (i / 2 + t + f) % 2 ? 0xfff6b8 : 0xf6a04a); } }
  for(const [x, y, c] of lyx ? [[9, 14, GULR], [15, 18, RODR], [7, 24, GULR], [17, 26, GULR], [11, 30, RODR], [18, 32, GULR], [6, 32, GULR]] : [[9, 14, RODR], [15, 18, GULR], [7, 24, BLAR], [17, 26, RODR], [11, 30, GULR], [5, 32, RODR], [18, 32, BLAR]]){ P.rect(x, y, 2, 2, c[1]); P.px(x, y, c[0]); P.px(x + 1, y + 1, c[2]); }
  karta(P, 9, 0, ['...G...', '..YGg..', 'YYYGGgg', '.YYGGg.', '..YGg..', '.YG.Gg.'], {}); if(lyx) for(const [x, y] of f ? [[7, 1], [18, 4]] : [[18, 1], [7, 4]]) P.px(x, y, 0xffffff);
  P.rect(11, 35, 3, 2, TRA[3]); P.rect(8, 37, 9, 5, TRA[1]); P.rect(8, 37, 9, 1, TRA[0]); for(let y = 38; y < 42; y++) for(let x = 8; x < 17; x++) if((x + y) & 1) P.px(x, y, x > 14 ? TRA[3] : TRA[2]);
  bx(P, 0, 35, 7, 7, BLAR); P.rect(3, 35, 2, 7, GUL[1]); P.rect(3, 35, 1, 7, GUL[0]); P.rect(2, 34, 2, 1, GUL[1]); P.rect(5, 34, 1, 1, GUL[1]); bx(P, 18, 37, 7, 5, RODR); P.rect(21, 37, 1, 5, 0xfff8ec); P.rect(18, 39, 7, 1, 0xfff8ec); P.px(20, 36, 0xfff8ec); P.px(22, 36, 0xfff8ec);
  return ut(P, [12.5, 41, 12, 1]); }); }
// ---------- stationerna (92×52) ----------
const VH = 13;
// rummens färger: k = listen och framväggens kant, v(x, y) = bakväggens mönster (y 2–10)
const RUMT = {
  mat: { k: [0xf8b090, 0xdc7458, 0xb04e3c, 0x7c322c], v: (x, y) => (x % 8 < 4 ? 0xfff2ce : 0xfbe0a6) },
  bad: { k: [0xb4eaf2, 0x62bcd4, 0x3c8eac, 0x285e7c], v: (x, y) => (y === 8 ? 0x62bcd4 : y === 9 ? 0x8cd4e4 : (x + (y > 5 ? 3 : 0)) % 6 === 0 || y === 5 ? 0xf6fcfc : y === 2 || y === 6 ? 0xdaf4f8 : 0xc2e8f0) },
  sov: { k: [0xd8b8f0, 0xa07cd0, 0x7450a4, 0x4c3278], v: (x, y) => { const h = hash(x, y, 21); return h > 0.975 ? 0xfff0a0 : h > 0.95 ? 0x9490d0 : y < 6 ? 0x4a4688 : 0x565298; } },
  fon: { k: [0xffc8da, 0xf08cb0, 0xc4608a, 0x8c3c64], v: (x, y) => (x % 10 === 7 && (y === 5 || y === 6) ? 0xf49cbc : x % 10 === 2 && (y === 8 || y === 3) ? 0xf8b0ca : 0xffe2ea) },
  pool: { k: [0xffeaa0, 0xf4c44c, 0xcc9430, 0x94641e], v: (x, y) => { const w = 6 + Math.round(Math.sin(x / 2.6) * 1.1); return y === w ? 0xffffff : y > w ? (y === w + 1 ? 0x8cdcec : 0x5cbcdc) : 0xd4f2f8; } },
  vet: { k: [0xb8f0d4, 0x68c8a0, 0x429a78, 0x2c6c56], v: (x, y) => (y === 7 ? 0xffffff : y > 7 ? (x % 7 === 6 ? 0x9cd8bc : 0xb4e6cc) : 0xeefaf2) },
};
// bakväggen: list, mönster, golvlist och skuggan den kastar på golvet
function rumVagg(M, id){ const T = RUMT[id], K = T.k; for(let x = 0; x < SW; x++){ M.px(x, 0, K[0]); M.px(x, 1, K[2]); for(let y = 2; y < 11; y++) M.px(x, y, y === 2 ? mix(T.v(x, y), 0x3a2036, 0.14) : T.v(x, y)); M.px(x, 11, VITT[0]); M.px(x, 12, VITT[2]); }
  M.rect(2, 13, SW - 4, 1, 0x1e1a14, 0.24); M.rect(2, 14, SW - 4, 1, 0x1e1a14, 0.12); }
// sidorna och den låga framväggen med en öppning på mitten
function rumFram(P, id){ const K = RUMT[id].k; for(const x of [0, SW - 2]){ P.rect(x, 0, 2, 47, K[1]); P.rect(x, 0, 1, 47, x ? K[1] : K[0]); P.rect(x + 1, 0, 1, 47, K[2]); }
  for(const [a, b] of [[0, 30], [62, SW]]){ P.rect(a, 46, b - a, 1, K[0]); P.rect(a, 47, b - a, 1, K[1]); P.rect(a, 48, b - a, 4, VITT[1]); P.rect(a, 48, b - a, 1, VITT[2]); P.rect(a, 51, b - a, 1, mix(VITT[2], 0x9c7a48, 0.4)); for(let x = a + 5; x < b - 1; x += 6) P.rect(x, 49, 1, 2, VITT[2]); }
  for(const x of [28, 61]){ P.rect(x, 43, 3, 9, K[1]); P.rect(x, 43, 1, 9, K[0]); P.rect(x + 2, 44, 1, 8, K[2]); P.rect(x, 43, 3, 1, 0xfff8ec); } }
// uterummen: en lummig häck och ett vitt spjälstaket framför
function haeck(M){ for(let y = 0; y < 12; y++) for(let x = 0; x < SW; x++){ const b = (x + (y >> 2) * 3) % 7, c = y & 3, h = hash((x + (y >> 2) * 3) / 7 | 0, y >> 2, 31); M.px(x, y, y > 9 ? GRAS[4] : c === 0 && b > 0 && b < 5 ? (h < 0.5 ? GRAS[1] : GRAS[2]) : c === 3 || b === 6 ? GRAS[4] : GRAS[3]); }
  for(let i = 0; i < 7; i++){ const x = 48 + ((hash(i, 4, 33) * 40) | 0), y = 1 + ((hash(i, 5, 33) * 6) | 0); M.px(x, y, i & 1 ? 0xfff8ec : ROSA); M.px(x + 1, y, i & 1 ? VITT[1] : 0xffc8dc); } }
function staket(P, x0, x1, y, h){ for(let x = x0; x + 3 <= x1; x += 5){ P.rect(x, y + 1, 3, h - 1, VITT[0]); P.px(x + 1, y, VITT[0]); P.rect(x + 2, y + 2, 1, h - 2, VITT[2]); } P.rect(x0, y + 3, x1 - x0, 1, 0xffffff); P.rect(x0, y + 4, x1 - x0, 1, VITT[2]); }
function uteRam(M, P){ haeck(M); staket(P, 1, SW - 1, 5, 8); M.rect(1, 13, SW - 2, 1, 0x1e3a14, 0.3);
  for(const x of [0, SW - 2]){ P.rect(x, 5, 2, 42, VITT[0]); P.rect(x + 1, 6, 1, 41, VITT[2]); for(let y = 14; y < 44; y += 8) P.rect(x, y, 2, 1, VITT[2]); }
  staket(P, 0, 30, 45, 7); staket(P, 62, SW, 45, 7); for(const x of [28, 61]){ P.rect(x, 43, 3, 9, VITT[0]); P.rect(x + 2, 44, 1, 8, VITT[2]); P.rect(x, 43, 3, 1, 0xffffff); } }
// golvplattor med ljus kant uppe till vänster och en mörkare fog
function plattor(M, s, A, B){ for(let y = VH; y < 52; y++) for(let x = 1; x < SW - 1; x++){ const m = ((x / s | 0) + ((y - VH) / s | 0)) & 1, R = m ? B : A, a = x % s, b = (y - VH) % s; M.px(x, y, a === s - 1 || b === s - 1 ? R[2] : (a === 0 || b === 0) ? R[0] : R[1]); } }
// solljuset som faller in över golvet: ett snett ljust fält
function solfalt(M, x0){ for(let y = 17; y < 44; y++) for(const [d, w] of [[0, 9], [12, 9]]) for(let i = 0; i < w; i++) M.px(x0 + d + i + ((y - 17) >> 1), y, 0xfff8d8, 0.22); }
function burkRit(P, x, y, h, C){ P.rect(x, y - h, 4, h, C[1]); P.rect(x, y - h, 1, h, C[0]); P.rect(x + 3, y - h, 1, h, C[2]); P.rect(x, y - h, 4, 1, 0xfff8ec); P.rect(x + 1, y - h + 2, 2, 2, 0xfff8ec); }
function matta3(M, x0, y0, w, h, K){ for(let y = 0; y < h; y++) for(let x = 0; x < w; x++){ const e = Math.min(x, w - 1 - x, y, h - 1 - y); if(e === 0 && (x === 0 || x === w - 1) && (y === 0 || y === h - 1)) continue; M.px(x0 + x, y0 + y, e === 0 ? K[2] : e === 2 ? 0xfff8ec : e === 1 ? K[1] : (x + y) % 8 === 0 && (x - y + 64) % 8 === 0 ? K[2] : K[0]); } }
const SW = 92, SH = 52, GRA = [0xe8e4dc, 0xc8c2b8, 0xa8a298, 0x888278];
export function platser(id, n){ n = Math.max(1, n | 0); const y = id === 'pool' ? 40 : id === 'sov' ? 42 : id === 'fon' ? 38 : 44, u = []; for(let i = 0; i < n; i++) u.push([Math.round((i + 0.5) * SW / n), y]); return u; }
const maxPl = id => ({ mat: 3, rast: 3, bad: 2, sov: 4, fon: 2, agility: 2, pool: 2, vet: 2 })[id] || 2;
// staketet runt rummet, med öppning nedtill mitt på
function rumStaket(P, V){ spjalRad(P, 0, SW - 1, 0, 6, V); P.rect(0, 5, 2, 42, V[1]); P.rect(1, 6, 1, 41, V[2]); P.rect(SW - 2, 5, 2, 42, V[1]); P.rect(SW - 1, 6, 1, 41, V[2]);
  for(let y = 12; y < 44; y += 8){ P.px(0, y, V[2]); P.px(SW - 2, y, V[2]); }
  spjalRad(P, 0, 30, 46, 6, V); spjalRad(P, 62, SW - 1, 46, 6, V); for(const x of [29, 61]){ P.rect(x, 43, 3, 9, V[1]); P.rect(x, 43, 3, 1, V[0]); P.rect(x + 2, 44, 1, 8, V[2]); } }
const rutgolv = (M, a, b, s = 8) => { for(let y = 3; y < 50; y++) for(let x = 1; x < SW - 1; x++){ const k = ((x / s | 0) + (y / s | 0)) & 1; M.px(x, y, k ? a : b); } };
const kakel = (M, R, s = 8) => { for(let y = 3; y < 50; y++) for(let x = 1; x < SW - 1; x++){ const mx = x % s, my = y % s; M.px(x, y, mx === 0 || my === 0 ? R[0] : mx === s - 1 || my === s - 1 ? R[2] : R[1]); } };
function skalRit(P, x, y, R, fylld = true){ if(fylld){ P.rect(x + 1, y - 1, 5, 2, 0xa86a3a); P.px(x + 2, y - 2, 0xc98e52); P.px(x + 3, y - 2, 0xc98e52); P.px(x + 2, y - 1, 0xe0ac70); P.px(x + 4, y - 1, 0x7c4a2a); } else P.rect(x + 1, y, 5, 1, R[2]);
  P.rect(x, y + 1, 7, 1, R[0]); P.rect(x, y + 2, 7, 2, R[1]); P.rect(x + 6, y + 1, 1, 3, R[2]); P.rect(x + 1, y + 4, 5, 1, R[2]); P.px(x + 2, y + 2, 0xfff8ec); P.px(x + 4, y + 2, 0xfff8ec); P.px(x + 3, y + 3, 0xfff8ec); }
function bollRit(P, x, y, R){ P.rect(x + 1, y, 2, 4, R[1]); P.rect(x, y + 1, 4, 2, R[1]); P.px(x + 1, y, R[0]); P.px(x, y + 1, R[0]); P.px(x + 1, y + 1, 0xffffff); P.px(x + 3, y + 2, R[2]); P.px(x + 2, y + 3, R[2]); }
function badring(P, x, y){ karta(P, x, y, ['..PRWWRR..', '.PRRWWwRR.', 'WWR....rWW', 'WWr....rww', '.RRWWwwrr.', '..rrwwrq..'], {}); }
// poolens form: ett hundben (en stång med två knölar i var ände)
function iPool(x, y, x0, x1){ if(x >= x0 + 7 && x <= x1 - 7 && y >= 19 && y <= 41) return true; for(const cx of [x0 + 8, x1 - 8]) for(const cy of [22, 38]) if((x - cx) ** 2 + (y - cy) ** 2 <= 58) return true; return false; }
const poolX = n => n > 1 ? [6, 85] : [17, 74];
const UTE = { rast: 1, agility: 1 };
const STN = {
  mat(M, P, n, f){ plattor(M, 8, [0xfffaea, 0xfdf0d2, 0xe4cca0], [0xf8d4ac, 0xf0c094, 0xd0a074]); rumVagg(M, 'mat'); solfalt(M, 14);
    // fodersäcken med en tass på etiketten och en spilld kula
    for(let y = 0; y < 16; y++) for(let x = 0; x < 14; x++){ const b = y < 3 ? 2 : y > 13 ? 1 : 0; if(x < b || x > 13 - b) continue; P.px(4 + x, 13 + y, y < 2 ? PAPPER[2] : y === 3 ? PAPPER[4] : x < 2 + b ? PAPPER[0] : x > 11 - b ? PAPPER[3] : PAPPER[1]); }
    P.rect(7, 18, 8, 8, ROD[1]); P.rect(7, 18, 8, 1, ROD[0]); P.rect(14, 19, 1, 7, ROD[2]); karta(P, 8, 20, ['a..a', '.aa.', 'aaaa', 'aaaa'], { a: 0xfff8ec });
    M.rect(4, 29, 16, 1, 0x1e1a14, 0.2); for(const [x, y] of [[20, 26], [22, 28], [19, 30]]){ M.px(x, y, 0xa86a3a); M.px(x, y + 1, 0x7c4a2a); }
    // hyllan med burkar
    P.rect(56, 10, 30, 2, TRA[1]); P.rect(56, 10, 30, 1, TRA[0]); P.rect(56, 12, 30, 1, TRA[3]); P.rect(59, 13, 2, 2, TRA[3]); P.rect(81, 13, 2, 2, TRA[3]);
    burkRit(P, 58, 10, 6, ROD); burkRit(P, 64, 10, 5, GUL); burkRit(P, 70, 10, 7, GRON); burkRit(P, 77, 10, 5, BLA); M.rect(58, 14, 28, 2, 0x1e1a14, 0.12);
    const C = [ROD, BLA, GRON]; for(const [i, [x, y]] of platser('mat', n).entries()){ M.rect(x + 3, y - 1, 12, 3, C[i % 3][2], 0.35); M.rect(x + 4, y - 1, 10, 2, C[i % 3][0], 0.45); skalRit(P, x + 5, y - 5, C[i % 3]); } },
  rast(M, P, n, f){ grasYta(M, 1, 12, SW - 2, 39, 3); uteRam(M, P);
    // trampstenar från grinden, blommor och en damm av klippt gräs
    for(const [x, y, r] of [[45, 47, 3], [40, 40, 3], [33, 35, 2]]){ M.ellips(x, y + 1, r, 1, GRAS[3]); M.ellips(x, y, r, 1, STEN[1]); M.rect(x - r + 1, y - 1, r, 1, STEN[0]); }
    for(const [x, y, c] of [[22, 38, ROSA], [57, 34, 0xfff8ec], [27, 44, GUL[1]], [84, 36, ROSA], [10, 33, 0xfff8ec], [62, 42, GUL[1]]]){ M.px(x - 1, y, c); M.px(x + 1, y, c); M.px(x, y - 1, c); M.px(x, y + 1, GRAS[3]); M.px(x, y, c === GUL[1] ? 0xfff8ec : GUL[1]); }
    // hundkojan
    for(let y = 0; y < 8; y++){ const hw = 3 + y * 1.35; P.rect(Math.round(43 - hw), 8 + y, Math.round(hw * 2), 1, y === 0 ? ROD[0] : y & 1 ? ROD[1] : ROD[2]); P.px(Math.round(43 - hw), 8 + y, ROD[0]); }
    P.rect(34, 16, 18, 11, TRA[1]); P.rect(34, 16, 18, 1, TRA[3]); for(let y = 19; y < 27; y += 3) P.rect(34, y, 18, 1, TRA[2]); P.rect(34, 16, 1, 11, TRA[0]); P.rect(51, 16, 1, 11, TRA[3]);
    P.rect(39, 19, 8, 8, MORK); P.rect(40, 18, 6, 1, MORK); P.rect(40, 20, 6, 7, INNE2); hjartaRit(P, 41, 11, [0xffffff, 0xfff8ec, VITT[2]]); M.rect(34, 27, 20, 1, 0x1e3a14, 0.3);
    P.rect(56, 23, 9, 3, BLA[1]); P.rect(56, 22, 9, 1, BLA[0]); P.rect(57, 22, 7, 1, VATTEN[0]); P.px(58, 22, 0xffffff); P.rect(57, 26, 7, 1, BLA[2]); void n; },
  bad(M, P, n, f){ plattor(M, 6, [0xffffff, 0xf0f8f8, 0xc8e0e8], [0xd8f2f6, 0xbce4ee, 0x98cad8]); rumVagg(M, 'bad');
    // hyllan med schampo, och handduken på sin krok
    P.rect(56, 10, 28, 2, TRA[1]); P.rect(56, 10, 28, 1, TRA[0]); P.rect(56, 12, 28, 1, TRA[3]);
    for(const [x, c, h] of [[58, ROSA, 6], [64, 0x86c04a, 5], [70, 0xa874d0, 7], [76, 0xf6b040, 5]]){ P.rect(x, 10 - h, 4, h, c); P.rect(x, 10 - h, 1, h, mix(c, 0xffffff, 0.5)); P.rect(x + 3, 10 - h, 1, h, mul(c, 0.78)); P.rect(x + 1, 9 - h, 2, 1, 0xfff8ec); P.rect(x + 1, 12 - h, 2, 1, 0xfff8ec); }
    P.rect(5, 13, 13, 1, STAL[1]); for(let y = 14; y < 27; y++) for(let x = 6; x < 17; x++) P.px(x, y, ((y - 14) >> 1) % 3 === 2 ? (x > 14 ? VITT[2] : 0xfff8ec) : x === 6 ? ROSA : x > 14 ? 0xc8648c : 0xf08cb0); P.rect(6, 27, 11, 1, VITT[2]);
    for(const [x] of platser('bad', n)){ const x0 = x - 17; M.rect(x0 - 2, 47, 38, 3, 0x1e1a14, 0.16);
      // karets bortre kant och vattnet
      P.rect(x0 + 1, 29, 32, 1, VITT[0]); P.rect(x0, 30, 34, 9, VITT[1]); P.rect(x0 + 2, 31, 30, 8, VATTEN[1]); P.rect(x0 + 2, 31, 30, 1, VATTEN[3]); P.rect(x0 + 2, 32, 30, 1, VATTEN[2]);
      // kranen i mässing
      P.rect(x0 + 15, 23, 3, 7, GUL[2]); P.rect(x0 + 15, 23, 1, 7, GUL[0]); P.rect(x0 + 13, 23, 7, 2, GUL[1]); P.rect(x0 + 13, 23, 7, 1, GUL[0]); P.rect(x0 + 13, 21, 2, 2, ROD[1]); P.rect(x0 + 18, 21, 2, 2, BLA[1]);
      for(let i = 0; i < 6; i++){ const b = x0 + 4 + i * 5 + ((f + i) & 1); P.ellips(b, 34, 2, 1, 0xffffff); P.px(b + 1, 35, 0xd8eef8); } } },
  sov(M, P, n, f){ golvYta(M, 1, 12, SW - 2, 40, 0, 0, 'mork'); rumVagg(M, 'sov'); matta3(M, 6, 17, SW - 12, 28, [0xc8a8e8, 0xa07cd0, 0x8a64bc]);
    // månfönstret och ljusslingan
    P.rect(38, 1, 17, 14, TRA[1]); P.rect(38, 1, 17, 1, TRA[0]); P.rect(54, 1, 1, 14, TRA[3]); P.rect(37, 15, 19, 1, TRA[0]); P.rect(37, 16, 19, 1, TRA[3]); P.rect(40, 3, 13, 11, 0x2c2a64); P.rect(40, 10, 13, 4, 0x3c3a80);
    karta(P, 43, 4, ['..YYY..', '.YYG...', 'YYG....', 'YYG....', 'YYG....', '.YYGgG.', '..YYG..'], {}); P.px(50, 5, 0xffffff); P.px(41, 12, 0xffffff); P.px(51, 9, GUL[0]);
    for(let x = 58; x < 90; x++){ const y = 3 + Math.round(Math.abs(Math.sin((x - 58) / 10 * Math.PI)) * 2); M.px(x, y, TRA[4]); if((x - 58) % 5 === 2){ M.rect(x, y + 1, 1, 2, [GUL[0], ROSA, 0xa8e4f0][((x - 58) / 5 | 0) % 3]); } }
    const C = [ROSA, 0x8cc8f0, 0xf6d868, 0xa8d890];
    for(const [i, [x0, y]] of platser('sov', n).entries()){ const bw = (n > 3 ? 20 : 28) / 2, x = kl(x0, 3 + bw, SW - 4 - bw); M.skugga(x, y + 4, bw + 1, 2, 0.24);
      oval(P, x, y - 4, bw, 7.5, (t, nx, ny, px, py) => ((px >> 1) + py) & 1 ? TRA[1] : TRA[2]); oval(P, x, y - 3.5, bw - 2, 5.5, t => [mix(C[i % 4], 0xffffff, 0.55), C[i % 4], mul(C[i % 4], 0.86), mul(C[i % 4], 0.72)][t]); P.rect(Math.round(x - bw * 0.4), y - 8, 3, 1, 0xfff8ec); } },
  fon(M, P, n, f){ golvYta(M, 1, 12, SW - 2, 40, 0, 0, 'ljus'); rumVagg(M, 'fon'); matta3(M, 8, 34, SW - 16, 13, [0xffd4e0, 0xf08cb0, 0xf4b0c8]);
    // spegeln med glödlampor och pallen med borstar
    P.rect(58, 1, 26, 14, TRA[1]); P.rect(58, 1, 26, 1, TRA[0]); P.rect(83, 2, 1, 13, TRA[3]); P.rect(60, 3, 22, 10, 0xc4e8f4); P.linje(63, 12, 71, 4, 0xffffff); P.linje(64, 12, 72, 4, 0xffffff); P.linje(74, 12, 80, 6, 0xe4f6fa); for(const x of [59, 65, 71, 77, 82]) P.px(x, 2, GUL[0]);
    bx(P, 4, 18, 18, 9, TR); P.rect(5, 22, 16, 1, TRA[3]); P.rect(12, 20, 2, 1, GUL[1]); P.rect(12, 24, 2, 1, GUL[1]); for(const [x, c, h] of [[6, ROSA, 5], [11, BLA[1], 4], [16, GUL[1], 6]]){ P.rect(x, 18 - h, 3, h, c); P.rect(x, 18 - h, 1, h, mix(c, 0xffffff, 0.5)); P.rect(x, 17 - h, 3, 1, 0xfff8ec); } M.rect(4, 27, 20, 1, 0x1e1a14, 0.2);
    for(const [x, y] of platser('fon', n)){ const x0 = x - 15; M.rect(x0 + 1, 47, 30, 2, 0x1e1a14, 0.2);
      // trimbordet: en mjuk platta på ett kromat ben
      P.rect(x0 + 12, 41, 6, 5, STAL[2]); P.rect(x0 + 12, 41, 2, 5, STAL[0]); P.rect(x0 + 17, 41, 1, 5, STAL[3]); P.rect(x0 + 7, 45, 16, 2, STAL[2]); P.rect(x0 + 7, 45, 16, 1, STAL[0]);
      P.rect(x0, 34, 30, 5, 0x5cb4b4); P.rect(x0, 33, 30, 1, 0xa0e0dc); P.rect(x0 + 1, 34, 28, 1, 0x7cccc8); for(let i = 3; i < 28; i += 4) P.px(x0 + i, 36, 0x3e8e94); P.rect(x0, 39, 30, 2, STAL[1]); P.rect(x0, 40, 30, 1, STAL[3]);
      // fönen på stativ
      const sx = x + 17; P.rect(sx + 1, 23, 2, 23, STAL[2]); P.rect(sx + 1, 23, 1, 23, STAL[0]); P.rect(sx - 1, 46, 6, 1, STAL[3]); M.rect(sx - 2, 47, 8, 1, 0x1e1a14, 0.2);
      P.rect(sx - 2, 17, 7, 6, ROD[1]); P.rect(sx - 1, 17, 5, 1, ROD[0]); P.rect(sx + 4, 18, 1, 5, ROD[2]); P.rect(sx - 2, 22, 7, 1, ROD[2]); P.rect(sx - 4, 18, 2, 4, STAL[2]); P.px(sx - 4, 18, STAL[0]); P.rect(sx, 19, 2, 2, 0xffc8b8);
      for(let i = 0; i < 3; i++){ const lx = sx - 7 - ((f + i) & 3) * 2; P.px(lx, 18 + i, 0xffffff, 0.9); P.px(lx - 1, 18 + i, 0xd8f0f8, 0.9); } } },
  agility(M, P, n, f){ grasYta(M, 1, 12, SW - 2, 39, 5); uteRam(M, P); for(let x = 6; x < SW - 6; x += 4) M.rect(x, 40, 2, 1, 0xfff8ec, 0.6);
    // tunneln av tyg i gult och blått
    M.rect(6, 25, 30, 2, 0x1e3a14, 0.3); for(let x = 0; x < 28; x++) for(let y = 0; y < 14; y++){ const v = (x >> 2) & 1, r = x & 3; if((y === 0 || y === 13) && x === 0) continue; const R = v ? GUL : BLA; P.px(6 + x, 11 + y, y < 2 ? R[0] : y > 10 ? R[2] : r === 3 ? R[2] : y < 4 && r < 2 ? R[0] : R[1]); }
    P.ellips(33, 17, 3, 7, GUL[2]); P.ellips(33, 18, 2, 5, MORK); P.ellips(33, 18, 1, 4, INNE2); P.rect(31, 12, 2, 1, GUL[0]);
    // hopphindret
    const hind = (x, y, C) => { M.skugga(x + 9, y + 14, 11, 1, 0.24); for(const d of [0, 16]){ P.rect(x + d - 1, y, 4, 14, VITT[0]); P.rect(x + d + 2, y + 1, 1, 13, VITT[2]); P.rect(x + d - 1, y - 1, 4, 2, C[1]); P.rect(x + d - 1, y - 1, 4, 1, C[0]); } bom(P, x + 3, y + 3, x + 14, y + 3, C); bom(P, x + 3, y + 8, x + 14, y + 8, C); };
    hind(44, 11, R3(ROD)); if(n > 1) hind(6, 29, R3(BLA));
    // slalompinnarna
    for(let i = 0; i < (n > 1 ? 4 : 3); i++){ const x = 67 + i * 6, y = 15 + (i & 1) * 3, C = i & 1 ? BLA : ROD; M.skugga(x + 1, y + 13, 2, 1, 0.24); P.rect(x, y, 2, 13, 0xffffff); P.rect(x + 1, y, 1, 13, VITT[2]); for(let j = 0; j < 13; j += 4){ P.rect(x, y + j, 2, 2, C[1]); P.px(x, y + j, C[0]); } } },
  pool(M, P, n, f){ plattor(M, 8, [0xfffaea, 0xfdf0d2, 0xe4cca0], [0xfff2d4, 0xf6e2ba, 0xdcc292]); rumVagg(M, 'pool'); const [x0, x1] = poolX(n), i4 = (x, y, d) => iPool(x - d, y, x0, x1) || iPool(x + d, y, x0, x1) || iPool(x, y - d, x0, x1) || iPool(x, y + d, x0, x1) || iPool(x - 1, y - 1, x0, x1) || iPool(x + 1, y + 1, x0, x1) || iPool(x + 1, y - 1, x0, x1) || iPool(x - 1, y + 1, x0, x1);
    for(let y = 12; y < 50; y++) for(let x = 2; x < SW - 2; x++){ if(!iPool(x, y, x0, x1)){ if(i4(x, y, 1)) M.px(x, y, (x + y) % 4 === 0 ? VITT[2] : 0xffffff); else if(i4(x, y, 2)) M.px(x, y, VITT[2]); continue; }
      const kant = !iPool(x, y - 1, x0, x1) ? 2 : !iPool(x, y - 3, x0, x1) ? 1 : 0, v = (x + f * 2 + (y >> 2) * 5) % 14, r = (y + f) % 6; M.px(x, y, kant === 2 ? VATTEN[3] : kant ? VATTEN[2] : r === 0 && v < 6 ? VATTEN[0] : r === 1 && v > 1 && v < 4 ? 0xe8fafc : r === 3 && v > 8 ? VATTEN[2] : VATTEN[1]); }
    for(const [x, y] of [[x0 + 16, 26], [x1 - 22, 37], [46, 31]]) if(((f + x) & 3) < 2){ M.px(x, y, 0xffffff); M.px(x - 1, y, VATTEN[0]); M.px(x + 1, y, VATTEN[0]); M.px(x, y - 1, VATTEN[0]); M.px(x, y + 1, VATTEN[0]); }
    badring(P, x1 - 24, 21 + (f & 1)); if(n > 1) bollRit(P, x0 + 20, 23 - (f & 1), [0xfff8ec, ROD[1], ROD[2]]);
    // livbojen och de rullade handdukarna vid väggen
    karta(P, 60, 2, ['..RRWWRR..', '.PRRWWRRr.', 'RRR....rRR', 'WWw....WWw', 'WWw....WWw', 'RRR....rRr', '.RRRWWRrr.', '..rrwwrq..'], {});
    for(const [x, C] of [[74, BLA], [80, ROD]]){ P.rect(x, 6, 5, 5, C[1]); P.rect(x, 6, 5, 1, C[0]); P.rect(x + 1, 8, 2, 1, 0xfff8ec); P.rect(x + 4, 7, 1, 4, C[2]); } },
  vet(M, P, n, f){ plattor(M, 10, [0xffffff, 0xf6fcf8, 0xd4e8dc], [0xe6f6ee, 0xd8f0e4, 0xb8d8c8]); rumVagg(M, 'vet');
    // medicinskåpet
    P.rect(4, 13, 20, 17, 0xf4f0e8); P.rect(4, 13, 20, 1, 0xffffff); P.rect(4, 13, 1, 17, 0xffffff); P.rect(23, 14, 1, 16, 0xc0bcb4); P.rect(4, 29, 20, 1, 0xb0aca4); P.rect(13, 14, 1, 15, 0xc8c4bc); kors(P, 6, 17, 6, R3(ROD)); P.rect(15, 15, 7, 8, 0xc4e8f4); P.rect(15, 15, 7, 1, 0x98c8d8); P.px(16, 17, 0xffffff); for(const [x, c] of [[16, ROD[1]], [18, GRON[1]], [20, LILA[1]]]) P.rect(x, 19, 1, 4, c); P.rect(12, 24, 1, 2, STAL[3]); P.rect(15, 25, 1, 2, STAL[3]); M.rect(4, 30, 22, 1, 0x1e1a14, 0.2);
    // hjärtjournalen, stetoskopet och vågen
    P.rect(50, 1, 11, 12, TRA[2]); P.rect(51, 2, 9, 10, 0xfff8ec); hjartaRit(P, 53, 3); P.rect(52, 9, 7, 1, VITT[2]); P.rect(52, 10, 5, 1, VITT[2]);
    P.rect(66, 24, 20, 3, STAL[1]); P.rect(66, 24, 20, 1, STAL[0]); P.rect(66, 27, 20, 1, STAL[3]); P.rect(82, 12, 2, 12, STAL[2]); P.rect(82, 12, 1, 12, STAL[0]); P.ellips(82, 8, 4, 4, STAL[2]); P.ellips(82, 8, 3, 3, 0xfffaf0); P.linje(82, 8, 84, 6, ROD[1]); P.px(82, 8, MORK); M.rect(66, 28, 21, 1, 0x1e1a14, 0.2);
    for(const [x, y] of platser('vet', n)){ const x0 = x - 17; M.rect(x0 + 1, 48, 33, 2, 0x1e1a14, 0.18);
      P.rect(x0 + 2, 45, 3, 4, TRA[2]); P.rect(x0 + 29, 45, 3, 4, TRA[3]); P.rect(x0 + 1, 44, 32, 2, TRA[1]); P.rect(x0 + 1, 45, 32, 1, TRA[3]);
      P.rect(x0, 38, 34, 6, 0x68c8a0); P.rect(x0, 37, 34, 1, 0xc8f4dc); P.rect(x0, 38, 34, 1, 0x94dcbc); P.rect(x0, 43, 34, 1, 0x429a78); P.rect(x0, 36, 8, 6, 0xffffff); P.rect(x0, 41, 8, 1, VITT[2]); P.rect(x0 + 7, 37, 1, 5, VITT[1]); for(let i = 13; i < 32; i += 6) P.px(x0 + i, 40, 0x429a78); } },
};
const STFRAM = {
  bad(P, n, f){ for(const [x] of platser('bad', n)){ const x0 = x - 17;
      // badkarets framsida: vit emalj med blå bård och mässingstassar
      for(let y = 38; y < 48; y++){ const s = y > 45 ? y - 44 : y > 43 ? 1 : 0; for(let i = s; i < 34 - s; i++) P.px(x0 + i, y, y === 38 ? 0xffffff : y === 39 ? VITT[2] : i < 3 + s ? 0xffffff : i > 30 - s ? VITT[2] : y > 45 ? VITT[2] : VITT[0]); }
      for(let i = 3; i < 31; i++) P.px(x0 + i, 42 + ((i >> 1) & 1), i & 1 ? VATTEN[1] : BLA[1]);
      for(const i of [4, 27]){ P.rect(x0 + i, 48, 3, 2, GUL[2]); P.rect(x0 + i, 48, 3, 1, GUL[1]); P.px(x0 + i, 48, GUL[0]); }
      karta(P, x0 + 27, 34, ['.YG..', 'YGKO.', 'YGGo.', 'GGGGg', '.ggg.'], {});
      // skummet på kanten ligger utan kontur, så att det ser mjukt ut
      P.kontur(); for(let i = 0; i < 5; i++){ const b = x0 + 3 + i * 5 - ((f + i) & 1), by = 37 - ((f + i * 3) & 3 ? 0 : 1), r = (i + f) % 3 === 0 ? 2 : 1; P.ellips(b, by, r + 1, r, 0xffffff); P.px(b + 1, by + 1, 0xc8e8f4); P.px(b + 2, by, 0xe0f4fa); }
      P.px(x0 + 9 + f, 33 - f, 0xffffff, 0.9); P.px(x0 + 25 - f, 34 - ((f + 2) & 3), 0xd8f4fc, 0.9);
    } },
  sov(P, n, f){ for(const [x0, y] of platser('sov', n)){ const bw = (n > 3 ? 20 : 28) / 2, x = kl(x0, 3 + bw, SW - 4 - bw);
      oval(P, x, y - 4, bw, 7.5, (t, nx, ny, px, py) => py < y - 2 ? -1 : py === y - 2 ? TRA[0] : py === y - 1 ? (px & 1 ? TRA[1] : TRA[2]) : ((px >> 1) + py) & 1 ? TRA[1] : TRA[2]); } P.kontur(); },
  pool(P, n, f){ const [x0, x1] = poolX(n); for(let y = 39; y < 50; y++) for(let x = 2; x < SW - 2; x++){ if(!iPool(x, y, x0, x1)) continue; const v = Math.round(Math.sin((x + f * 3) / 3.2) * 0.8), yy = y - 40 - v; if(yy < 0) continue;
      if(yy === 0) P.px(x, y, 0xffffff, 0.85); else P.px(x, y, (x + f * 2 + y * 3) % 11 === 0 ? VATTEN[0] : VATTEN[1], 0.62); } },
};
const stId = id => STN[id] ? id : 'mat';
export function station(id, n, fi){ id = stId(id); n = kl(n | 0, 1, maxPl(id)); const f = id === 'bad' || id === 'fon' || id === 'pool' ? (fi | 0) & 3 : 0; return memo('st' + id + n + f, () => { const M = Pix(SW, SH), P = Pix(SW, SH), R = Pix(SW, SH); STN[id](M, P, n, f); P.kontur(); if(!UTE[id]){ rumFram(R, id); R.kontur(); }
  const c = lager(SW, SH, M, P), g = c.getContext('2d'); if(id === 'rast'){ g.drawImage(buske(1), 5, 14); g.drawImage(trad(0), 63, -3); } g.drawImage(R.canvas(), 0, 0); return c; }); }
export function stationFram(id, n, fi){ id = stId(id); n = kl(n | 0, 1, maxPl(id)); const f = STFRAM[id] && id !== 'sov' ? (fi | 0) & 3 : 0; return memo('sf' + id + n + f, () => { const P = Pix(SW, SH); if(STFRAM[id]) STFRAM[id](P, n, f); return P.canvas(); }); }
// det låsta rummet: nersläckt, övertäckta möbler, två brädor för och en hänglåsskylt i mässing
export function stationLast(id){ return memo('stlast', () => { const M = Pix(SW, SH), P = Pix(SW, SH), D = [0x8a7468, 0x786258, 0x665048, 0x4e3c38];
  for(let y = 0; y < SH; y++) for(let x = 0; x < SW; x++){ const r = (y - 13) >> 3, m = (y - 13) & 7; M.px(x, y, y === 0 ? D[0] : y < 2 ? D[3] : y < 11 ? (x % 8 < 4 ? 0x7c685e : 0x725e54) : y === 11 ? 0x9a8678 : y === 12 ? D[2] : m === 7 ? D[3] : m === 0 ? D[1] : ((x + (r & 1) * 16) & 31) === 31 ? D[3] : D[2]); }
  // lakan över möblerna
  const L = [0xb8aca0, 0xa09488, 0x887c72, 0x70645c]; for(const [x0, w, h] of [[6, 22, 15], [66, 19, 19]]){ const y0 = 40 - h; for(let y = 0; y < h; y++) for(let x = 0; x < w; x++){ const e = Math.min(x, w - 1 - x); if(y < 3 && e < 3 - y) continue; if(y === h - 1 && x % 5 === 2) continue; P.px(x0 + x, y0 + y, y < 2 ? L[0] : x % 5 === 4 && y > 4 ? L[2] : e === 0 ? L[2] : x < w * 0.35 ? L[0] : L[1]); } M.rect(x0, 40, w + 2, 2, 0x1e1a14, 0.28); }
  for(const x of [0, SW - 2]) P.rect(x, 0, 2, 47, x ? D[2] : D[0]); for(const [a, b] of [[0, 30], [62, SW]]){ P.rect(a, 46, b - a, 1, D[0]); P.rect(a, 47, b - a, 5, D[1]); P.rect(a, 51, b - a, 1, D[3]); }
  // skylten: en träbricka med ett hänglås
  P.kontur(); const Q = Pix(SW, SH); M.rect(33, 38, 28, 2, 0x1e1a14, 0.28); platta(Q, 34, 14, 24, 24, [TRA[0], TRA[1], TRA[2]], TRA[4]); Q.rect(36, 16, 20, 20, PAPPER[1]); Q.rect(36, 16, 20, 1, PAPPER[0]); Q.rect(36, 35, 20, 1, PAPPER[3]);
  Q.rect(43, 17, 6, 2, STAL[1]); Q.rect(41, 18, 3, 6, STAL[1]); Q.rect(48, 18, 3, 6, STAL[2]); Q.px(43, 17, STAL[0]); Q.rect(41, 19, 1, 5, STAL[0]); Q.rect(43, 20, 1, 3, STAL[3]); platta(Q, 39, 23, 14, 11, R3(GUL)); Q.rect(40, 24, 12, 1, GUL[0]); Q.rect(40, 32, 12, 1, GUL[3]); Q.rect(45, 26, 2, 2, MORK); Q.rect(45, 28, 2, 3, MORK); Q.kontur(); return lager(SW, SH, M, P, Q); }); }
// det tomma rummet som går att bygga: nyslipat golv, en ritning på en skylt, brädor och färgburk
export function stationTom(id){ id = stId(id); return memo('sttom' + id, () => { const M = Pix(SW, SH), P = Pix(SW, SH), ute = UTE[id]; if(ute){ grasYta(M, 1, 12, SW - 2, 39, 6); uteRam(M, P); } else { golvYta(M, 1, 12, SW - 2, 40, 0, 0, 'ljus'); rumVagg(M, id); }
  M.skugga(46, 42, 9, 1, 0.24); P.rect(38, 32, 2, 10, TRA[3]); P.rect(52, 32, 2, 10, TRA[3]); platta(P, 34, 10, 24, 23, [TRA[0], TRA[1], TRA[2]], TRA[4]); P.rect(36, 12, 20, 19, 0x4a86c8); P.rect(36, 12, 20, 1, 0x74a8e0); for(let x = 40; x < 56; x += 5) P.rect(x, 13, 1, 18, 0x5c96d4); for(let y = 16; y < 31; y += 5) P.rect(36, y, 20, 1, 0x5c96d4);
  for(let i = 0; i < 4; i++){ P.rect(65 + i, 38 - i * 3, 20 - i * 2, 3, TRA[i & 1 ? 1 : 0]); P.rect(65 + i, 40 - i * 3, 20 - i * 2, 1, TRA[3]); P.rect(65 + i, 38 - i * 3, 2, 2, TRA[1]); } M.rect(65, 41, 22, 1, 0x1e1a14, 0.22);
  P.rect(9, 33, 9, 8, STAL[1]); P.rect(9, 33, 1, 8, STAL[0]); P.rect(17, 33, 1, 8, STAL[3]); P.rect(9, 32, 9, 2, ROD[1]); P.rect(9, 32, 9, 1, ROD[0]); P.rect(11, 34, 2, 4, ROD[1]); P.rect(20, 38, 7, 2, TRA[1]); P.rect(26, 37, 4, 4, ROD[1]); P.rect(26, 37, 4, 1, ROD[0]); M.rect(9, 41, 22, 1, 0x1e1a14, 0.22);
  P.kontur(); const R = Pix(SW, SH); if(!ute){ rumFram(R, id); R.kontur(); }
  const c = lager(SW, SH, M, P, R); c.getContext('2d').drawImage(ikon('st_' + id), 38, 13); return c; }); }
// ---------- växter och byggplats ----------
export function trad(v){ const k = ((v | 0) % 3 + 3) % 3; return memo('trad' + k, () => { const P = Pix(28, 36), bj = k === 1, G = bj ? [0xd4f084, 0xa8dc60, 0x7cbc48, 0x5a9a3c, 0x40763a] : GRAS, S = bj ? [0xffffff, 0xf4f0e4, 0xc8c4bc] : [TRA[1], TRA[2], TRA[4]];
  P.rect(12, 20, 4, 14, S[1]); P.rect(12, 20, 1, 14, S[0]); P.rect(15, 20, 1, 14, S[2]); P.px(11, 33, S[1]); P.px(10, 33, S[1]); P.px(16, 33, S[2]); P.px(17, 33, S[2]); P.linje(12, 24, 9, 20, S[1]); P.linje(15, 23, 18, 19, S[2]); if(bj) for(const y of [22, 25, 28, 31]) P.rect(12 + (y & 1), y, 2, 1, 0x5a4a50); else { P.rect(13, 26, 1, 3, S[2]); P.px(14, 31, S[2]); }
  // kronan: klumpar av löv, mörkast längst ner till höger och ljusa toppar uppe till vänster
  const kl2 = [[14, 14, 12, 8], [8, 11, 7, 7], [19, 11, 8, 7], [13, 7, 8, 6]]; for(const [x, y, rx, ry] of kl2){ P.ellips(x, y, rx, ry, G[4]); } for(const [x, y, rx, ry] of kl2) P.ellips(x - 1, y - 1, rx - 1, ry - 1, G[3]); for(const [x, y, rx, ry] of [[7, 10, 5, 5], [18, 10, 5, 4], [12, 6, 6, 4], [12, 15, 6, 3]]) P.ellips(x, y, rx, ry, G[2]); for(const [x, y, rx, ry] of [[6, 8, 3, 3], [11, 4, 4, 2], [17, 8, 3, 2], [11, 14, 3, 1]]) P.ellips(x, y, rx, ry, G[1]); for(const [x, y] of [[5, 6], [10, 3], [16, 7], [10, 13]]) P.rect(x, y, 3, 1, G[0]);
  for(const [x, y] of [[9, 9], [15, 12], [21, 13], [7, 14], [18, 17], [13, 9], [22, 9]]){ P.px(x, y, G[3]); P.px(x + 1, y + 1, G[4]); P.px(x + 1, y, G[2]); }
  if(k === 2) for(const [x, y] of [[6, 11], [12, 6], [19, 9], [10, 16], [16, 15], [22, 14]]){ P.rect(x, y, 2, 2, ROD[1]); P.px(x, y, ROD[0]); P.px(x + 1, y + 1, ROD[2]); }
  return ut(P, [14, 33, 9, 2]); }); }
export function buske(v){ const k = ((v | 0) % 3 + 3) % 3; return memo('buske' + k, () => { const P = Pix(16, 12), G = GRAS;
  for(const [x, y, rx, ry] of [[4, 7, 3, 3], [11, 7, 3, 3], [8, 5, 5, 4]]){ P.ellips(x, y, rx, ry, G[4]); } for(const [x, y, rx, ry] of [[4, 6, 3, 2], [11, 6, 3, 2], [8, 5, 4, 3]]) P.ellips(x, y, rx, ry, G[3]); P.ellips(6, 4, 3, 2, G[2]); P.ellips(3, 6, 1, 1, G[2]); P.rect(5, 2, 3, 1, G[1]); P.rect(4, 3, 2, 1, G[0]); P.px(11, 5, G[1]); P.px(8, 7, G[2]);
  if(k) for(const [x, y] of [[4, 5], [9, 3], [12, 6], [7, 8]]){ P.px(x, y, k === 1 ? ROSA : 0xffffff); P.px(x + 1, y, k === 1 ? 0xffc8dc : GUL[1]); }
  return ut(P, [8, 10, 7, 1]); }); }
export function blommor(v){ const k = ((v | 0) % 3 + 3) % 3; return memo('blom' + k, () => { const P = Pix(10, 6), C = [[ROD[1], GUL[1]], [0xfff8ec, GUL[1]], [LILA[1], 0xfff0a0]][k];
  for(const [x, y] of [[2, 2], [5, 1], [8, 2]]){ P.px(x, y + 1, GRAS[3]); P.px(x, y + 2, GRAS[3]); P.px(x - 1, y + 2, GRAS[2]); P.px(x - 1, y, C[0]); P.px(x + 1, y, C[0]); P.px(x, y - 1, C[0]); P.px(x, y + 0, C[1]); }
  P.px(4, 4, GRAS[2]); P.px(6, 4, GRAS[3]); return ut(P); }); }
function jordYta(M, w, h, v){ const cx = (w - 1) / 2, cy = (h - 1) / 2 + 2; for(let y = 0; y < h; y++) for(let x = 0; x < w; x++){ const d = ((x - cx) / (w / 2 - 1)) ** 2 + ((y - cy) / (h / 2 - 3)) ** 2 + (hash(x >> 2, y >> 1, v) - 0.5) * 0.12; if(d > 1) continue; M.px(x, y, d > 0.9 ? JORD[3] : d > 0.8 ? JORD[2] : JORD[1]); }
  for(let i = 0; i < w * h / 90; i++){ const x = (hash(i, 1, v) * w) | 0, y = (hash(i, 2, v) * h) | 0, t = hash(i, 3, v); if(M.get(x, y) !== JORD[1] || M.get(x + 2, y) !== JORD[1]) continue; M.px(x, y, t < 0.5 ? JORD[0] : JORD[2]); M.px(x + 1, y, t < 0.5 ? JORD[0] : JORD[2]); if(t > 0.8) M.px(x + 1, y + 1, JORD[2]); } }
export function byggplats(b, h, fi){ const f = (fi | 0) & 3; return memo('bp' + b + 'x' + h + f, () => { const P = Pix(b, h), M = Pix(b, h), cx = b >> 1, B = h - 6; jordYta(M, b, h, 7);
  // regelverket till en ny vägg, halvt inklätt med röda brädor
  const sw = Math.min(b - 34, 50), sx = cx - (sw >> 1), sh = Math.min(h - 18, 30), sy = B - sh, kl3 = Math.round(sw * 0.55);
  for(let x = 0; x <= sw; x += 10){ P.rect(sx + x, sy, 3, sh, TRA[1]); P.rect(sx + x, sy, 1, sh, TRA[0]); P.rect(sx + x + 2, sy, 1, sh, TRA[3]); } for(const y of [sy, sy + (sh >> 1), B - 3]){ P.rect(sx - 2, y, sw + 7, 3, TRA[1]); P.rect(sx - 2, y, sw + 7, 1, TRA[0]); P.rect(sx - 2, y + 2, sw + 7, 1, TRA[3]); }
  for(let x = 0; x < kl3; x++) for(let y = Math.round(sh * (x < kl3 - 6 ? 0.36 : 0.66)); y < sh; y++) P.px(sx + x, sy + y, x % 5 === 4 ? STALLR[2] : x % 5 === 0 ? STALLR[0] : STALLR[1]);
  // hammaren som slår, brädhögen och koner
  const hy = sy + 8 - (f & 1) * 4, hx = sx + kl3 + 6; P.rect(hx, hy, 6, 3, STAL[1]); P.rect(hx, hy, 6, 1, STAL[0]); P.rect(hx + 5, hy, 1, 3, STAL[3]); P.rect(hx + 2, hy + 3, 2, 8, TRA[1]); P.rect(hx + 3, hy + 3, 1, 8, TRA[3]); if(f & 1) for(const [x, y] of [[-3, 9], [-2, 5], [-4, 7]]) P.px(hx + x, hy + y, GUL[1]);
  for(let i = 0; i < 3; i++){ P.rect(4 + i, B - 3 - i * 3, 15 - i * 2, 3, TRA[i & 1 ? 1 : 0]); P.rect(4 + i, B - 1 - i * 3, 15 - i * 2, 1, TRA[3]); }
  for(const x of [b - 14, b - 24]){ for(let j = 0; j < 8; j++) P.rect(x + 3 - (j >> 1), B - 9 + j, 2 + (j >> 1) * 2, 1, j === 2 || j === 3 || j === 6 ? 0xfff8ec : 0xf08038); P.rect(x - 1, B - 1, 10, 2, 0xd06024); }
  const D = [0xfff8ec, VITT[1], VITT[2]]; for(const [dx, dy, r] of [[-sw * 0.3, 0, 2], [sw * 0.4, -2, 3]]){ const k = (f + Math.round(dx)) & 3; if(k === 3) continue; rnd(P, Math.round(cx + dx + k), Math.round(B + dy - k), r, Math.max(1, r - 1), D); }
  P.kontur(); return lager(b, h, M, P); }); }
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
function manniska(P, S, anim, f){ const H = PAL.hud[S.hud], J = ramp(S.jacka), Bx = ramp(S.byxa), Ha = [mix(S.har, 0xfff0c0, 0.36), S.har, mix(mul(S.har, 0.78), 0x4a2040, 0.12), mix(mul(S.har, 0.58), 0x3a1a3a, 0.2)], SK = [0xa06c44, 0x7c4a2a, 0x56321e];
  const walk = anim === 'walk', k = f & 3, yb = walk && !(k & 1) ? 1 : 0, vink = anim === 'vinka', hip = [8.5, 24 + yb];
  const benet = (d, lyft, far) => { const e = [8.5 + d, 30 - lyft]; ben(P, hip, e, 3, ton => Bx[Math.min(3, ton + (far ? 1 : 0))]); const x = Math.floor(e[0] - 1), y = Math.floor(e[1]) - 1; P.rect(x, y, 4, 2, far ? SK[2] : SK[1]); if(!far) P.rect(x, y, 2, 1, SK[0]); P.rect(x, y + 2, 5, 1, far ? 0xb8a890 : VITT[0]); P.px(x + 4, y + 1, far ? SK[2] : SK[1]); };
  if(walk){ benet([-3, 0, 3, 0][k], k === 1 ? 2 : 0, true); benet([3, 0, -3, 0][k], k === 3 ? 2 : 0, false); } else { benet(-1, 0, true); benet(1, 0, false); }
  if(S.rygg){ const R = ramp(S.rygg); P.rect(1, 15 + yb, 4, 8, R[1]); P.rect(1, 15 + yb, 4, 1, R[0]); P.rect(1, 22 + yb, 4, 1, R[3]); P.rect(1, 16 + yb, 1, 6, R[0]); P.rect(1, 18 + yb, 3, 1, R[2]); P.px(2, 19 + yb, GUL[1]); }
  if(walk){ const hx = 7.5 + [2, 0, -2, 0][k]; ben(P, [7.5, 16 + yb], [hx, 21 + yb], 2, () => J[3]); P.px(hx, 21 + yb, H[2]); }
  // håret bakom
  if(S.typ === 'lang'){ P.rect(2, 7 + yb, 4, 11, Ha[1]); P.rect(2, 7 + yb, 1, 10, Ha[0]); P.rect(4, 10 + yb, 1, 7, Ha[2]); P.rect(3, 18 + yb, 3, 1, Ha[2]); }
  if(S.typ === 'svans'){ oval(P, 2.2, 10 + yb, 2.1, 4, t => Ha[t]); P.rect(3, 7 + yb, 1, 2, ROD[1]); }
  if(S.typ === 'knut') oval(P, 4.2, 2.6 + yb, 2.6, 2.5, t => Ha[t]);
  if(S.typ === 'lock'){ oval(P, 4.8, 5 + yb, 3.4, 3.4, t => Ha[t]); oval(P, 9, 2.8 + yb, 5.2, 2.8, t => Ha[t]); oval(P, 4.2, 10 + yb, 2.6, 2.8, t => Ha[t]); }
  // bålen: jackan med krage, dragkedja och ficka, eller förklädet
  P.rect(7, 13 + yb, 4, 2, H[2]); P.rect(6, 14 + yb, 6, 1, J[0]); P.rect(5, 15 + yb, 7, 9, J[1]); P.rect(5, 15 + yb, 1, 9, J[0]); P.rect(11, 15 + yb, 1, 9, J[2]); P.rect(5, 23 + yb, 7, 1, J[2]); P.rect(5, 24 + yb, 7, 1, J[3]);
  if(S.forklade){ const R = ramp(S.forklade); P.rect(7, 16 + yb, 5, 10, R[1]); P.rect(7, 16 + yb, 5, 1, R[0]); P.rect(11, 17 + yb, 1, 9, R[2]); P.rect(7, 25 + yb, 5, 1, R[2]); P.px(7, 15 + yb, R[2]); P.px(10, 15 + yb, R[2]); P.rect(5, 20 + yb, 2, 1, R[2]); P.px(8, 20 + yb, 0xfff8ec); P.px(10, 20 + yb, 0xfff8ec); P.px(9, 21 + yb, 0xfff8ec); P.rect(8, 22 + yb, 3, 1, 0xfff8ec); }
  else { P.rect(9, 14 + yb, 3, 1, 0xfff8ec); P.rect(10, 16 + yb, 1, 7, J[3]); P.px(10, 15 + yb, GUL[1]); P.rect(6, 20 + yb, 3, 1, J[2]); }
  // huvudet
  const M = S.mossa ? ramp(S.mossa) : null, Kp = S.keps ? ramp(S.keps) : null;
  oval(P, 9, 7.6 + yb, 6, 5.9, (t, nx, ny) => M && ny < -0.26 ? (ny > -0.46 ? (nx * 9 & 1 ? M[0] : M[1]) : M[Math.min(3, t)]) : Kp && ny < -0.34 ? Kp[Math.min(3, t)] : nx < -0.24 - ny * 0.3 || ny < -0.5 || (ny < -0.24 && nx < 0.35) ? Ha[Math.min(3, t)] : H[Math.min(2, t)]);
  if(M) oval(P, 8.8, 1.4 + yb, 1.9, 1.6, t => [0xffffff, 0xfff8ec, VITT[1], VITT[2]][t]);
  if(Kp){ P.rect(11, 5 + yb, 7, 1, Kp[2]); P.rect(11, 4 + yb, 6, 1, Kp[1]); P.rect(6, 2 + yb, 3, 1, Kp[0]); }
  P.rect(6, 8 + yb, 2, 2, H[1]); P.px(6, 9 + yb, H[2]); P.px(15, 9 + yb, H[1]);
  P.rect(11, 7 + yb, 2, 3, OGA); P.px(11, 7 + yb, 0xffffff); P.px(12, 9 + yb, 0x6a4c4c); P.rect(11, 5 + yb + (Kp || M ? 1 : 0), 2, 1, M || Kp ? mix(H[2], Ha[3], 0.3) : Ha[2]);
  P.px(9, 10 + yb, mix(H[1], 0xf0607c, 0.5)); P.px(10, 10 + yb, mix(H[1], 0xf0607c, 0.42)); P.px(12, 11 + yb, 0xb04c44); P.px(13, 11 + yb, 0xb04c44); P.px(14, 10 + yb, 0xb04c44);
  // närmaste armen (och skålen)
  const hand = (x, y) => { P.rect(Math.floor(x - 0.5), Math.floor(y), 2, 2, H[0]); P.px(Math.floor(x - 0.5) + 1, Math.floor(y) + 1, H[2]); };
  if(S.skal) skalRit(P, 11, 17 + yb, ROD);
  if(vink){ const e = [15.5 + (f & 1) * 0.8, 11 - (f & 1) * 1.5]; ben(P, [9.5, 16 + yb], e, 2, () => J[2]); P.px(9, 15 + yb, J[0]); hand(e[0] + 0.6, e[1] - 2.2); }
  else if(S.skal){ ben(P, [8, 16 + yb], [11.5, 19.5 + yb], 2, () => J[2]); hand(11.6, 19 + yb); }
  else { const hx = 7.5 + (walk ? [-2, 0, 2, 0][k] : 0); ben(P, [7.5, 16 + yb], [hx, 21.5 + yb], 2, () => J[2]); P.px(7, 15 + yb, J[0]); hand(hx, 21 + yb); }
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
  // tältduken med veck och en bård av halvrunda flikar
  for(let y = 0; y < 13; y++) for(let x = 0; x < w; x++){ const r = ((x + 4) >> 3) & 1, i = (x + 4) & 7, fl = y > 9 && Math.hypot(i - 3.5, y - 9.5) > 3.6; if(fl) continue; P.px(x, y, r ? (i === 0 ? 0xffffff : i > 5 ? VITT[2] : 0xfff8ec) : i === 0 ? ROD[0] : i > 5 ? ROD[2] : ROD[1]); }
  for(let y = 9; y < V; y++) for(let x = 0; x < w; x++) if(P.get(x, y) < 0) P.px(x, y, y < 11 ? 0x7c4c5c : (x % 11 === 0 ? 0x986878 : 0xac7c88));
  // publiken bakom räcket
  for(let i = 0, x = 6; x < w - 6; x += 11, i++){ const H = PAL.hud[(i * 3) % 5], Hr = [0x8e5630, 0xf2c860, 0x3a2a2c, 0xd0642a, 0xc8c4c0][i % 5], T = [BLA, GRON, ROSA && LILA, GUL, ROD][(i * 2) % 5], y = 15 + (i & 1); oval(P, x, y + 1, 3.4, 3.4, (t, nx, ny) => ny < -0.2 ? Hr : H[Math.min(2, t)]); P.px(x - 2, y + 1, OGA); P.px(x + 1, y + 1, OGA); P.rect(x - 4, y + 5, 8, V - y - 5, T[1]); P.rect(x - 4, y + 5, 8, 1, T[0]); }
  P.rect(0, V - 3, w, 3, TRA[1]); P.rect(0, V - 3, w, 1, TRA[0]); P.rect(0, V - 1, w, 1, TRA[3]);
  for(let i = 0, x = 3; x + 5 < w; x += 9, i++){ const c = VIMPEL[i % VIMPEL.length]; for(let j = 0; j < 4; j++) P.rect(x + (j >> 1) + (j > 2 ? 1 : 0), V - 1 + j, Math.max(1, 5 - j - (j > 2 ? 0 : j & 1)), 1, j === 0 ? mix(c, 0xffffff, 0.35) : c); }
  for(let y = V + 3; y < h; y++) for(let x = 0; x < w; x++) P.px(x, y, ((x + (y - V) * 2) >> 3) & 1 ? GRAS[1] : 0x7cb644); for(let y = V; y < V + 3; y++) for(let x = 0; x < w; x++) if(P.get(x, y) < 0 || y === V + 2 && P.get(x, y) < 0) P.px(x, y, GRAS[3]);
  for(let i = 0; i < w / 9; i++){ const x = (hash(i, 1, 61) * w) | 0, y = V + 8 + ((hash(i, 2, 61) * (h - V - 10)) | 0); P.px(x, y, GRAS[0]); P.px(x + 1, y - 1, GRAS[0]); P.px(x + 2, y, GRAS[2]); }
  for(let x = 0; x < w; x++){ const y = V + 5 + Math.round(Math.sin(((x + 1) % 20) / 20 * Math.PI) * 2); P.px(x, y, ROD[1]); P.px(x, y + 1, ROD[2]); }
  for(let x = 8; x < w + 10; x += 20){ const X = x - 9; P.rect(X, V + 2, 2, 9, GUL[1]); P.rect(X + 1, V + 3, 1, 8, GUL[2]); P.rect(X, V + 1, 2, 2, GUL[0]); P.rect(X - 1, V + 11, 4, 1, 0x386c2e); }
  return P.canvas(); }); }
const SIFFRA = { 1: ['.a.', 'aa.', '.a.', '.a.', 'aaa'], 2: ['aa.', '..a', '.a.', 'a..', 'aaa'], 3: ['aa.', '..a', '.a.', '..a', 'aa.'] };
export function pall(){ return memo('pall', () => { const P = Pix(96, 24);
  for(const [i, plats, hh] of [[0, 2, 16], [1, 1, 22], [2, 3, 12]]){ const x = i * 32, y = 24 - hh, M = plats === 1 ? GUL : plats === 2 ? [STAL[0], STAL[1], STAL[2], STAL[3]] : [0xf0b888, 0xd08850, 0xa86434, 0x7c4424];
    P.rect(x, y, 32, hh, 0xfff8ec); P.rect(x, y, 32, 2, 0xffffff); P.rect(x + 30, y + 3, 2, hh - 3, VITT[2]); P.rect(x, 22, 32, 2, VITT[2]); P.rect(x, y + 2, 32, 2, M[1]); P.rect(x, y + 2, 32, 1, M[0]); P.rect(x, y + 4, 32, 1, 0x1e1a14, 0.14);
    const F = plats === 3 ? 1 : 2, bw = 3 * F, X = x + 16 - (bw >> 1), Y = y + 6 + (plats === 1 ? 2 : 0) - (plats === 2 ? 1 : 0); SIFFRA[plats].forEach((r, j) => { for(let k = 0; k < 3; k++) if(r[k] === 'a') P.rect(X + k * F, Y + j * F - (plats === 3 ? 0 : 0), F, F, plats === 3 ? M[3] : M[2]); }); }
  P.kontur(); return P.canvas(); }); }
// s10: kvällspromenaden på stranden. Spelaren (samma keps och förkläde som porträttet), himlen i solnedgång i platta
// band, havet med solens spegling och skum som rör sig, sanden som en ruta på 64 bildpunkter som upprepas när stranden
// rullar förbi, och sakerna hundarna hittar (pinne, snäcka, sjöstjärna). Himmel, hav och sand är mark: ingen kontur.
const SPELAREN = { hud: 0, har: 0x9a6a3e, typ: 'kort', jacka: 0xf4e4c4, byxa: 0x4a6a9c, keps: 0xb4502e, forklade: 0x67a63e };
export function spelare(anim, fi){ const [a, f] = folkAnim(anim, fi); return memo('spl' + a + f, () => { const P = Pix(18, 32); manniska(P, SPELAREN, a, f); return ut(P, [8.5, 31, 6, 1]); }); }
// var handen sitter (bildpunkter i figuren), för kopplet
export const spelareHand = (anim, fi) => { const k = (fi | 0) & 3, w = anim === 'walk'; return [7.5 + (w ? [-2, 0, 2, 0][k] : 0), 21.5 + (w && !(k & 1) ? 1 : 0)]; };
const HIMMEL = [0x6a5aa0, 0x8a5c9c, 0xb8648e, 0xe0786c, 0xf29a58, 0xf8bc6c, 0xffd88c];
export function himmel(w, h){ w = Math.max(16, w | 0); h = Math.max(16, h | 0); return memo('himmel' + w + 'x' + h, () => { const P = Pix(w, h), n = HIMMEL.length, sx = Math.round(w * 0.68);
  // solnedgången i platta band med en vågig gräns, solen med två ringar, moln med ljus undersida och ett segel
  for(let y = 0; y < h; y++) for(let x = 0; x < w; x++){ const v = y + Math.sin(x / 9) * 1.4 + Math.sin(x / 23 + 1) * 1.6; P.px(x, y, HIMMEL[kl(Math.floor((Math.max(0, v) / h) ** 0.8 * n), 0, n - 1)]); }
  for(let y = h - 22; y < h; y++) for(let x = sx - 22; x <= sx + 22; x++){ const d = Math.hypot(x + 0.5 - sx, y + 0.5 - h + 1); if(d <= 21) P.px(x, y, d < 10 ? (x + y < sx + h - 9 ? 0xfffbdc : 0xfff0a8) : d < 15 ? 0xffe090 : mix(P.get(x, y), 0xffe090, 0.4)); }
  const moln = (x, y, l) => { for(const [dx, r] of [[0, 3], [l * 0.3, 5], [l * 0.6, 4], [l, 2]]) oval(P, x + dx, y - r * 0.5, r + 2, r, t => [0xffd8c4, 0xf8b0a8, 0xe08ca0, 0xc87498][t]); P.rect(x - 4, y, l + 9, 2, 0xffc8a0); P.rect(x - 2, y + 2, l + 4, 1, 0xf8a888); };
  moln(Math.round(w * 0.14), Math.round(h * 0.42), 20); moln(Math.round(w * 0.44), Math.round(h * 0.26), 13); moln(Math.round(w * 0.86), Math.round(h * 0.5), 16);
  for(const [x, y] of [[0.08, 0.08], [0.3, 0.05], [0.42, 0.12], [0.7, 0.07], [0.94, 0.14], [0.58, 0.16], [0.2, 0.18]]) P.px(Math.round(w * x), Math.round(h * y), 0xfff8ec);
  for(const [x, y] of [[0.36, 0.5], [0.41, 0.46]]){ const X = Math.round(w * x), Y = Math.round(h * y); P.px(X - 2, Y - 1, 0x5a3c64); P.px(X - 1, Y, 0x5a3c64); P.px(X, Y + 1, 0x5a3c64); P.px(X + 1, Y, 0x5a3c64); P.px(X + 2, Y - 1, 0x5a3c64); }
  return P.canvas(); }); }
const HAV = [0x9ac4e4, 0x6a9cd0, 0x4a78b4, 0x34589a];
export function hav(w, h, fi){ w = Math.max(16, w | 0); h = Math.max(12, h | 0); const f = (fi | 0) & 1; return memo('hav' + w + 'x' + h + f, () => { const P = Pix(w, h), sx = Math.round(w * 0.68), H2 = [0xf0b0a0, 0x8c98cc, 0x5c80c0, 0x3c60a4];
  for(let y = 0; y < h; y++) P.rect(0, y, w, 1, y < 1 ? H2[0] : y < h * 0.36 ? H2[1] : y < h * 0.7 ? H2[2] : H2[3]);
  for(let i = 0; i < w * h / 46; i++){ const x = (hash(i, 3, 5) * w) | 0, y = 2 + ((hash(i, 4, 5) * (h - 9)) | 0), l = 3 + ((hash(i, 6, 5) * 5) | 0), c = y < h * 0.36 ? 0xf0b8b4 : y < h * 0.7 ? H2[1] : H2[2]; P.rect(x + (f ? 1 : 0), y, l, 1, c); P.rect(x + 1 + (f ? 1 : 0), y + 1, l - 2, 1, y < h * 0.36 ? H2[2] : H2[3]); }
  for(let y = 1, i = 0; y < h - 6; y += 2, i++){ const l = Math.max(3, 18 - i * 1.5 + ((i + f) & 1) * 3); P.rect(Math.round(sx - l / 2) + (i & 1), y, Math.round(l), 1, i < 3 ? 0xfff4b8 : 0xffd488); }
  const bx0 = Math.round(w * 0.2); P.rect(bx0, 1, 9, 2, 0x7c4a3c); P.rect(bx0 + 1, 3, 7, 1, 0x5a343c); for(let j = 0; j < 1; j++) P.px(bx0 + 4, 0, 0xfff8ec);
  for(let x = 0; x < w; x++){ const y = h - 5 + Math.round(Math.sin((x + f * 5) * 0.28) * 1.4); P.rect(x, y, 1, h - y, 0xb4d4e8); P.rect(x, y, 1, 2, 0xffffff); if((x + f * 3) % 7 < 3) P.px(x, y + 3, 0xffffff); }
  return P.canvas(); }); }
export function sandRemsa(h){ h = Math.max(8, h | 0); return memo('sandr' + h, () => { const P = Pix(64, h), S = [0xf8dca4, 0xecc484, 0xd8a868, 0xb8844c];
  for(let y = 0; y < h; y++) for(let x = 0; x < 64; x++){ const v = 6 + Math.round(Math.sin(x / 32 * Math.PI) * 1.4); P.px(x, y, y < v ? S[2] : y === v ? S[0] : S[1]); }
  // vindens krusningar, stenar och en snäcka
  for(let i = 0; i < h / 7; i++){ const y = 12 + i * 7 + ((hash(i, 1, 71) * 3) | 0), x0 = (hash(i, 2, 71) * 40) | 0, l = 9 + ((hash(i, 3, 71) * 12) | 0); for(let k = 0; k < l; k++){ const yy = y + Math.round(Math.sin(k / l * Math.PI) * -1.6); if(yy < h - 1){ P.px((x0 + k) & 63, yy, S[0]); P.px((x0 + k) & 63, yy + 1, S[2]); } } }
  for(let i = 0; i < h / 9; i++){ const x = (hash(i, 9, 2) * 60) | 0, y = 10 + ((hash(i, 8, 2) * (h - 14)) | 0), t = hash(i, 7, 2); if(t < 0.55){ P.rect(x, y, 2, 1, t < 0.25 ? 0xfff0d0 : S[0]); P.rect(x, y + 1, 2, 1, S[2]); } else { P.px(x, y, S[2]); P.px(x + 2, y + 1, S[2]); } }
  return P.canvas(); }); }
const STRANDSAK = {
  pinne: ['..........UT', '.......UTTt.', '..FE.UTTt...', '...UUTTt....', '.UTTTt.uT...', 'UTTt........', 'tt..........'],
  snacka: ['...pDDDd...', '.pDDdDDdDd.', 'pDdDDdDDdDd', 'DDdDDdDDdDd', '.DDdDdDDdd.', '..DDdDDdd..', '....NNn....'],
  stjarna: ['.....Y.....', '.....O.....', '....YOO....', 'YOOOOOOOOOo', '.YOOYOOOoo.', '...OOOOo...', '..YOOOOoo..', '..OOo.oOo..', '.OO.....oo.'],
};
export function strandSak(id){ return memo('ssak' + id, () => { const k = STRANDSAK[id] || STRANDSAK.pinne, P = Pix(k[0].length + 2, k.length + 3); karta(P, 1, 1, k, { p: 0xffd4e4 });
  return ut(P, [(k[0].length + 1) / 2, k.length + 1, (k[0].length + 1) / 2, 1]); }); }
// spelarens figur: glad person med rödbrun keps och grönt förkläde med en tass på
export function agarePortratt(){ return memo('agp', () => { const P = Pix(24, 24), F = Pix(24, 24), K = PAPPER, H = PAL.hud[0], Kp = [0xf08c5c, 0xc85c38, 0x984030, 0x702c2a], HAR = [0xd89c5c, 0xa87040, 0x7c4c30], Fk = [0xa8dc74, 0x67a63e, 0x4c8a36];
  P.ellips(11.5, 11.5, 11, 11, TRA[3]); P.ellips(11.5, 11.5, 10, 10, 0x9cd4e4); P.ellips(11, 11, 9, 9, 0xb8e8f2); for(let x = 4; x < 20; x++) P.px(x, 20, 0x86c04a);
  F.rect(3, 20, 18, 4, 0xfff8ec); F.rect(3, 20, 2, 4, VITT[1]); F.rect(19, 20, 2, 4, VITT[2]); F.rect(7, 20, 10, 4, Fk[1]); F.rect(7, 20, 10, 1, Fk[0]); F.rect(16, 21, 1, 3, Fk[2]); F.rect(7, 19, 2, 1, Fk[2]); F.rect(15, 19, 2, 1, Fk[2]);
  F.rect(4, 9, 3, 7, HAR[1]); F.rect(4, 9, 1, 6, HAR[0]); F.rect(17, 9, 3, 7, HAR[2]);
  oval(F, 12, 12.6, 6.6, 6.4, t => H[Math.min(2, t)]); F.rect(10, 18, 4, 2, H[2]); F.rect(5, 12, 1, 3, H[1]); F.rect(18, 12, 1, 3, H[2]);
  for(const x of [8, 14]){ F.rect(x, 11, 2, 4, OGA); F.px(x, 11, 0xffffff); F.px(x + 1, 14, 0x7a4c40); } F.rect(6, 15, 2, 1, mix(H[1], 0xf0607c, 0.5)); F.rect(16, 15, 2, 1, mix(H[1], 0xf0607c, 0.5)); F.px(12, 14, H[2]); F.px(11, 14, H[1]);
  F.rect(10, 16, 4, 1, 0xa8443c); F.px(9, 15, 0xb85a4a); F.px(14, 15, 0xb85a4a); F.rect(11, 17, 2, 1, 0xf08c84);
  for(let y = 1; y < 9; y++) for(let x = 3; x < 21; x++){ const d = ((x + 0.5 - 12) / 7.8) ** 2 + ((y + 0.5 - 9) / 7.6) ** 2; if(d <= 1) F.px(x, y, (x - 12) + (y - 9) * 1.4 < -8 ? Kp[0] : x > 16 ? Kp[2] : Kp[1]); }
  F.rect(4, 8, 17, 1, Kp[0]); F.rect(4, 9, 17, 1, Kp[2]); F.rect(5, 10, 14, 1, Kp[3]); F.rect(11, 1, 2, 1, Kp[0]); karta(F, 10, 3, ['a.a.', '.aa.', 'aaaa', '.aa.'], { a: 0xfff0d0 });
  F.kontur(); for(let y = 0; y < 24; y++) for(let x = 0; x < 24; x++){ const c = F.get(x, y); if(c >= 0 && (x - 11.5) ** 2 + (y - 11.5) ** 2 <= 10.6 ** 2) P.px(x, y, c); }
  return P.canvas(); }); }
// =====================================================================================================================
// SMÅ SAKER I DAGISET
// =====================================================================================================================
const GLYF = {
  mat: ['...UTT....', '..UTUTTt..', '.UTTTTUTt.', 'PPPPPPPPPP', 'rRRRRRRRrr', '.RRWWRRRr.', '.RRWWRRRr.', '.rRRRRRrr.', '.rrrrrrrr.'],
  lek: ['...FFFF...', '..YFFFFW..', '.WFFFFWEE.', '.FWFFFWEEe', '.FFWFWEEEe', '.FFWFWEEee', '.FWFFFWEe.', '..EEEEWe..', '...eeee...'],
  bad: ['..WAA.....', '.WAAAa....', '.AAAAa.WA.', '.AAAaa.Aaa', '..aaa..aa.', '......WAA.', '.WA..WAAAa', '.Aa..AAAaa', '......aaa.'],
  sov: ['...YYY...G', '..YYG...GG', '.YYG...GGG', '.YYG......', '.YYGG...g.', '.YYYGGGGg.', '..YYYGGg..', '...ggg....'],
  fon: ['..PRRRR...', '.PRRRRRrS.', '.RRWARRrSs', '.RRAARRrSs', '.RRRRRRrS.', '..rRRrr..C', '...RRr..C.', '...RRr...C', '...rrr....'],
  spring: ['RW......RW', 'WW......WW', 'WWRRWWRRWW', 'WW......WW', 'WWBBWWBBWW', 'WW......WW', 'WWRRWWRRWW', 'WW......WW', 'vv......vv'],
  sim: ['..RRWWR...', '.PRRWWRr..', '.WW...rWw.', '.WW....Ww.', '.RRr..rRr.', '.rRWWRRr..', 'AaArrraAaA', 'aAAAaAAAaA', 'aaaaaaaaaa'],
  vet: ['...PRRr...', '...RRRr...', '...RRRr...', 'PRRRRRRRRr', 'RRRRRRRRRr', 'RRRRRRRRRr', '...RRRr...', '...RRRr...', '...rrrr...'],
  godis: ['..........', '.UU....UU.', 'UNUT..UUUT', 'UUUUUUUUUT', '.TUuUuUuT.', 'UUUTTTTUUT', 'UTTt..UTTt', '.tt....tt.'],
  hjarta: ['..........', '.RRR..RRr.', 'RPWRRRRRRr', 'RPRRRRRRRr', 'RRRRRRRRrr', '.RRRRRRrr.', '..RRRRrr..', '...RRrr...', '....rr....'],
  utrop: ['...PRRr...', '...PRRr...', '...PRRr...', '...RRRr...', '....RR....', '....rr....', '..........', '...PRRr...', '...Rrrr...'],
  lek_rep: ['.BBb......', 'BCBBb.....', 'BBBBbW....', '.bbbWBW...', '...WBWBW..', '....WBWBb.', '.....WBBBb', '......BCBb', '......bBbb'],
  lek_anka: ['....YYG...', '...YGGGg..', '...YGKGOO.', 'G..YGGGoo.', 'YG..GGg...', 'YGGGGGGGg.', 'YGGGgGGGg.', '.GGGGGGgg.', '..gggggg..'],
  lek_ben: ['.vv....vv.', 'vWWv..vWWv', 'vWWWvvWWWv', '.vWWWWWWv.', '.vWWWWWWv.', 'vWWwvvWwwv', 'vWwv..vwwv', '.vv....vv.', '..........'],
  las: ['...SSSs...', '..Ss..Ss..', '..Ss..Ss..', '.YGGGGGGg.', '.YGGGGGGg.', '.YGGKKGGg.', '.YGGKKGGg.', '.GGGGGGgg.', '.gggggggg.'],
};
GLYF.lek_boll = GLYF.lek;
export const bubblaNamn = Object.keys(GLYF);
export function bubbla(namn, arg){ return memo('bub' + namn + (arg ? 1 : 0), () => { const P = Pix(18, 18), K = arg ? [0xffe4dc, 0xffd0c4, ROD[1]] : [0xffffff, 0xfffaf0, VITT[2]];
  platta(P, 1, 1, 16, 13, [K[0], K[1], K[2]]); P.rect(1, 12, 16, 1, K[1]); P.rect(2, 13, 14, 1, K[2]); P.px(1, 1, -1); P.rect(6, 13, 4, 1, K[1]); P.rect(6, 14, 3, 1, K[1]); P.rect(6, 15, 2, 1, K[2]);
  karta(P, 4, 2 + ((10 - (GLYF[namn] || GLYF.utrop).length) >> 1), GLYF[namn] || GLYF.utrop, namn === 'lek_ben' ? { v: 0xa8845c, W: 0xf6e0b8, w: 0xdcbc8c } : {}); return ut(P); }); }
// m13: en liten röd lapp «+1» på bubblans hörn när hunden vill fler saker efter den här
const SIFFROR = { '+': ['...', '.a.', 'aaa', '.a.', '...'], 1: ['.a.', 'aa.', '.a.', '.a.', 'aaa'], 2: ['aa.', '..a', '.a.', 'a..', 'aaa'], 3: ['aa.', '..a', '.a.', '..a', 'aa.'] };
export function bubblaFler(n){ n = kl(n | 0, 1, 3); return memo('bubf' + n, () => { const P = Pix(11, 9);
  platta(P, 1, 1, 9, 7, [ROD[0], ROD[1], ROD[2]]); karta(P, 2, 2, SIFFROR['+'], { a: 0xfff8ec }); karta(P, 6, 2, SIFFROR[n], { a: 0xfff8ec }); return ut(P); }); }
export function skum(fi){ const f = (fi | 0) & 3; return memo('skum' + f, () => { const P = Pix(24, 10); for(let i = 0; i < 7; i++){ const x = 3 + i * 3 + ((i + f) & 1), y = 6 - ((i * 2 + f) % 3), r = (i + f) % 3 === 0 ? 2.8 : 1.9; skiva(P, x, y, r, [0xffffff, 0xffffff, 0xe0f4fa, 0xb8e0f0]); } P.px(4 + f * 5, 1, 0xffffff); P.px(18 - f * 3, 2 - (f & 1), 0xd0ecf8); return ut(P); }); }
export function droppar(fi){ const f = (fi | 0) & 3; return memo('drop' + f, () => { const P = Pix(24, 14);
  for(let i = 0; i < 9; i++){ const a = rad(i * 22 + 4 + (f & 1) * 9), d = 3 + f * 2.4 + (i % 3), x = 12 + Math.cos(a) * d * 1.25, y = 12 - Math.sin(a) * d; if(f === 3 && i % 2) continue; P.px(x, y, VATTEN[0]); P.px(x, y + 1, VATTEN[1]); if(i % 3 === 0) P.px(x + (x < 12 ? -1 : 1), y, 0xffffff); }
  return P.canvas(); }); }
export function zzz(fi){ const f = (fi | 0) & 3; return memo('zzz' + f, () => { const P = Pix(10, 12), s = ['BBB', '.B.', 'BBB'], b = ['BBBB', '..B.', '.B..', 'BBBB'];
  if(f < 2) karta(P, 1 + f, 8 - f * 2, s); else { karta(P, 4 + (f - 2), 3 - (f - 2) * 2, b); karta(P, 1 + (f - 2), 8 - (f - 2) * 2, s); } return ut(P); }); }
export function boll(fi){ const f = (fi | 0) & 3; return memo('boll' + f, () => { const P = Pix(8, 8); skiva(P, 4, 4, 3, [0xf4ff90, 0xc8e850, 0x98bc38, 0x6c8c2c]); for(const [x, y] of [[[3, 1], [2, 3], [1, 4]], [[4, 1], [4, 3], [5, 5]], [[6, 3], [4, 4], [3, 6]], [[1, 3], [3, 4], [5, 6]]][f]) P.px(x, y, 0xffffff); return ut(P); }); }
// s3: favoritleksakerna på rastgårdens platser (och på hundbokens kort): bollen, repet, gummiankan och tuggbenet.
// Bollen har fyra bilder (den rullar), de andra en. Ljuset uppifrån vänster, kontur via ut().
const LEKKARTA = {
  rep: ['.CBb......CBb', 'CBBBb....BBBBb', 'BBBBWCWBWCBBBb', 'bBBbbWBWBWbBBb', '.bbb......bbb'],
  anka: ['....YYGg.', '...YGKGgO', 'G..YGGGoo', 'YG..GGg..', 'YGGGGGGg.', 'GGGgGGGg.', '.gggggg..'],
  ben: ['.WW.....WW.', 'WWWw...WWWw', 'WWWWWWWWWWw', '.wwwwwwwwv.', 'WWwv...Wwwv', '.wv.....vv.'],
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
// en rund skiva med fyra toner och glans uppe till vänster
const skiva = (P, x, y, r, R) => oval(P, x, y, r, r, t => R[Math.min(R.length - 1, t)]);
// takpannorna bakom skylten och snabbraden (mörka, så att vit text går att läsa)
export function tak(w, h){ return memo('tak' + w + 'x' + h, () => { const P = Pix(w, h); for(let y = 0; y < h; y++) for(let x = 0; x < w; x++){ const r = Math.floor((h - 1 - y) / 7), j = 6 - ((h - 1 - y) % 7), i = (x + (r & 1) * 5) % 10, n = hash((x + (r & 1) * 5) / 10 | 0, r, 51), B = n < 0.25 ? 0x5c302c : n > 0.8 ? 0x4a2628 : 0x522b2a;
    P.px(x, y, i === 9 ? 0x341a1e : j === 6 || (j === 5 && (i === 0 || i === 8)) ? 0x2c161a : j === 0 ? 0x3e2022 : j === 5 && i > 1 && i < 7 ? 0x6e3a34 : i === 0 ? 0x64342e : B); } return P.canvas(); }); }
// namnskylten över ett rum: typ 'passar' (grön), 'last' (grå) eller vanlig
export function etikett(w, typ){ return memo('eti' + w + (typ || ''), () => { const P = Pix(w, 10), R = typ === 'passar' ? [FARG.gron[1], FARG.gron[2], FARG.gron[3]] : typ === 'last' ? [0x7c6c68, 0x5c4e4e, 0x3a2e30] : [0x94603c, 0x6a4030, 0x40261f]; platta(P, 0, 0, w, 10, [R[0], R[1], R[1]], R[2]); P.px(1, 1, R[2]); P.px(w - 2, 1, R[2]); P.px(1, 8, R[2]); P.px(w - 2, 8, R[2]); return P.canvas(); }); }
const FARG = { rod: [0xff9c84, 0xe8604c, 0xc23e3a, 0x7c2434], gron: [0xb0e878, 0x68b848, 0x3f8a38, 0x28582e], gul: [0xfff4a8, 0xf8d050, 0xdc9c30, 0x94601e], bla: [0xb4dcff, 0x5c98e0, 0x3c6cb8, 0x263f7c], gra: [0xdcd8d4, 0xaca8a8, 0x848084, 0x504c54], vit: [0xffffff, 0xfff8ec, 0xe4d0b0, 0x94704a], brun: [0xf0c088, 0xc98e52, 0x9c6236, 0x56321e] };
export function panel(w, h, typ){ return memo('pa' + typ + w + 'x' + h, () => { const P = Pix(w, h);
  if(typ === 'mork'){ platta(P, 0, 0, w, h, [0x7c5c54, 0x4a3434, 0x382628], 0x241a1c); P.px(1, 1, 0x241a1c); P.px(w - 2, 1, 0x241a1c); P.px(1, h - 2, 0x241a1c); P.px(w - 2, h - 2, 0x241a1c); return P.canvas(); }
  if(typ === 'gron'){ const F = FARG.gron; platta(P, 0, 0, w, h, [F[0], F[1], F[2]], F[3]); P.rect(1, 2, w - 2, Math.max(1, (h >> 1) - 3), mix(F[1], F[0], 0.28)); P.rect(1, h - 3, w - 2, 2, F[2]); for(const x of [1, w - 2]) for(const y of [1, h - 2]) P.px(x, y, F[3]); return P.canvas(); }
  if(typ === 'tra'){ platta(P, 0, 0, w, h, [TRA[0], TRA[1], TRA[2]], TRA[4]); for(let y = 5; y < h - 3; y += 5) for(let x = 2; x < w - 2; x++) if(hash(x >> 3, y, 3) < 0.5) P.px(x, y, TRA[2]);
    P.rect(1, 2, 1, h - 4, TRA[0]); P.rect(w - 2, 2, 1, h - 4, TRA[3]); for(const [x, y] of [[3, 3], [w - 4, 3], [3, h - 4], [w - 4, h - 4]]){ P.px(x, y, GUL[1]); P.px(x, y + 1, TRA[4]); } return P.canvas(); }
  const K = PAPPER; platta(P, 0, 0, w, h, [TRA[0], TRA[1], TRA[2]], TRA[4]); P.rect(1, 1, 1, h - 2, TRA[0]); P.rect(w - 2, 2, 1, h - 3, TRA[2]); P.rect(1, h - 2, w - 2, 1, TRA[3]); P.px(1, 1, TRA[4]); P.px(w - 2, 1, TRA[4]); P.px(1, h - 2, TRA[4]); P.px(w - 2, h - 2, TRA[4]);
  P.rect(2, 2, w - 4, h - 4, K[0]); P.rect(2, 2, w - 4, 1, TRA[3]); P.rect(2, 3, 1, h - 5, K[2]); P.rect(3, 3, w - 5, 1, K[2]); P.rect(3, h - 3, w - 5, 1, 0xffffff);
  if(w >= 24 && h >= 24) for(const [x, y] of [[2, 2], [w - 5, 2], [2, h - 5], [w - 5, h - 5]]){ P.rect(x, y, 3, 3, GUL[1]); P.px(x, y, GUL[0]); P.px(x + 2, y + 2, GUL[3]); P.px(x + 2, y + 1, GUL[2]); P.px(x + 1, y + 2, GUL[2]); }
  return P.canvas(); }); }
export function rundKnapp(d, farg, nere){ return memo('rk' + d + farg + (nere ? 1 : 0), () => { const P = Pix(d, d), F = FARG[farg] || FARG.gron, lip = d >= 14 ? 2 : 1, r = (d - lip) / 2, cx = (d - 1) / 2, cr = farg === 'vit' ? [TRA[0], TRA[2]] : [0xfff4d8, mix(F[2], 0xfff4d8, 0.35)];
  const rita = (oy, fyll) => { const cy = r - 0.5 + oy; for(let y = 0; y < d; y++) for(let x = 0; x < d; x++){ const dx = x - cx, dy = y - cy, q = Math.hypot(dx, dy); if(q > r + 0.1) continue; if(!fyll){ P.px(x, y, F[3]); continue; }
    if(q > r - 1){ P.px(x, y, F[3]); continue; } if(q > r - 2.1){ P.px(x, y, dx + dy < r * 0.5 ? cr[0] : cr[1]); continue; }
    const i = r - 2.1; P.px(x, y, q > i - 1.3 && dx + dy < -i * 0.55 ? F[0] : q > i - 1.6 && dx + dy > i * 0.6 ? F[2] : dy < -i * 0.1 && q < i - 1.3 ? mix(F[1], F[0], 0.22) : F[1]); } };
  if(!nere){ rita(lip, false); rita(0, true); } else rita(lip, true); return P.canvas(); }); }
export function knapp(w, h, farg, nere){ return memo('kn' + w + 'x' + h + farg + (nere ? 1 : 0), () => { const P = Pix(w, h), F = FARG[farg] || FARG.gron, lip = h >= 12 ? 2 : 1, y0 = nere ? lip : 0, H = h - lip;
  const form = (Y, fn) => { for(let j = 0; j < H; j++) for(let i = 0; i < w; i++){ const e = Math.min(i, w - 1 - i), k = Math.min(j, H - 1 - j); if(e + k < 2) continue; P.px(i, Y + j, fn(i, j, e, k)); } };
  if(!nere) form(lip, () => F[3]);
  form(y0, (i, j, e, k) => e === 0 || k === 0 || e + k === 2 ? F[3] : j === 1 || (i === 1 && j < H - 3) ? F[0] : j >= H - 3 ? F[2] : j < H * 0.45 ? mix(F[1], F[0], 0.25) : F[1]); if(w > 12 && H > 9){ P.px(3, y0 + 2, 0xffffff); P.px(4, y0 + 2, 0xffffff); P.px(3, y0 + 3, 0xffffff); }
  return P.canvas(); }); }
export function flik(w, h, aktiv){ return memo('fl' + w + 'x' + h + (aktiv ? 1 : 0), () => { const P = Pix(w, h), K = PAPPER, y0 = aktiv ? 0 : 2, F = aktiv ? [0xffffff, K[0], K[1]] : [K[2], K[2], K[3]];
  for(let y = y0; y < h; y++) for(let x = 0; x < w; x++){ const e = Math.min(x, w - 1 - x); if(e + (y - y0) < 2) continue; const kant = e === 0 || y === y0 || e + (y - y0) === 2 || y === h - 1; P.px(x, y, kant ? (aktiv ? TRA[2] : TRA[3]) : y === y0 + 1 ? F[0] : x === w - 2 ? F[2] : F[1]); }
  if(aktiv){ P.rect(3, h - 4, w - 6, 2, ROD[1]); P.rect(3, h - 4, w - 6, 1, ROD[0]); } return P.canvas(); }); }
export function prick(){ return memo('prick', () => { const P = Pix(7, 7); P.ellips(3, 3, 3, 3, 0xfff8ec); P.ellips(3, 3, 2, 2, ROD[2]); P.rect(2, 1, 2, 3, ROD[1]); P.rect(1, 2, 2, 2, ROD[1]); P.px(2, 2, 0xffd8cc); return P.canvas(); }); }
const css = c => '#' + c.toString(16).padStart(6, '0');
export function matare(g, x, y, w, h, andel, farg){ const F = FARG[farg] || FARG.gron, a = Math.max(0, Math.min(1, andel || 0));
  x = Math.round(x / 2) * 2; y = Math.round(y / 2) * 2; w = Math.round(w / 2) * 2; h = Math.round(h / 2) * 2;
  g.fillStyle = css(TRA[4]); g.fillRect(x + 2, y, w - 4, h); g.fillRect(x, y + 2, w, h - 4);
  g.fillStyle = '#8a6a4c'; g.fillRect(x + 2, y + 2, w - 4, h - 4); g.fillStyle = '#74563c'; g.fillRect(x + 2, y + 2, w - 4, 2);
  const fw = Math.round((w - 4) * a / 2) * 2; if(fw <= 0) return;
  g.fillStyle = css(F[1]); g.fillRect(x + 2, y + 2, fw, h - 4); g.fillStyle = css(F[0]); g.fillRect(x + 2, y + 2, fw, 2);
  if(h >= 10){ g.fillStyle = css(F[2]); g.fillRect(x + 2, y + h - 4, fw, 2); } }
export function bricka(w, h){ return memo('br' + w + 'x' + h, () => { const P = Pix(w, h);
  for(let y = 5; y < h; y++) for(let x = 0; x < w; x++){ const m = x % 26, pl = (x / 26) | 0, B = hash(pl, 1, 41) < 0.5 ? 0x7c4a2e : 0x74442c; let c = m === 25 ? 0x4c2a20 : m === 0 ? 0x94603c : B; const s = hash(pl, y >> 3, 43); if((y & 7) === 3 && m > 3 + s * 8 && m < 12 + s * 12) c = 0x683c28; if(y < 7) c = mul(c, y === 5 ? 0.62 : 0.8); P.px(x, y, c); }
  P.rect(0, 0, w, 1, 0xf6d09c); P.rect(0, 1, w, 2, TRA[0]); P.rect(0, 3, w, 1, TRA[1]); P.rect(0, 4, w, 1, TRA[4]); for(let x = 13; x < w; x += 26){ P.px(x, 2, TRA[2]); P.px(x + 1, 2, TRA[2]); P.px(x, 9, STAL[2]); P.px(x, 10, 0x4c2a20); } return P.canvas(); }); }
export function skylt(w, h){ return memo('sk' + w + 'x' + h, () => { const P = Pix(w, h), T = [0xb87a4c, 0x84503a, 0x70422f, 0x522d23, 0x38201c], kx = Math.max(6, Math.round(w * 0.14)), m = 3 + ((h - 3) >> 1);
  platta(P, 0, 3, w, h - 3, [T[0], T[1], T[2]], T[4]); for(let y = 5; y < h - 2; y++) for(let x = 2; x < w - 2; x++){ const s = hash(x >> 4, y, 7); if(y % 4 === 1 && s < 0.45) P.px(x, y, mix(T[1], T[2], 0.6)); else if(y % 4 === 3 && s > 0.7) P.px(x, y, mix(T[1], T[0], 0.4)); }
  P.rect(2, m, w - 4, 1, T[3]); P.rect(2, m + 1, w - 4, 1, T[0]); P.rect(1, 5, 1, h - 7, T[0]); P.rect(w - 2, 5, 1, h - 7, T[3]); P.rect(1, h - 3, w - 2, 1, T[2]); P.rect(1, h - 2, w - 2, 1, T[3]); for(const x of [1, w - 2]) for(const y of [4, h - 2]) P.px(x, y, T[4]);
  for(const x of [kx, w - kx - 3]){ P.rect(x, 0, 3, 2, STAL[2]); P.px(x + 1, 1, T[4]); P.px(x, 0, STAL[0]); P.rect(x + 1, 2, 1, 2, STAL[1]); P.rect(x, 4, 3, 2, STAL[3]); P.px(x, 4, STAL[0]); }
  for(const [x, y] of [[3, 6], [w - 5, 6], [3, h - 6], [w - 5, h - 6]]){ P.rect(x, y, 2, 2, GUL[2]); P.px(x, y, GUL[0]); P.px(x + 1, y + 1, GUL[3]); }
  return P.canvas(); }); }
// ---------- ikonerna 16×16 ----------
const HUDR = PAL.hud[0], BLAR = R3(BLA), RODR = R3(ROD), GULR = R3(GUL), BRUN = [TRA[1], TRA[2], TRA[4]];
function kors(P, x, y, s, R){ const a = Math.round(s * 0.3), b = s - 2 * a;
  P.rect(x + a, y, b, s, R[1]); P.rect(x, y + a, s, b, R[1]);
  P.rect(x + a, y, b, 1, R[0]); P.rect(x + a, y, 1, a, R[0]); P.rect(x, y + a, a, 1, R[0]); P.rect(x, y + a, 1, b, R[0]);
  P.rect(x + a, y + s - 1, b, 1, R[2]); P.rect(x + s - 1, y + a, 1, b, R[2]); P.rect(x + a + b - 1, y + a + b, 1, a, R[2]); P.rect(x + a + b, y + a + b - 1, a, 1, R[2]); }
const TROJA_IK = ['...CCB..BBb...', '..CBBBccBBBb..', '.CBBBBBBBBBBb.', 'CBBBBBBBBBBBBb', 'CBbBBBBBBBBbBb', 'WW.BWWWWWWb.WW', '...BWWWWWwb...', '...BBBBBBBb...', '...BWWWWWwb...', '...BBBBBBbb...', '...WwWwWwWw...'];
const LUVA_IK = ['................', '...........WW...', '..........WWWw..', '.......PRRrWwv..', '......PRRRRr....', '.....PPRRRRr....', '.....PRRRRRr....', '....PRRRRRRRr...', '....PRRRRRRrr...', '...PRRRRRRRRrq..', '...RRRRRRRRrrq..', '..WWWWWWWWWWWww.', '..WWWWWWWWWWwwv.', '...wvwvwvwvwvv..'];
const HDUK_IK = ['................', '...PRRRRRRRRr...', '..PReRRReRRReR..', '..RRrrrrrrrrRr..', '..RRr......RRr..', '..RRrr....rRRr..', '...RRRRRRRRRr...', '....RReRRRRr....', '....PRRr........', '....eeef........', '....PRRr........', '....PRRr........', '....eeef........', '....PRRr........', '....W.Ww........'];
const IK = {
  mynt: P => { skiva(P, 8, 8, 7, GUL); skiva(P, 7.6, 7.6, 5.2, [0xfff8c8, 0xfbdc68, 0xecbc44, 0xd8a030]); karta(P, 5, 5, ['.a.a.', 'a...a', '.aaa.', 'aaaaa', '.aaa.'], { a: 0xb87820 }); P.px(4, 4, 0xffffff); P.px(5, 3, 0xffffff); },
  stjarna: P => karta(P, 0, 0, ['.......GG.......', '......YYGG......', '......YYGG......', '.....WYYGGg.....', '.....YYYGGg.....', 'YYYYYYYYGGGGGGGg', '.YWYYYYYGGGGGgg.', '..YYYYYYGGGGgg..', '...YYYYYGGGgg...', '....YYYYGGGg....', '...YYYYGGGGgg...', '...YYYGGGGGgg...', '..YYYGGggGGGgg..', '..YYG......ggy..', '..G..........y..']),
  hjarta: P => karta(P, 0, 1, ['................', '..RRRR...RRRr...', '.RPPRRR.RRRRRr..', 'RPWPRRRRRRRRRRr.', 'RPPRRRRRRRRRRRr.', 'RPRRRRRRRRRRRRr.', 'RRRRRRRRRRRRRrr.', '.RRRRRRRRRRRRr..', '..RRRRRRRRRRr...', '...RRRRRRRRr....', '....RRRRRrr.....', '.....RRRrr......', '......Rrr.......', '.......q........']),
  meny: P => { for(const y of [2, 7, 12]){ P.rect(2, y, 12, 3, TRA[3]); P.rect(2, y, 12, 1, TRA[2]); P.rect(2, y + 2, 12, 1, TRA[4]); P.px(3, y + 1, GUL[1]); } },
  stang: P => { for(let i = 0; i < 10; i++){ P.rect(2 + i, 3 + i, 3, 2, ROD[2]); P.rect(11 - i, 3 + i, 3, 2, ROD[1]); } for(let i = 0; i < 4; i++) P.px(2 + i, 3 + i, ROD[0]); for(let i = 0; i < 10; i++) P.px(11 - i, 3 + i, ROD[0]); },
  ok: P => { for(let i = 0; i < 4; i++) P.rect(1 + i, 8 + i, 3, 3, GRON[1]); for(let i = 0; i < 9; i++) P.rect(5 + i, 11 - i, 2, 4, GRON[1]); for(let i = 0; i < 4; i++) P.px(1 + i, 8 + i, GRON[0]); for(let i = 0; i < 9; i++){ P.px(5 + i, 11 - i, GRON[0]); P.px(6 + i, 14 - i, GRON[2]); } },
  las: P => { P.rect(5, 1, 6, 2, STAL[1]); P.rect(4, 2, 2, 6, STAL[1]); P.rect(10, 2, 2, 6, STAL[2]); P.rect(5, 1, 3, 1, STAL[0]); P.px(4, 3, STAL[0]); platta(P, 2, 7, 12, 8, [GUL[0], GUL[1], GUL[2]]); P.rect(3, 13, 10, 1, GUL[2]); P.rect(7, 9, 2, 2, MORK); P.rect(7, 11, 2, 2, GUL[3]); P.px(3, 9, 0xffffff); },
  gava: P => { bx(P, 2, 7, 12, 8, RODR); P.rect(2, 7, 12, 1, ROD[3]); bx(P, 1, 4, 14, 3, RODR); P.rect(7, 4, 3, 11, GUL[1]); P.rect(7, 4, 1, 11, GUL[0]); P.rect(9, 5, 1, 10, GUL[2]); karta(P, 3, 0, ['.GG...GG..', 'YGGG.GGGg.', 'YG.GGG.Gg.', '.GGGYGGg..'], {}); },
  uppdrag: P => { bx(P, 2, 2, 12, 13, TR); P.rect(3, 4, 10, 10, 0xffffff); P.rect(12, 4, 1, 10, VITT[1]); P.rect(3, 13, 10, 1, VITT[2]); bx(P, 5, 1, 6, 3, R3(GUL)); for(let k = 0; k < 3; k++){ P.rect(8, 6 + k * 3, 4, 1, 0xb8a890); P.px(4, 6 + k * 3, k < 2 ? GRON[1] : VITT[2]); P.px(5, 7 + k * 3, k < 2 ? GRON[2] : VITT[2]); P.px(6, 6 + k * 3, k < 2 ? GRON[1] : VITT[2]); P.px(7, 5 + k * 3, k < 2 ? GRON[1] : -1); } },
  kompisar: P => { for(const [x, H2, Hr, T] of [[11, PAL.hud[3], [0x5c4048, 0x3a2a2c], BLA], [5, PAL.hud[0], [0xc88448, 0x9a5c30], ROD]]){ P.rect(x - 3, 12, 7, 4, T[1]); P.rect(x - 3, 12, 7, 1, T[0]); P.rect(x + 3, 13, 1, 3, T[2]); oval(P, x + 0.5, 8, 3.8, 3.9, (t, nx, ny) => ny < -0.25 ? Hr[nx < 0 ? 0 : 1] : H2[Math.min(2, t)]); P.rect(x - 2, 8, 1, 2, OGA); P.rect(x + 1, 8, 1, 2, OGA); P.px(x - 1, 10, 0xb04c44); P.px(x, 10, 0xb04c44); } hjartaRit(P, 6, 0); },
  butik: P => { bx(P, 2, 7, 12, 8, TR); P.rect(2, 13, 12, 2, TRA[3]); P.rect(3, 8, 6, 5, 0xb0e4f4); P.linje(4, 11, 7, 8, 0xffffff); P.rect(10, 8, 3, 7, TRA[3]); P.rect(10, 8, 3, 1, TRA[4]); P.px(12, 11, GUL[1]); for(let i = 0; i < 16; i++){ const v = (i >> 1) & 1, h = (i & 3) === 0 || (i & 3) === 3 ? 0 : 0; P.rect(i, 2, 1, 5 + h, v ? 0xffffff : ROD[1]); P.px(i, 2, v ? 0xffffff : ROD[0]); P.px(i, 6, v ? VITT[2] : ROD[2]); } P.rect(1, 1, 14, 1, TRA[1]); },
  bygg: P => karta(P, 0, 0, ['................', '....ZSSSSSS.....', '...ZSSSSSSSSs...', '...ZSSSSSSSSSs..', '...SSSSssSSSSs..', '...sssUTt..sSs..', '.....UTt....ss..', '....UTt.........', '....UTt.........', '...UTt..........', '..UTt...........', '..UTt...........', '.RRr............', '.RRr............', '..r.............']),
  klocka: P => { skiva(P, 8, 8.5, 7, [TRA[0], TRA[1], TRA[2], TRA[3]]); skiva(P, 8, 8.5, 5.4, [0xffffff, 0xffffff, 0xfff8ec, VITT[1]]); P.rect(7, 5, 2, 4, MORK); P.rect(8, 8, 4, 2, ROD[1]); for(const [x, y] of [[8, 4], [12, 8], [3, 8], [8, 12]]) P.px(x, y, TRA[2]); P.rect(6, 0, 4, 2, GUL[1]); },
  ljud: P => karta(P, 0, 0, ['................', '.......SS.......', '......ZSs...B...', '.....ZSSs....B..', '.SSSZSSSs.B..Bb.', '.ZSSSSSSs..B..B.', '.ZSSSSSSs..Bb.B.', '.ZSSSSSSs..Bb.B.', '.SSSSSSSs..B..B.', '.sssSSSSs.B..Bb.', '.....SSSs....B..', '......sSs...B...', '.......ss.......']),
  musik: P => karta(P, 0, 0, ['................', '.....LLLLLLLLL..', '.....LLLLLLLLl..', '.....LlllllllL..', '.....L.......l..', '.....L.......l..', '.....L.......l..', '.....L.......l..', '..LLLL....LLLl..', '.LLLLL...LLLLl..', '.LLLLl...LLLLl..', '..lll.....lll...'], { L: 0xb884e0 }),
  notis: P => karta(P, 0, 0, ['.......GG.......', '......YGGg......', '.....YYGGGg.....', '....YYGGGGGg....', '....YWGGGGGg....', '....YWGGGGGg....', '....YGGGGGGg....', '...YGGGGGGGgg...', '...YGGGGGGGGg...', '..YGGGGGGGGGgg..', '.YGGGGGGGGGGGgg.', '.ggggggggggggyy.', '......GGgg......', '.......gg.......']),
  sprak: P => { skiva(P, 8, 8, 7, [0xb8e0ff, 0x68a8ec, 0x4078c4, 0x2c5090]); for(const [x, y, w] of [[4, 3, 4], [3, 4, 6], [3, 5, 5], [4, 6, 4], [5, 7, 2], [10, 6, 3], [9, 7, 5], [10, 8, 4], [10, 9, 3], [11, 10, 2], [5, 11, 3], [6, 12, 2]]) P.rect(x, y, w, 1, y < 6 ? 0x98e070 : GRON[1]); P.px(3, 7, 0xffffff); P.px(4, 2, 0xffffff); },
  guide: P => { skiva(P, 8, 8, 7, [0xb8e0ff, 0x68a8ec, 0x4078c4, 0x2c5090]); karta(P, 5, 3, ['.WWWW.', 'WWWWWW', 'WW..WW', '...WWW', '..WWW.', '..WW..', '......', '..WW..', '..WW..']); },
  fler: P => { for(const [x, y, C] of [[1, 1, ROD], [9, 1, GUL], [1, 9, GRON], [9, 9, BLA]]){ platta(P, x, y, 6, 6, [C[0], C[1], C[2]]); P.rect(x + 2, y + 2, 2, 2, 0xfff8ec); } },
  dela: P => karta(P, 0, 0, ['.......CB.......', '......CBBb......', '.....CBBBBb.....', '....CBBBBBBb....', '.......BB.......', '.......BB.......', '.CBB...BB...BBb.', '.CB....BB....Bb.', '.CB....bb....Bb.', '.CB..........Bb.', '.CB..........Bb.', '.CB..........Bb.', '.CBBBBBBBBBBBBb.', '.bbbbbbbbbbbbbb.']),
  betyg: P => { IK.stjarna(P); hjartaRit(P, 11, 11); },
  aterstall: P => karta(P, 0, 0, ['................', '.....CBBBB...B..', '...CBBBBBBBBBB..', '..CBBb...bBBBB..', '..BBb.....BBBB..', '.CBb.....BBBBB..', '.BB.............', '.BB..........BB.', '.............BB.', '..BBBBB.....BBb.', '..BBBB.....BBb..', '..BBBBb...BBBb..', '..BBBBBBBBBBb...', '..B...BBBBb.....']),
  info: P => { skiva(P, 8, 8, 7, [0xffffff, PAPPER[0], PAPPER[2], PAPPER[3]]); P.rect(7, 3, 3, 2, TRA[3]); P.rect(7, 6, 3, 5, TRA[3]); P.rect(6, 6, 1, 1, TRA[3]); P.rect(6, 11, 5, 1, TRA[3]); },
  plus: P => kors(P, 2, 2, 12, R3(GRON)),
  pil: P => { P.rect(1, 5, 8, 6, 0xfff8ec); P.rect(1, 9, 8, 2, VITT[2]); for(let i = 0; i < 7; i++) P.rect(9 + i, 1 + i, 1, 14 - 2 * i, 0xfff8ec); for(let i = 0; i < 7; i++) P.rect(9 + i, 13 - i, 1, 2, VITT[2]); },
  skjut: P => { for(const x0 of [1, 8]) for(let i = 0; i < 7; i++){ P.rect(x0 + i, 1 + i, 1, 14 - 2 * i, GRON[1]); P.rect(x0 + i, 1 + i, 1, 2, GRON[0]); P.rect(x0 + i, 13 - i, 1, 2, GRON[2]); } },
  bok: P => { P.rect(2, 1, 12, 14, ROD[1]); P.rect(2, 1, 12, 1, ROD[0]); P.rect(2, 1, 2, 14, ROD[2]); P.rect(13, 2, 1, 11, ROD[2]); P.rect(4, 12, 10, 2, 0xfff8ec); P.rect(4, 13, 10, 1, VITT[2]); P.rect(3, 14, 11, 1, ROD[3]); tassRit(P, 5, 3, GUL[1], GUL[2]); },
  hund: P => huvudFram(P, 8, 6.6, 'golden', 0, 0.92),
  tass: P => { const R = [0xe8ac68, 0xc48044, 0x98582e, 0x6c3a22]; oval(P, 8, 11, 5, 4, t => R[t]); for(const [x, y] of [[2.6, 7], [5.8, 3.4], [10.2, 3.4], [13.4, 7]]) oval(P, x, y, 1.9, 2.5, t => R[t]); },
  dorr: P => { P.rect(1, 0, 14, 16, 0xffffff); P.rect(14, 1, 1, 15, VITT[2]); for(const x of [2, 8]){ for(let i = 0; i < 6; i++) P.rect(x + i, 1, 1, 15, i % 3 === 0 ? STALLR[2] : i % 3 === 1 ? STALLR[0] : STALLR[1]); P.rect(x + 1, 2, 4, 5, 0xfff8ec); P.rect(x + 2, 3, 2, 3, 0xa8e0f0); P.px(x + 2, 3, 0xffffff); P.rect(x, 8, 6, 1, 0xfff8ec); P.linje(x, 9, x + 5, 15, 0xfff8ec); P.linje(x + 5, 9, x, 15, 0xfff8ec); } P.rect(7, 1, 1, 15, STALLR[3]); P.px(6, 10, GUL[1]); P.px(9, 10, GUL[1]); },
  sol: P => { for(let i = 0; i < 8; i++){ const a = rad(i * 45); for(const r of [6.2, 7.2]) P.px(7.5 + Math.cos(a) * r, 7.5 + Math.sin(a) * r, i & 1 ? GUL[2] : GUL[1]); } skiva(P, 8, 8, 4.6, [0xfffbd0, 0xffe468, GUL[1], GUL[2]]); },
  kvall: P => { for(let y = 3; y < 11; y++) for(let x = 2; x < 14; x++){ const d = ((x + 0.5 - 8) / 5.6) ** 2 + ((y + 0.5 - 11) / 7) ** 2; if(d <= 1) P.px(x, y, d < 0.35 ? 0xfff0a0 : d < 0.7 ? 0xffc868 : 0xf6964a); } P.rect(0, 11, 16, 1, 0xe87c6c); P.rect(0, 12, 16, 2, LILA[2]); P.rect(0, 14, 16, 1, LILA[3]); P.rect(5, 12, 6, 1, 0xffc868); P.rect(6, 13, 4, 1, 0xf6964a); for(const [x, y] of [[8, 1], [2, 4], [13, 4]]) P.px(x, y, GUL[1]); },
  godis: P => karta(P, 1, 3, ['.UUU......UUU.', 'UNUUT....UUUUT', 'UUUUTTTTTUUUUT', '.UUUUUUUUUUUT.', '.UUuUUuUUuUUT.', '.TTTTTTTTTTTt.', 'UUUUTttttUUUTt', 'UUUTt....UUTTt', '.Ttt......ttt.'], { U: 0xf0b870, N: 0xffe8b8, T: 0xc88444, t: 0x945828, u: 0x945828 }),
  halsband: P => { for(let y = 0; y < 12; y++) for(let x = 0; x < 16; x++){ const nx = (x + 0.5 - 8) / 7.4, a = nx * nx + ((y + 0.5 - 6) / 5.4) ** 2, b = ((x + 0.5 - 8) / 5) ** 2 + ((y + 0.5 - 5.6) / 3) ** 2; if(a <= 1 && b > 1) P.px(x, y, y < 3 ? ROD[2] : a > 0.82 && y > 6 ? ROD[2] : nx < -0.3 ? ROD[0] : ROD[1]); } for(const x of [3, 12]) P.px(x, 8, GUL[1]); P.rect(7, 10, 2, 2, STAL[1]); skiva(P, 8, 13, 2.6, GUL); },
  rosett: P => karta(P, 0, 2, ['.DDD........DDd.', 'DpDDD......DDDDd', 'DpDDDD.DD.DDDDDd', 'DDDDDDDpDdDDDDDd', 'DDDddDDDDdDddDDd', 'DDDDDDDDDdDDDDDd', 'DDDDD.DdD.DDDDdd', '.DDd..DddD.Ddd..', '.....Dd..Dd.....', '....DDd..DDd....', '....Dd....Dd....'], { p: 0xffd4e4 }),
  troja: P => karta(P, 1, 2, TROJA_IK),
  skal: P => { karta(P, 3, 2, ['...UTT....', '.UTTUTTT..', 'UTTTTTUTTt'], { U: 0xe0a868, T: 0xb87840, t: 0x845028 }); P.rect(1, 5, 14, 2, ROD[0]); P.rect(2, 6, 12, 1, ROD[2]); P.rect(2, 7, 12, 6, ROD[1]); P.rect(12, 7, 2, 6, ROD[2]); P.rect(1, 13, 14, 2, ROD[2]); P.rect(1, 13, 13, 1, ROD[1]); karta(P, 5, 8, ['a..a', '.aa.', 'aaaa', '.aa.'], { a: 0xfff8ec }); },
  st_mat: P => { karta(P, 3, 2, ['...UTT....', '.UTTUTTT..', 'UTTTTTUTTt'], { U: 0xe0a868, T: 0xb87840, t: 0x845028 }); P.rect(1, 5, 14, 2, BLA[0]); P.rect(2, 6, 12, 1, BLA[2]); P.rect(2, 7, 12, 6, BLA[1]); P.rect(12, 7, 2, 6, BLA[2]); P.rect(1, 13, 14, 2, BLA[2]); P.rect(1, 13, 13, 1, BLA[1]); karta(P, 4, 9, ['aa..aa', 'aaaaaa', 'aa..aa'], { a: 0xfff8ec }); },
  st_rast: P => { skiva(P, 8, 7, 6.4, [0xf4ff90, 0xc8e850, 0x98bc38, 0x6c8c2c]); for(const [x, y] of [[2, 5], [3, 6], [4, 8], [4, 10], [5, 12], [11, 1], [11, 3], [12, 5], [13, 6]]) P.px(x, y, 0xffffff); for(const x of [1, 4, 11, 14]){ P.rect(x, 13, 1, 2, GRAS[1]); P.px(x - 1, 12, GRAS[2]); } P.rect(0, 15, 16, 1, GRAS[3]); },
  st_bad: P => { for(let y = 8; y < 14; y++){ const s = y > 12 ? 1 : 0; P.rect(1 + s, y, 14 - 2 * s, 1, y === 8 ? 0xffffff : y === 10 ? BLA[1] : VITT[0]); P.rect(13 - s, y, 2, 1, y === 10 ? BLA[2] : VITT[2]); } P.rect(3, 14, 2, 1, GUL[2]); P.rect(11, 14, 2, 1, GUL[2]); for(const [x, y, r] of [[4, 6, 2.6], [8, 4.6, 3], [12, 6, 2.6]]) skiva(P, x, y, r, [0xffffff, 0xf0fafc, 0xc8e8f4, 0xa8d4e8]); P.px(14, 2, 0xc8e8f4); P.px(2, 2, 0xffffff); },
  st_sov: P => { oval(P, 8, 11, 7.5, 4.6, (t, nx, ny, px, py) => ((px >> 1) + py) & 1 ? TRA[1] : TRA[2]); oval(P, 8, 9.8, 5.8, 2.9, t => [0xffd4e4, 0xf8a0c0, 0xe07ca4, 0xb85880][t]); P.rect(5, 8, 3, 1, 0xffffff); karta(P, 9, 0, ['.YYY.', 'YYG..', 'YG...', 'YYG.G', '.YYG.'], {}); P.px(4, 2, GUL[0]); P.px(6, 4, GUL[1]); },
  st_fon: P => karta(P, 0, 2, ['...PPRRRR.......', '..PRRRRRRrSS....', '.PRRWWRRRrSZs.C.', '.RRWAAWRRrSZs...', '.RRWAAWRRrSZs..C', '.RRRWWRRRrSSs...', '..rRRRRrrr....C.', '...rRRRr........', '....RRRr........', '....RRRr........', '....RRr.........', '....rrr.........']),
  st_agility: P => { for(const x of [1, 12]){ P.rect(x, 2, 3, 13, 0xffffff); P.rect(x + 2, 3, 1, 12, VITT[2]); P.rect(x, 1, 3, 2, ROD[1]); P.rect(x, 1, 3, 1, ROD[0]); P.rect(x - 1, 14, 5, 1, VITT[2]); } bom(P, 4, 4, 11, 4, RODR); bom(P, 4, 9, 11, 9, BLAR); },
  st_pool: P => { P.rect(0, 9, 16, 6, VATTEN[1]); for(let x = 0; x < 16; x++){ const y = 9 + Math.round(Math.sin(x * 0.9)); P.px(x, y, 0xffffff); P.px(x, y - 1, -1); if(y > 9) P.px(x, 9, -1); P.px(x, 13 + (x >> 1 & 1), VATTEN[0]); } P.rect(0, 15, 16, 1, VATTEN[3]); karta(P, 3, 2, ['..RRWWRR..', '.PRRWWRRr.', 'WWr....rWW', 'WW......Ww', 'RRr....rRr', '.RRWWWWrr.', '..RRWWrr..'], {}); },
  st_vet: P => { platta(P, 1, 3, 14, 12, [0xffffff, 0xfff8ec, VITT[1]]); P.rect(1, 14, 14, 1, VITT[2]); P.rect(14, 4, 1, 10, VITT[2]); P.rect(5, 1, 6, 1, TRA[2]); P.rect(5, 1, 1, 2, TRA[2]); P.rect(10, 1, 1, 2, TRA[2]); kors(P, 4, 5, 8, RODR); },
  garderob: P => { P.rect(7, 0, 3, 1, STAL[2]); P.px(9, 1, STAL[2]); P.px(8, 2, STAL[2]); P.linje(8, 3, 2, 6, TRA[1]); P.linje(8, 3, 14, 6, TRA[2]); karta(P, 1, 5, ['.pDDDDDDDDDDd.', 'pDDDWWWWWDDDDd', 'pDDDDDDDDDDDDd', 'WWWDDDDDDDdWWw', '...pDWDWDWd...', '...pDDDDDDd...', '...pWDWDWDd...', '...pDDDDDDd...', '...WWWWWWWw...'], { p: 0xffd4e4 }); },
  kop_tassbo: P => { P.rect(2, 7, 12, 9, STALLR[1]); for(let x = 4; x < 14; x += 3) P.rect(x, 7, 1, 9, STALLR[2]); P.rect(2, 7, 1, 9, 0xffffff); P.rect(13, 7, 1, 9, VITT[2]); for(let j = 0; j < 7; j++) P.rect(7 - j, 1 + j, 2 * j + 2, 1, j & 1 ? 0xb4504a : 0x94383a); for(let j = 0; j < 7; j++){ P.px(7 - j, 1 + j, 0xffffff); P.px(8 + j, 1 + j, VITT[2]); } P.rect(5, 9, 6, 7, 0xffffff); P.rect(6, 10, 4, 6, INNE); karta(P, 6, 11, ['a..a', '.aa.', 'aaaa', '.aa.'], { a: GUL[1] }); hjartaRit(P, 5, 3, [0xffffff, 0xfff0d8, VITT[2]]); },
  kop_skotare: P => { const H = PAL.hud[1], Ha = [0xd88c50, 0xa86034, 0x7c4028]; oval(P, 14, 8, 1.9, 3.6, t => Ha[Math.min(2, t)]); P.rect(2, 13, 11, 3, 0xfff8ec); P.rect(4, 13, 7, 3, GRON[1]); P.rect(4, 13, 7, 1, GRON[0]); P.rect(10, 14, 1, 2, GRON[2]); oval(P, 7.5, 7.4, 6, 5.9, (t, nx, ny) => ny < -0.36 || (Math.abs(nx) > 0.72 && ny < 0.2) ? Ha[Math.min(2, t)] : H[Math.min(2, t)]); for(const x of [4, 9]){ P.rect(x, 7, 2, 3, OGA); P.px(x, 7, 0xffffff); } P.px(3, 10, 0xf090a0); P.px(11, 10, 0xf090a0); P.rect(6, 11, 3, 1, 0xb04c44); karta(P, 6, 14, ['a.a', 'aaa'], { a: 0xfff8ec }); },
  kop_spa: P => { const R = [0xffffff, 0xc4f0f8, 0x80d0ec, 0x50a8d4]; skiva(P, 6, 9.6, 5.8, R); skiva(P, 12.4, 4, 3.4, R); skiva(P, 13, 12.6, 2.4, R); for(const [x, y] of [[3, 7], [4, 6], [3, 8], [11, 3], [12, 12]]) P.px(x, y, 0xffffff); P.rect(7, 13, 3, 1, 0xf4b4d8); P.px(9, 12, 0xf4b4d8); karta(P, 1, 0, ['..Y..', '..Y..', 'YYWYY', '..Y..', '..Y..'], {}); },
  kop_garderob: P => { P.rect(1, 1, 14, 14, TRA[1]); P.rect(1, 1, 14, 1, TRA[0]); P.rect(14, 2, 1, 13, TRA[3]); P.rect(2, 3, 12, 11, TRA[4]); P.rect(2, 3, 12, 1, STAL[1]); for(const [x, C] of [[3, [0xffc8dc, ROSA, 0xc8608c]], [6, BLA], [9, GUL], [12, ROD]]){ P.px(x, 4, STAL[2]); P.rect(x - 1, 5, 3, 7, C[1]); P.rect(x - 1, 5, 1, 7, C[0]); P.rect(x + 1, 5, 1, 7, C[2]); P.rect(x - 1, 8, 3, 1, 0xfff8ec); } P.rect(2, 14, 12, 1, TRA[2]); },
  kop_valpkorg: P => { huvudFram(P, 8, 5.6, 'golden', 0, 0.86); for(let y = 10; y < 16; y++) for(let x = 1 + (y > 13 ? 1 : 0); x < 15 - (y > 13 ? 1 : 0); x++) P.px(x, y, y === 10 ? TRA[0] : ((x >> 1) + y) & 1 ? TRA[1] : TRA[2]); P.rect(0, 10, 16, 1, 0xf6d09c); karta(P, 5, 11, ['DD.DD', '.DpD.', 'DD.DD'], { p: 0xffffff }); },
  kop_kakburk: P => { P.rect(2, 4, 12, 11, 0xd0ecf2); P.rect(2, 4, 1, 11, 0xffffff); P.rect(13, 4, 1, 11, 0x94bccc); P.rect(3, 15, 10, 1, 0x94bccc); for(const [x, y] of [[3, 7], [7, 6], [10, 8], [4, 11], [8, 10], [10, 12], [6, 13]]){ P.rect(x, y, 3, 3, 0xdc9c54); P.rect(x, y, 2, 1, 0xf8cc8c); P.px(x + 1, y + 1, 0x7c4a2a); P.px(x + 2, y + 2, 0xb07438); } P.rect(1, 1, 14, 3, ROD[1]); P.rect(1, 1, 14, 1, ROD[0]); P.rect(1, 3, 14, 1, ROD[2]); P.rect(6, 0, 4, 1, ROD[2]); P.rect(4, 5, 1, 3, 0xffffff); },
  kop_godis: P => { karta(P, 2, 0, ['.UT..UT.UT..', '.UUTTUTUUT..', '.TUTUUTTUT..'], { U: 0xf0b870, T: 0xc88444 }); for(let j = 0; j < 12; j++) P.rect(2 + (j > 10 ? 1 : 0), 4 + j, 12 - (j > 10 ? 2 : 0), 1, j === 0 ? 0xffd4e4 : j > 9 ? 0xc8608c : ROSA); P.rect(2, 4, 1, 11, 0xffd4e4); P.rect(12, 5, 2, 10, 0xd87ca4); for(let x = 2; x < 14; x += 2) P.px(x, 4, -1); P.ellips(7, 10, 4, 3, 0xfff8ec); karta(P, 4, 9, ['TT..TT', 'TTTTTT', 'TT..TT'], { T: 0xc88444 }); },
  pokal: P => karta(P, 0, 0, ['...YYYYYYYYgg...', '.GGYWYGGGGGggGg.', 'G..YWYGGGGGgg..g', 'G..YWGGGGGGgg..g', 'G..YWGGGGGGgg..g', '.G.YYGGGGGGgg.g.', '..GGYGGGGGgggg..', '....YYGGGGgg....', '.....YGGGgg.....', '......YGgg......', '.......Gg.......', '......YGgg......', '....UUTTTTtt....', '....UTTGGTtt....', '....UTTTTTtt....', '...uuuuuuuuuu...']),
  julklapp: P => { bx(P, 1, 7, 14, 8, R3(GRON)); P.rect(1, 7, 14, 1, GRON[3]); bx(P, 0, 4, 16, 3, R3(GRON)); P.rect(6, 4, 3, 11, ROD[1]); P.rect(6, 4, 1, 11, ROD[0]); P.rect(8, 5, 1, 10, ROD[2]); karta(P, 2, 0, ['.RRR.RRR...', 'RPRRRRPRr..', 'RR.RRR.Rr..', '.RRrRrRr...'], {}); for(const [x, y] of [[3, 10], [12, 9], [4, 13], [11, 12]]){ P.px(x, y, 0xffffff); P.px(x - 1, y, 0xc8f0b8); P.px(x + 1, y, 0xc8f0b8); P.px(x, y - 1, 0xc8f0b8); P.px(x, y + 1, 0xc8f0b8); } },
  tomteluva: P => karta(P, 0, 0, LUVA_IK),
  koppel: P => karta(P, 0, 0, ['.PRRR...........', 'PRrrRR..........', 'Rr...Rr.........', 'Rr...Rr.........', 'RRr.rRr.........', '.rRRRRr.........', '...rrRRr........', '......RRr.......', '.......SS.......', '....BBBsSBBBb...', '..CBB......BBb..', '..CB........Bb..', '..CBB......BBb..', '...bBBBGGBBBb...', '.....bbGgbb.....', '.......gg.......']),
  strandboll: P => { const S = [[0xffffff, 0xe8d8c0], [0xff7c60, 0xc84440], [0xffdc58, 0xdca030], [0x68a4f0, 0x3d6cb8]]; for(let y = 0; y < 16; y++) for(let x = 0; x < 16; x++){ const dx = x + 0.5 - 8, dy = y + 0.5 - 8, d = Math.hypot(dx, dy); if(d > 7.2) continue; const k = Math.floor((Math.atan2(dy + 2, dx + 2) + Math.PI) / (Math.PI / 3)) % 6; P.px(x, y, Math.hypot(dx + 2, dy + 2) < 1.6 ? 0xffffff : S[k & 1 ? 0 : 1 + (k >> 1)][dx * 0.5 + dy * 0.86 > 2.6 ? 1 : 0]); } P.px(3, 4, 0xffffff); P.px(4, 3, 0xffffff); },
  valppaket: P => { const RS = [0xffd0e0, 0xf592b8, 0xc8608c]; bx(P, 1, 7, 14, 8, RS); P.rect(1, 7, 14, 1, 0xb04c78); bx(P, 0, 4, 16, 3, RS); tassRit(P, 5, 8, 0xffffff, VITT[1]); karta(P, 2, 0, ['.WWW..WWW...', 'WwWWWWWwWv..', 'WW.WWWW.Wv..', '.WWvWWvWv...'], {}); },
  paraply: P => { for(let y = 1; y < 9; y++) for(let x = 0; x < 16; x++){ const dx = x + 0.5 - 8, dy = y + 0.5 - 9; if(dx * dx / 62 + dy * dy / 58 > 1) continue; const k = Math.floor((dx / (1 + (9 - y) * -0.07) + 8) / 3.2) & 1; P.px(x, y, k ? (dx > 3 ? 0xe8b838 : dx < -3 ? 0xfff4a8 : 0xf8d850) : dx > 3 ? 0x3458a0 : dx < -3 ? 0x88b8f4 : 0x5088d8); } for(const x of [1, 4, 7, 11, 14]) P.d[8 * 16 + x] = -1; P.rect(8, 0, 1, 2, TRA[2]); P.rect(8, 9, 1, 5, TRA[1]); P.rect(5, 14, 3, 1, TRA[1]); P.px(5, 13, TRA[1]); P.px(8, 14, TRA[3]); },
  julhalsduk: P => karta(P, 0, 0, HDUK_IK),
  pass: P => { const T = [0xfff8c0, 0xf8d458, 0xdca038, 0xa87024]; for(let y = 2; y < 14; y++) for(let x = 0; x < 16; x++){ if((x === 0 || x === 15) && y > 5 && y < 10) continue; if((x === 1 || x === 14) && y > 6 && y < 9) continue; P.px(x, y, y === 2 || x === 0 ? T[0] : y === 13 || x === 15 ? T[2] : T[1]); } P.ram(2, 4, 12, 8, T[2]); P.px(2, 7, -1); for(let y = 4; y < 12; y += 2) P.px(11, y, T[3]); tassRit(P, 3, 4, 0xb06c24, 0x94541c); P.px(12, 6, 0xffffff); P.px(12, 9, 0xffffff); },
  kop_sasongspass: P => IK.pass(P),
  kop_julkorg: P => { karta(P, 5, 0, ['......WW', '...YGGWw', '..YGGGg.', '..YGGgg.', '.YGGGGg.', '.YGGGGgg', 'WWWWWWWw'], {}); for(let j = 0; j < 7; j++){ P.rect(2, 2 + j, 2, 1, (j >> 1) & 1 ? 0xffffff : ROD[1]); } P.rect(0, 1, 3, 1, ROD[1]); P.px(3, 1, 0xffffff); P.px(0, 2, 0xffffff); for(let x = 1; x < 15; x++) P.rect(x, 7 + (x & 1), 1, 2, GRAN[1 + (x % 3 === 0 ? 1 : 0)]); for(let y = 9; y < 16; y++) for(let x = 1 + (y > 14 ? 1 : 0); x < 15 - (y > 14 ? 1 : 0); x++) P.px(x, y, y === 9 ? 0xf6d09c : y === 10 ? TRA[0] : ((x >> 1) + y) & 1 ? TRA[1] : TRA[2]); P.rect(6, 11, 4, 3, ROD[1]); P.rect(6, 11, 4, 1, ROD[0]); P.px(7, 12, GUL[1]); P.px(8, 12, GUL[1]); },
};
// skylten för förbättringarna: en liten träplatta med 1–5 guldstjärnor (5×5 bildpunkter), uppe till höger på stationen
export function forbSkylt(n){ return memo('forb' + n, () => { const w = n * 6 + 5, P = Pix(w, 11); P.rect(0, 0, w, 11, 0x40261f); P.rect(1, 1, w - 2, 9, 0x6a4030); P.rect(1, 1, w - 2, 1, 0x94603c);
  const S5 = ['..o..', 'ogggo', '.ggg.', '.gmg.', 'm...m']; for(let i = 0; i < n; i++) S5.forEach((r, y) => [...r].forEach((c, x) => { if(c !== '.') P.px(3 + i * 6 + x, 3 + y, c === 'o' ? 0xfff0a0 : c === 'g' ? 0xf6d050 : 0xc88a28); }));
  return ut(P, null, true); }); }
export function ikon(namn){ return memo('ik' + namn, () => { const P = Pix(16, 16); (IK[namn] || IK.info)(P); return ut(P); }); }
export const ikonNamn = Object.keys(IK);
// små ikoner (9×9 bildpunkter) där en 16-ikon inte får plats: ritas ×2 som allt annat, aldrig en 16-ikon i skala 1
const MINI = {
  hjarta: ['.........', '.RRR.RRr.', 'RPWRRRRRr', 'RPRRRRRRr', 'RRRRRRRrr', '.RRRRRrr.', '..RRRrr..', '...Rrr...', '....r....'],
  stjarna: ['....G....', '....G....', '...YGG...', 'YYYYGGGGg', '.YWYGGGg.', '..YYGGg..', '..YGGGg..', '.YGg.Ggg.', '.G.....g.'],
  tass: ['...T.T...', '..UT.UT..', 'T.UT.UT.T', 'UT.....UT', '...UTT...', '..UTTTt..', '.UTTTTTt.', '.TTttTTt.', '.........'],
  mynt: ['..GGGGG..', '.GYYYGGg.', 'GYWGGGGGg', 'GYGgGgGGg', 'GYGGgGGGg', 'GGGgggGgg', 'GGGGGGGgg', '.gGGGGgg.', '..ggggg..'],
  klocka: ['..TTTTt..', '.TWWWWWt.', 'TWWWKWWWt', 'TWWWKWWWt', 'TWWWKRRWt', 'TWWWWWWwt', 'TWWWWWWwt', '.tWWWWwt.', '..ttttt..'],
};
export const miniNamn = Object.keys(MINI);
export function mini(namn){ return memo('mini' + namn, () => { const P = Pix(9, 9); karta(P, 0, 0, MINI[namn] || MINI.stjarna); return ut(P); }); }
export function hand(fi){ const f = (fi | 0) & 1; return memo('hand' + f, () => { const P = Pix(16, 16);
  karta(P, f ? -1 : 0, f ? -1 : 0, ['................', '....WWW.........', '....WWWw........', '....WWWw........', '....WWWw........', '....WWWwWWw.....', '....WWWWWWwWWw..', '.WW.WWWWWWWWWwv.', '.WWwWWWWWWWWWwv.', '.wWWWWWWWWWWWwv.', '..WWWWWWWWWWWwv.', '...WWWWWWWWWwv..', '....WWWWWWWWwv..', '....CBBBBBBBb...', '....CBBBBBBBb...']);
  if(f){ P.px(0, 1, GUL[1]); P.px(1, 2, GUL[1]); P.px(9, 1, GUL[1]); P.px(8, 2, GUL[1]); } return ut(P); }); }
export function konfetti(i){ const k = ((i | 0) % 6 + 6) % 6; return memo('konf' + k, () => { const P = Pix(3, 3), c = [ROD[1], GUL[1], GRON[1], BLA[1], LILA[1], ROSA][k];
  if(k % 3 === 0) P.rect(0, 0, 3, 2, c); else if(k % 3 === 1){ P.rect(0, 0, 2, 3, c); } else { P.px(0, 0, c); P.px(1, 1, c); P.px(2, 2, c); P.px(1, 0, c); } P.px(0, 0, mix(c, 0xffffff, 0.5)); return P.canvas(); }); }
export function smaMynt(fi){ const f = (fi | 0) & 3; return memo('sm' + f, () => { const P = Pix(9, 9), w = [3.9, 2.7, 1.2, 2.7][f]; oval(P, 4.5, 4.5, w, 3.9, t => GUL[t]); if(w > 2){ P.rect(4, 3, 1, 3, GUL[3]); P.px(3, 2, 0xffffff); } return ut(P); }); }
// a12: glansen bakom dagens gåva – åtta strålar i gult och gräddvitt som byter läge (fi 0–1), ingen kontur
export function glans(fi){ const f = (fi | 0) & 1; return memo('glans' + f, () => { const P = Pix(24, 24), c = 11.5;
  P.ellips(12, 12, 8, 8, GUL[1]); P.ellips(12, 12, 7, 7, GUL[0]); P.ellips(12, 12, 5, 5, 0xfff8ec);
  for(let i = 0; i < 8; i++){ const v = (i * 45 + f * 22.5) * Math.PI / 180, lang = i & 1 ? 10 : 12; for(let r = 8; r <= lang; r++) P.px(Math.round(c + Math.cos(v) * r), Math.round(c + Math.sin(v) * r), r > lang - 2 ? GUL[1] : GUL[2]); }
  return P.canvas(); }); }
export function hjartaLiten(){ return memo('hjl', () => { const P = Pix(9, 9); karta(P, 1, 1, ['.RR.RR.', 'RPWRRRr', 'RPRRRRr', 'RRRRRrr', '.RRRrr.', '..Rrr..', '...r...']); return ut(P); }); }
export function puff(fi){ const f = (fi | 0) & 3; return memo('puff' + f, () => { const P = Pix(24, 16), R = [0xfff8ec, VITT[1], VITT[2]];
  const s = [2, 4, 6, 8][f], r = [3, 4, 3, 2][f];
  for(const [dx, dy] of [[-1, 0.3], [1, 0.2], [0, -0.6], [-0.5, -0.4], [0.6, -0.35]]) rnd(P, Math.round(12 + dx * s), Math.round(9 + dy * s * 0.7), Math.max(1, r - (dy < -0.3 ? 1 : 0)), Math.max(1, r - 1), R);
  if(f > 1){ P.px(3, 4, VITT[1]); P.px(20, 3, VITT[1]); P.px(12, 1, 0xfff8ec); }
  return ut(P); }); }
// appikonen (64×64): en goldenvalp på nära håll som tittar fram över stalldörren, solstrålar bakom taket och ett hjärta
export function appikon(){ return memo('appikon', () => { const P = Pix(64, 64), H = Pix(64, 64), D = Pix(64, 64), R = STALLR;
  // himlen med solstrålar
  for(let y = 0; y < 64; y++) for(let x = 0; x < 64; x++){ const a = Math.atan2(y - 40, x - 32); P.px(x, y, Math.floor((a + Math.PI) / (Math.PI / 9)) & 1 ? 0x8cdcf4 : 0x6cc8ec); }
  // gaveln: röda brädor, vit taklist och tegel
  for(let y = 0; y < 64; y++) for(let x = 0; x < 64; x++){ const k = y * 1.05 + 4 - Math.abs(x + 0.5 - 32); if(k < 0) continue; const m = (x + 2) % 6; P.px(x, y, k < 1.5 ? 0x7c2c34 : k < 4.4 ? 0xb44440 : k < 5.4 ? 0x8c3438 : k < 7.6 ? 0xffffff : k < 8.6 ? VITT[2] : m === 5 ? R[2] : m === 0 ? R[0] : R[1]); }
  huvudFram(H, 32, 33.5, 'golden', 0, 3.05, { tunga: 1 }); karta(H, 7, 12, ['.DDDD.......DDDDd.', 'DpppDDD...DDDDDDDd', 'DppDDDDDDDDDDDDDDd', 'DpDDDDDpDDdDDDDDDd', 'DDDDdddDDDddddDDDd', 'DDDDDDdDDDdDDDDDDd', 'DpDDDDdDDDdDDDDDdd', 'DDDDDDddddDDDDDDdd', '.DDDDd.....DDDDdd.', '..ddd.......dddd..'], { p: 0xffd4e4 }); H.kontur();
  // halvdörren och tassarna
  for(let y = 54; y < 64; y++) for(let x = 0; x < 64; x++) D.px(x, y, y < 56 ? 0xffffff : y === 56 ? VITT[2] : x % 6 === 5 ? R[2] : x % 6 === 0 ? R[0] : R[1]);
  const G2 = hundPals('golden', 0, false).R; for(const x of [18, 46]){ oval(D, x, 54, 6, 4.6, t => G2[Math.max(0, t - 1)]); for(const d of [-2, 2]) D.rect(x + d - (d > 0 ? 1 : 0), 55, 1, 3, G2[2]); }
  D.kontur(); const L2 = Pix(64, 64); karta(L2, 48, 3, ['..RRR...RRR..', '.RPPRR.RRRRr.', 'RPWPRRRRRRRRr', 'RPPRRRRRRRRRr', 'RPRRRRRRRRRRr', 'RRRRRRRRRRRrr', '.RRRRRRRRRRr.', '..RRRRRRRRr..', '...RRRRRRr...', '....RRRRr....', '.....RRr.....', '......r......']); L2.kontur();
  return lager(64, 64, P, H, D, L2); }); }