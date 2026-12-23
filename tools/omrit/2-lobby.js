// Omritningen 2: lobbyn, golven, mattorna, dörren, lamporna, julgranen, växterna och byggplatsen
// en golvpunkt: breda plankor med ljus överkant, fog, skarvar i förband, ådring och en kvist ibland
function golvPx(x, y, GV = GOLV){ const r = y >> 3, m = y & 7, X = x + (r & 1) * 16, xs = X & 31, pl = X >> 5, t = hash(pl, r, 3), B = hash(pl, r, 9) < 0.35 ? mix(GV[1], GV[0], 0.45) : hash(pl, r, 9) > 0.8 ? mix(GV[1], GV[2], 0.4) : GV[1];
  if(m === 7) return GV[3]; if(xs === 31) return GV[2]; if(xs === 0) return mix(B, GV[0], 0.6); if(m === 0) return GV[0];
  const kx = 7 + ((hash(r, pl, 5) * 16) | 0); if(t < 0.3 && m >= 3 && m <= 4 && xs >= kx && xs <= kx + 2) return m === 3 && xs === kx + 1 ? GV[3] : GV[2];
  if(m === 6) return mix(B, GV[2], 0.5); const s = hash(r, pl, 11); if((m === 2 || m === 5) && xs > 3 + s * 12 && xs < 11 + s * 16) return mix(B, m === 2 ? GV[2] : GV[0], 0.38); return B; }
// lobbyns vägg: taklist, gräddvita brädor (eller tapeten), en list och bröstpanel med infällda speglar
const vaggPx = (x, y, tapet) => { const V = KRAM, m = x % 8;
  if(y === 0) return TRA[1]; if(y === 1) return TRA[0]; if(y === 2) return TRA[3];
  if(y < 24){ const c = TAPET[tapet] ? TAPET[tapet](x, y) : m === 7 ? V[2] : m === 0 ? 0xfffaec : y === 13 && hash(x >> 3, 1, 8) < 0.4 && m > 1 && m < 5 ? V[1] : V[0]; return y === 3 ? mix(c, 0x3a2036, 0.16) : c; }
  if(y === 24) return TRA[0]; if(y === 25) return TRA[1]; if(y === 26) return TRA[3]; if(y === 36) return TRA[1]; if(y === 37) return TRA[4];
  const p = x % 14; if(p === 0) return TRA[1]; if(p === 13) return TRA[3]; if(y === 28 || y === 34) return p > 1 && p < 12 ? (y === 28 ? TRA[3] : TRA[1]) : TRA[2]; if((p === 2 || p === 11) && y > 28 && y < 34) return p === 2 ? TRA[3] : TRA[1]; return p > 2 && p < 11 && y > 28 && y < 34 ? mix(TRA[2], TRA[1], 0.3) : TRA[2]; };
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
// fönstret med gardiner och en blomlåda (26×22)
function lobbyFonster(M, P, x, y){ P.rect(x, y, 26, 17, VITT[0]); P.rect(x + 25, y + 1, 1, 16, VITT[2]); P.rect(x + 2, y + 2, 22, 13, 0xb0e4f4); P.rect(x + 2, y + 10, 22, 5, 0x9cd49c); for(let i = 0; i < 22; i++){ const h = Math.round(1.5 + Math.sin(i / 3) * 1.4); P.rect(x + 2 + i, y + 10 - h, 1, h + 1, 0xa8dca0); }
  P.rect(x + 13, y + 3, 5, 2, 0xffffff); P.rect(x + 12, y + 4, 8, 1, 0xffffff); P.rect(x + 12, y + 2, 2, 13, VITT[0]); P.rect(x + 2, y + 8, 22, 1, VITT[0]);
  for(const s of [0, 1]) for(let j = 0; j < 13; j++){ const w = j < 7 ? 6 - (j >> 2) : j < 9 ? 3 : 4; for(let i = 0; i < w; i++) P.px(s ? x + 23 - i : x + 2 + i, y + 2 + j, j === 7 ? GUL[1] : i % 3 === (s ? 0 : 2) ? ROD[2] : i % 3 === 1 ? ROD[1] : ROD[0]); }
  P.rect(x - 2, y - 1, 30, 2, TRA[1]); P.rect(x - 2, y - 1, 30, 1, TRA[0]); P.px(x - 3, y - 1, GUL[1]); P.px(x + 28, y - 1, GUL[2]);
  P.rect(x - 1, y + 17, 28, 3, TRA[1]); P.rect(x - 1, y + 17, 28, 1, TRA[0]); P.rect(x - 1, y + 19, 28, 1, TRA[3]); for(let i = 0; i < 26; i += 2){ P.px(x + i, y + 16, GRAS[2]); P.px(x + i + 1, y + 16, GRAS[3]); if(i % 4 === 0){ const c = [ROSA, 0xfff8ec, GUL[1]][(i >> 2) % 3]; P.rect(x + i, y + 14, 2, 2, c); P.px(x + i, y + 14, mix(c, 0xffffff, 0.5)); } } void M; }
