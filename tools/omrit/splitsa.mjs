// Lägger in de omritade funktionerna i spel/js/grafik.js: varje deklaration på översta nivån i en omrit-fil ersätter den
// med samma namn (eller läggs in före sektionen «// @fore <namn>»).   node tools/omrit/splitsa.mjs [1-rum.js …]
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const HAR = path.dirname(fileURLToPath(import.meta.url)), MAL = path.resolve(HAR, '../../spel/js/grafik.js');
const START = /^(?:export )?(?:function|const|let) (\w+)/;
const dela = (src) => { const ut = [{ namn: null, rader: [] }]; for(const r of src.split('\n')){ const m = r.match(START); if(m) ut.push({ namn: m[1], rader: [] }); else if(/^\/\//.test(r) && ut.at(-1).namn) ut.push({ namn: null, rader: [] }); ut.at(-1).rader.push(r); } return ut; };
const CR = /\r\n/.test(fs.readFileSync(MAL, 'utf8')) || process.env.CRLF;
const mal = dela(fs.readFileSync(MAL, 'utf8').replace(/\r\n/g, '\n')); const filer = process.argv.slice(2).length ? process.argv.slice(2) : fs.readdirSync(HAR).filter((f) => /^\d.*\.js$/.test(f)).sort();
let by = 0, ny = 0;
for(const f of filer){ let fore = null, kom = [];
  for(const d of dela(fs.readFileSync(path.join(HAR, f), 'utf8').replace(/\r\n/g, '\n'))){ const m = d.rader.join('\n').match(/^\/\/ @fore (\w+)/m); if(m) fore = m[1]; if(!d.namn){ kom = d.rader.filter((r) => /^\/\//.test(r) && !/@fore|Omritningen/.test(r)); continue; }
    const k = kom; kom = [];
    while(d.rader.length && !d.rader.at(-1).trim()) d.rader.pop();
    const i = mal.findIndex((x) => x.namn === d.namn); if(i >= 0){ mal[i].rader = d.rader; if(k.length){ const v = mal[i - 1]; if(v && !v.namn && /^\/\/ [^-=]/.test(v.rader.at(-1) || '') && !v.rader.some((r) => /^\/\/ (=|-)/.test(r))) v.rader = k; } by++; }
    else { const j = mal.findIndex((x) => x.namn === fore); if(j < 0) throw new Error(`${f}: ${d.namn} saknar «// @fore» som finns (${fore})`); d.rader = [...k, ...d.rader]; mal.splice(j, 0, d); ny++; } } }
fs.writeFileSync(MAL, mal.map((d) => d.rader.join('\n')).join('\n').replace(/\n/g, CR ? '\r\n' : '\n')); console.log(`${by} bytta, ${ny} nya`);
