// Omritningen 1: rummen. Varje rum är en liten kuliss med en egen bakvägg, golv i rätt material och en låg framvägg.
// @fore SW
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

// @fore STN
function skalRit(P, x, y, R, fylld = true){ if(fylld){ P.rect(x + 1, y - 1, 5, 2, 0xa86a3a); P.px(x + 2, y - 2, 0xc98e52); P.px(x + 3, y - 2, 0xc98e52); P.px(x + 2, y - 1, 0xe0ac70); P.px(x + 4, y - 1, 0x7c4a2a); } else P.rect(x + 1, y, 5, 1, R[2]);
  P.rect(x, y + 1, 7, 1, R[0]); P.rect(x, y + 2, 7, 2, R[1]); P.rect(x + 6, y + 1, 1, 3, R[2]); P.rect(x + 1, y + 4, 5, 1, R[2]); P.px(x + 2, y + 2, 0xfff8ec); P.px(x + 4, y + 2, 0xfff8ec); P.px(x + 3, y + 3, 0xfff8ec); }
function bollRit(P, x, y, R){ P.rect(x + 1, y, 2, 4, R[1]); P.rect(x, y + 1, 4, 2, R[1]); P.px(x + 1, y, R[0]); P.px(x, y + 1, R[0]); P.px(x + 1, y + 1, 0xffffff); P.px(x + 3, y + 2, R[2]); P.px(x + 2, y + 3, R[2]); }
function badring(P, x, y){ karta(P, x, y, ['..PRWWRR..', '.PRRWWwRR.', 'WWR....rWW', 'WWr....rww', '.RRWWwwrr.', '..rrwwrq..'], {}); }
// poolens form: ett hundben (en stång med två knölar i var ände)
function iPool(x, y, x0, x1){ if(x >= x0 + 7 && x <= x1 - 7 && y >= 19 && y <= 41) return true; for(const cx of [x0 + 8, x1 - 8]) for(const cy of [22, 38]) if((x - cx) ** 2 + (y - cy) ** 2 <= 58) return true; return false; }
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
const UTE = { rast: 1, agility: 1 };
export function station(id, n, fi){ id = stId(id); n = kl(n | 0, 1, maxPl(id)); const f = id === 'bad' || id === 'fon' || id === 'pool' ? (fi | 0) & 3 : 0; return memo('st' + id + n + f, () => { const M = Pix(SW, SH), P = Pix(SW, SH), R = Pix(SW, SH); STN[id](M, P, n, f); P.kontur(); if(!UTE[id]){ rumFram(R, id); R.kontur(); }
  const c = lager(SW, SH, M, P), g = c.getContext('2d'); if(id === 'rast'){ g.drawImage(buske(1), 5, 14); g.drawImage(trad(0), 63, -3); } g.drawImage(R.canvas(), 0, 0); return c; }); }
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
