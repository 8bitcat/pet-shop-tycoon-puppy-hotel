// Ritar uttryck ur grafik.js till en PNG utan webbläsare (en liten canvas i Node):
//   node tools/omrit/titta.mjs ut.png skala bredd "G.station('mat',3,0)" …   (| = ny rad, matriser går bra). GRAFIK=<fil> för en annan version.
import fs from 'node:fs'; import vm from 'node:vm'; import zlib from 'node:zlib'; import path from 'node:path'; import { pathToFileURL, fileURLToPath } from 'node:url';
const ROT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../spel');
export class Duk { constructor(w = 1, h = 1){ this._w = w; this._h = h; this.d = new Uint8ClampedArray(w * h * 4); }
  set width(v){ this._w = v; this.d = new Uint8ClampedArray(v * this._h * 4); } get width(){ return this._w; } set height(v){ this._h = v; this.d = new Uint8ClampedArray(this._w * v * 4); } get height(){ return this._h; }
  getContext(){ const c = this; return { canvas: c, createImageData: (w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }),
    getImageData: (x, y, w, h) => { const o = new Uint8ClampedArray(w * h * 4); for(let j = 0; j < h; j++) for(let i = 0; i < w; i++) for(let k = 0; k < 4; k++) o[(j * w + i) * 4 + k] = c.d[((y + j) * c._w + x + i) * 4 + k]; return { width: w, height: h, data: o }; },
    putImageData: (im, x, y) => { for(let j = 0; j < im.height; j++) for(let i = 0; i < im.width; i++){ const X = x + i, Y = y + j; if(X < 0 || Y < 0 || X >= c._w || Y >= c._h) continue; for(let k = 0; k < 4; k++) c.d[(Y * c._w + X) * 4 + k] = im.data[(j * im.width + i) * 4 + k]; } },
    drawImage: (u, x, y, w = u._w, h = u._h) => { for(let j = 0; j < h; j++) for(let i = 0; i < w; i++){ const X = Math.round(x) + i, Y = Math.round(y) + j; if(X < 0 || Y < 0 || X >= c._w || Y >= c._h) continue;
      const s = (Math.floor(j * u._h / h) * u._w + Math.floor(i * u._w / w)) * 4, a = u.d[s + 3] / 255; if(!a) continue; const t = (Y * c._w + X) * 4, b = c.d[t + 3] / 255, o = a + b * (1 - a); for(let k = 0; k < 3; k++) c.d[t + k] = (u.d[s + k] * a + c.d[t + k] * b * (1 - a)) / o; c.d[t + 3] = o * 255; } } }; } }
const CRC = Array.from({ length: 256 }, (_, n) => { for(let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
export function png(c){ const bit = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]); let r = 0xffffffff; for(const x of b) r = CRC[(r ^ x) & 255] ^ (r >>> 8); const u = Buffer.alloc(b.length + 8); u.writeUInt32BE(d.length, 0); b.copy(u, 4); u.writeUInt32BE((r ^ 0xffffffff) >>> 0, b.length + 4); return u; };
  const h = Buffer.alloc(13); h.writeUInt32BE(c._w, 0); h.writeUInt32BE(c._h, 4); h[8] = 8; h[9] = 6; const r = Buffer.alloc((c._w * 4 + 1) * c._h); for(let y = 0; y < c._h; y++) Buffer.from(c.d.buffer, y * c._w * 4, c._w * 4).copy(r, y * (c._w * 4 + 1) + 1);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), bit('IHDR', h), bit('IDAT', zlib.deflateSync(r)), bit('IEND', Buffer.alloc(0))]); }
globalThis.document = { createElement: () => new Duk() }; globalThis.window = globalThis;
vm.runInThisContext(fs.readFileSync(path.join(ROT, 'js/kit.js'), 'utf8'));
const src = fs.readFileSync(process.env.GRAFIK || path.join(ROT, 'js/grafik.js'), 'utf8'); export const G = await import('data:text/javascript;base64,' + Buffer.from(src).toString('base64')); globalThis.G = G;
globalThis.ihop = (...L) => { const c = new Duk(L[0]._w, L[0]._h), g = c.getContext(); for(const l of L) g.drawImage(l, 0, 0); return c; };
if(process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href){ const [ut, sk, bredd, ...ex] = process.argv.slice(2), k = +sk, W = +bredd, B = []; let x = 4, y = 4, rh = 0;
  const lagg = (u) => { const w = u._w * k, h = u._h * k; if(x + w > W){ x = 4; y += rh + 6; rh = 0; } B.push([u, x, y, w, h]); x += w + 6; rh = Math.max(rh, h); };
  for(const e of ex){ if(e === '|'){ x = 4; y += rh + 8; rh = 0; continue; } try { for(const u of [vm.runInThisContext(e)].flat(3)) lagg(u); } catch(f){ console.error(e.slice(0, 80), f.stack.split('\n').slice(0, 4).join('\n')); } }
  const c = new Duk(W, y + rh + 4); for(let i = 0; i < c.d.length; i += 4){ c.d[i] = 0xa8; c.d[i + 1] = 0x71; c.d[i + 2] = 0x4e; c.d[i + 3] = 255; } const g = c.getContext(); for(const b of B) g.drawImage(...b); fs.writeFileSync(ut, png(c)); console.log(ut, W, c._h); }