function krukvaxt(P, x, y){ for(const [dx, dy, l] of [[-3, -8, 3], [3, -9, 3], [0, -12, 4], [-2, -11, 3], [3, -5, 3], [-4, -5, 2]]){ P.linje(x, y - 3, x + dx, y + dy, GRAS[3]); P.ellips(x + dx, y + dy, l - 1, 1, GRAS[2]); P.rect(x + dx - l + 2, y + dy - 1, l, 1, GRAS[0]); } P.rect(x - 3, y - 4, 7, 2, 0xe89868); P.rect(x - 3, y - 4, 7, 1, 0xf8b890); P.rect(x - 2, y - 2, 5, 4, 0xd07c50); P.rect(x + 2, y - 2, 1, 4, 0xa85c3c); }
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
function ringklocka(P, x, y){ karta(P, x, y, ['...G...', '..YGg..', '.YYGGg.', '.YGGGg.', 'uUTTTtu'], {}); }
function kexburk(P, x, y){ P.rect(x, y + 2, 10, 9, 0xd4eef2); P.rect(x, y + 3, 1, 7, 0xffffff); P.rect(x + 9, y + 2, 1, 9, 0x9cc4d0); P.rect(x + 1, y + 10, 8, 1, 0x9cc4d0);
  for(const [dx, dy] of [[1, 6], [4, 5], [6, 7], [2, 8], [5, 9], [7, 5]]){ P.rect(x + dx, y + dy, 2, 2, 0xdc9c54); P.px(x + dx, y + dy, 0xf8cc8c); P.px(x + dx + 1, y + dy + 1, 0xb07438); }
  P.rect(x, y, 10, 2, ROD[1]); P.rect(x, y, 10, 1, ROD[0]); P.rect(x + 9, y, 1, 2, ROD[2]); P.rect(x + 4, y - 1, 2, 1, ROD[2]); P.rect(x + 2, y + 3, 1, 2, 0xffffff); }
// ett halvt stalldörrblad: röda brädor i vit ram, ett välvt fönster upptill och kryss nertill
function stalldorr(P, x, y, w, h){ const R = STALLR, m = y + (h >> 1) - 1; for(let j = 0; j < h; j++) for(let i = 0; i < w; i++) P.px(x + i, y + j, i % 3 === 0 ? R[2] : i % 3 === 1 ? R[0] : R[1]);
  P.ram(x, y, w, h, VITT[0]); P.rect(x + w - 1, y + 1, 1, h - 1, VITT[2]); P.rect(x + 1, y + h - 1, w - 1, 1, VITT[2]); P.rect(x + 1, m, w - 2, 2, VITT[0]); P.rect(x + 1, m + 1, w - 2, 1, VITT[2]);
  P.rect(x + 2, y + 3, w - 4, m - y - 5, 0x9cdcf0); P.rect(x + 2, y + 3, w - 4, 3, 0xc8f0fa); P.linje(x + 3, y + 8, x + w - 4, y + 4, 0xffffff); P.ram(x + 2, y + 2, w - 4, m - y - 4, VITT[0]); P.rect(x + (w >> 1), y + 3, 1, m - y - 6, VITT[0]);
  P.linje(x + 1, m + 3, x + w - 2, y + h - 2, VITT[0]); P.linje(x + w - 2, m + 3, x + 1, y + h - 2, VITT[0]); }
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
function jordYta(M, w, h, v){ const cx = (w - 1) / 2, cy = (h - 1) / 2 + 2; for(let y = 0; y < h; y++) for(let x = 0; x < w; x++){ const d = ((x - cx) / (w / 2 - 1)) ** 2 + ((y - cy) / (h / 2 - 3)) ** 2 + (hash(x >> 2, y >> 1, v) - 0.5) * 0.12; if(d > 1) continue; M.px(x, y, d > 0.9 ? JORD[3] : d > 0.8 ? JORD[2] : JORD[1]); }
  for(let i = 0; i < w * h / 90; i++){ const x = (hash(i, 1, v) * w) | 0, y = (hash(i, 2, v) * h) | 0, t = hash(i, 3, v); if(M.get(x, y) !== JORD[1] || M.get(x + 2, y) !== JORD[1]) continue; M.px(x, y, t < 0.5 ? JORD[0] : JORD[2]); M.px(x + 1, y, t < 0.5 ? JORD[0] : JORD[2]); if(t > 0.8) M.px(x + 1, y + 1, JORD[2]); } }
