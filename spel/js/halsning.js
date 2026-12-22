// Pet Shop Tycoon: Puppy Hotel – s12: godiskoden till en kompis, utan server. En kod på 16 tecken (Crockford base32,
// «XXXX-XXXX-XXXX-XXXX») bär 80 bitar: dagen den skapades, vem som skickade (kompiskoden från servern om den finns,
// annars ett tal ur installationens id), dagisets nivå, avsändarens bästa stamgäst (namn, ras, päls, vänskap, kläder),
// vilken hälsning som valdes och en kontrollsumma på 11 bitar. Resten av bitarna blandas med kontrollsumman, så att två
// koder från samma kompis inte ser likadana ut. Koden delas med telefonens delningsruta och skrivs in hos kompisen.
// Inga beroenden. Ritar ingenting.
//
//   koda(o)       o = { dag, kod, avs, niva, namn, ras, v, vanskap, rosett, halsband, troja, luva, halsduk, halsning }
//                 (alla heltal; kod = 1 om avs är en kompiskod, annars 0) → «ABCD-EFGH-JKMN-PQRS»
//   avkoda(text)  → samma objekt, eller null om koden är fel skriven
//   dagnr(datum)  'YYYY-MM-DD' → dagar sedan 2026-01-01, modulo 4096 (12 bitar)
const ABC = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const FALT = [['dag', 12], ['kod', 1], ['avs', 20], ['niva', 4], ['namn', 7], ['ras', 5], ['v', 1], ['vanskap', 3], ['rosett', 4], ['halsband', 4], ['troja', 4], ['luva', 1], ['halsduk', 1], ['halsning', 2]];
const NYTTO = FALT.reduce((a, [, b]) => a + b, 0), KS = 80 - NYTTO;   // 69 bitar innehåll, 11 bitar kontrollsumma

export const dagnr = (s) => { const [y, m, d] = String(s).split('-').map(Number); return ((Math.round((Date.UTC(y, m - 1, d) - Date.UTC(2026, 0, 1)) / 864e5) % 4096) + 4096) % 4096; };

// FNV-1a över innehållets bitar, ihopvikt till 11 bitar
function summa(n){ let h = 0x811c9dc5; for(let i = 0; i < NYTTO; i += 8){ h ^= Number((n >> BigInt(i)) & 0xffn); h = Math.imul(h, 0x01000193) >>> 0; } return (h ^ (h >>> 11) ^ (h >>> 22)) & ((1 << KS) - 1); }
// blandningen: en enkel talföljd ur kontrollsumman (samma åt båda hållen)
function strom(s){ let x = (s * 2654435761 + 0x9e3779b9) >>> 0, n = 0n; for(let i = 0; i < NYTTO; i += 16){ x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; n |= BigInt(x & 0xffff) << BigInt(i); } return n & ((1n << BigInt(NYTTO)) - 1n); }

export function koda(o){
  let n = 0n, p = 0n;
  for(const [k, b] of FALT){ const v = BigInt(Math.max(0, Math.min((1 << b) - 1, (o[k] | 0)))); n |= v << p; p += BigInt(b); }
  const s = summa(n), t = ((n ^ strom(s)) << BigInt(KS)) | BigInt(s);
  let ut = ''; for(let i = 15; i >= 0; i--) ut += ABC[Number((t >> BigInt(i * 5)) & 31n)];
  return ut.match(/.{4}/g).join('-');
}
export function avkoda(text){
  const r = String(text ?? '').toUpperCase().replace(/O/g, '0').replace(/[IL]/g, '1').replace(/[^0-9A-Z]/g, '');
  if(r.length !== 16) return null;
  let t = 0n; for(const c of r){ const i = ABC.indexOf(c); if(i < 0) return null; t = (t << 5n) | BigInt(i); }
  const s = Number(t & BigInt((1 << KS) - 1)), n = (t >> BigInt(KS)) ^ strom(s);
  if(summa(n) !== s) return null;
  const o = {}; let p = 0n; for(const [k, b] of FALT){ o[k] = Number((n >> p) & BigInt((1 << b) - 1)); p += BigInt(b); }
  return o;
}
