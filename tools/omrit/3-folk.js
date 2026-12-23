// Omritningen 3: människorna. Större huvuden, tydliga ansikten, jackor med krage och fickor, och skor med sula.
// @fore FOLK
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
export const spelareHand = (anim, fi) => { const k = (fi | 0) & 3, w = anim === 'walk'; return [7.5 + (w ? [-2, 0, 2, 0][k] : 0), 21.5 + (w && !(k & 1) ? 1 : 0)]; };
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
