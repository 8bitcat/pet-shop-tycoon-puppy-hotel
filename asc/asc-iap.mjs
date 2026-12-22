// Pet Shop Tycoon: Puppy Hotel köp i App Store Connect via App Store Connect API (nyckeln "Codemagic", App Manager) – kopierad från
// Hospital Tycoon 2026-12-21. Köpen = spelets butik (spel/js/plattform.js PRODUKTER), betalplanen i KONCEPT.md
// och grundreglerna G1–G7: ett köp ≤ $0.99 (Godispåsen) och ett ≥ $19.99 (Tassbo allt-i-ett), inga slumplådor. Nyckelfilen läses bara här för att signera anropen –
// den skrivs aldrig ut. Verktyget skickar aldrig in något (köpen följer med 1.0 i samma reviewSubmission: node asc/asc-app.mjs skicka).
//   node asc/asc-iap.mjs lista            vad som finns: produkter, språk, pris, länder, bild
//   node asc/asc-iap.mjs allt             skapa det som saknas: produkter, språk, pris, länder, bild, Review Notes
//   node asc/asc-iap.mjs allt julkorg …   bara de köp som nämns (nyckeln efter PFX). Används för nya köp medan andra granskas:
//                                         köp som inte nämns rörs inte alls (inga anrop som skriver)
//   node asc/asc-iap.mjs bild <fil> [del av produkt-id]   byt/lägg granskningsbild (JPEG 1206×2622, APPLE-FEL)
//   node asc/asc-iap.mjs not "<text>"     Review Notes på alla köp (ersätter)
//   node asc/asc-iap.mjs notnya julkorg …   Review Notes ur PRODUKTER[].not, bara på de köp som nämns
//   node asc/asc-iap.mjs versioner        köpens versioner och läge
import fs from 'fs';
import crypto from 'crypto';
import path from 'path';
import { fileURLToPath } from 'url';

const HAR = path.dirname(fileURLToPath(import.meta.url)), STORE = path.join(HAR, '..', 'app', 'store');
const ISS = '08e19ca3-bbeb-4a09-8096-06f1e3eb6e4b', KID = '94H7H2CY53', APP = '6850639732';   // Pet Shop Tycoon: Puppy Hotel
const KEYFILE = 'C:/Users/palss/Downloads/AuthKey_94H7H2CY53.p8';
const BILD = path.join(STORE, 'iap', 'granskning.jpg');   // butiken i spelet, iPhone 1206×2622 (tools/storebilder.cjs iap)
const REVIEW = 'Finish the short tutorial (or skip it), then tap "Shop" in the bottom bar. All seven purchases are listed there: Tassbo All-in-One, The Dog Carer, Spa Wing, The Wardrobe, Puppy Basket, Biscuit Jar and Bag of Treats. Purchase buttons are hidden during the very first session; open the game a second time to see them. Each purchase is delivered at once (coins at the top, the Dog Carer appears in the lobby and sends hungry and playful dogs on her own, the grooming table and pool are built at once, all clothes appear under Wardrobe). The non-consumables come back with "Restore purchases" (in the Shop and in the Menu). Nothing has to be bought: every dog pays in the evening and every station can be built with coins.';
const key = fs.readFileSync(KEYFILE, 'utf8');
const b64 = (o) => Buffer.from(typeof o === 'string' ? o : JSON.stringify(o)).toString('base64url');
function jwt() {
  const now = Math.floor(Date.now() / 1000);
  const h = b64({ alg: 'ES256', kid: KID, typ: 'JWT' }), p = b64({ iss: ISS, iat: now - 60, exp: now + 1140, aud: 'appstoreconnect-v1' });
  return `${h}.${p}.${crypto.sign('sha256', Buffer.from(`${h}.${p}`), { key, dsaEncoding: 'ieee-p1363' }).toString('base64url')}`;
}
const API = 'https://api.appstoreconnect.apple.com';
// 429 (för många anrop): vänta och försök igen
async function call(method, p, body) {
  for (let n = 0; ; n++) {
    const r = await fetch(p.startsWith('http') ? p : API + p, { method, headers: { Authorization: `Bearer ${jwt()}`, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
    const txt = await r.text();
    if (r.status === 429 && n < 8) { const w = 60 + 30 * n; console.log(`(429, väntar ${w} s)`); await new Promise((res) => setTimeout(res, w * 1000)); continue; }
    let j = null; try { j = JSON.parse(txt); } catch { /* tomt svar */ }
    if (!r.ok) { const e = new Error(`${method} ${p} → ${r.status}: ${txt.slice(0, 700)}`); e.status = r.status; throw e; }
    return j;
  }
}
async function alla(p) { const out = []; let next = p; while (next) { const j = await call('GET', next); out.push(...(j.data || [])); next = j.links?.next || null; } return out; }
const tyst404 = (pr) => pr.catch((e) => { if (e.status === 404) return null; throw e; });

// ---------- köpen (1.0, betalplanen i PLAN.md). Namn ≤ 30, beskrivning ≤ 45 tecken. usd = pris i USA (basland). ----------
const PFX = 'io.eightbitcat.petshoptycoonpuppyhotel.';
// { sku: PFX + '<nyckel>', typ: 'CONSUMABLE' | 'NON_CONSUMABLE', usd: 0.99, loc: { 'en-US': [namn ≤ 30, beskrivning ≤ 45], sv: [...] } }
const PRODUKTER = [
  { sku: PFX + 'godis', typ: 'CONSUMABLE', usd: 0.99, loc: { 'en-US': ['Bag of Treats', '1,500 coins and 10 treats'], sv: ['Godispåsen', '1 500 mynt och 10 godisbitar'] } },
  { sku: PFX + 'valpkorg', typ: 'NON_CONSUMABLE', usd: 2.99, loc: { 'en-US': ['Puppy Basket', '2,000 coins, a bed and a pink collar'], sv: ['Valpkorgen', '2 000 mynt, sovplats och rosa halsband'] } },
  { sku: PFX + 'kakburk', typ: 'CONSUMABLE', usd: 2.99, loc: { 'en-US': ['Biscuit Jar', '5,000 coins'], sv: ['Kakburken', '5 000 mynt'] } },
  { sku: PFX + 'garderob', typ: 'NON_CONSUMABLE', usd: 3.99, loc: { 'en-US': ['The Wardrobe', 'All 30 bows, collars and sweaters'], sv: ['Garderoben', 'Alla 30 rosetter, halsband och tröjor'] } },
  { sku: PFX + 'skotare', typ: 'NON_CONSUMABLE', usd: 4.99, loc: { 'en-US': ['The Dog Carer', 'A helper who feeds and plays'], sv: ['Hundskötaren', 'En medhjälpare som matar och leker'] } },
  { sku: PFX + 'spa', typ: 'NON_CONSUMABLE', usd: 5.99, loc: { 'en-US': ['Spa Wing', 'Grooming table, pool, double bath pay'], sv: ['Spa-avdelningen', 'Trimbord, pool och dubbelt för bad'] } },
  { sku: PFX + 'tassbo', typ: 'NON_CONSUMABLE', usd: 19.99, loc: { 'en-US': ['Tassbo All-in-One', 'Carer, spa, wardrobe, coins, 2× pay'], sv: ['Tassbo allt-i-ett', 'Skötare, spa, garderob, mynt, 2× betalt'] } },
  // p7 (1.0.1): Julkorgen – egen granskningsbild (app/store/iap/julkorg.jpg, tools/storebilder.cjs iap julkorg) och egen Review Note
  { sku: PFX + 'julkorg', typ: 'NON_CONSUMABLE', usd: 1.99, bild: 'julkorg.jpg', loc: { 'en-US': ['Christmas Basket', 'Golden Santa hat, scarf, tree, 2,000 coins'], sv: ['Julkorgen', 'Guldtomteluva, halsduk, gran, 2 000 mynt'] },
    not: 'The Christmas Basket is sold all of December and until 6 January. Finish the short tutorial (or skip it), then open the game a second time: there are no purchase buttons in the very first session. Where to find it: "Shop" (bottom bar) → "Christmas Basket" → the price button. From 27 December to 6 January it is also in the Christmas Week window and under "Present" in the top row. It gives a golden Santa hat and a candy cane scarf (Wardrobe, tab Themes), a Christmas tree in the lobby (it can be taken down under Build, tab Decor) and 2,000 coins at once. It is a non-consumable and comes back with "Restore purchases" (Shop and Menu). Nothing has to be bought: the free Santa hat and Christmas scarf are in the Wardrobe during the Christmas Week.' },
  // p8 (1.0.1): Säsongspasset – förbrukningsbart, gäller den pågående säsongen (28-dagarsblock kant i kant, även bakåt i tiden)
  { sku: PFX + 'sasongspass', typ: 'CONSUMABLE', usd: 2.99, bild: 'pass.jpg', loc: { 'en-US': ['Season Pass', 'Gold rewards for the current season'], sv: ['Säsongspasset', 'Guldbelöningar för den pågående säsongen'] },
    not: 'The Season Pass can always be bought: seasons are 28 days long and follow each other back to back. Finish the short tutorial (or skip it), then open the game a second time: there are no purchase buttons in the very first session. Where to find it: "Pass" in the top row → "Unlock the gold row", or "Shop" (bottom bar) → "Season Pass". During a theme week (and the Christmas Week) the top-row button is the theme gift instead: tap it → "Season pass" → "Unlock the gold row". The pass has a free row and a gold row with 8 rewards each (coins, treats, a sweater and a scarf). Every reward is shown before buying and nothing is random. Paws from happy dogs, tasks and the daily gift move the player along both rows. It is a consumable that lasts until the current season ends: collected rewards are kept, rewards reached but not collected are given automatically when the season ends, and a second purchase in the same season is saved for the next season, so no purchase is lost.' },
];
// övriga språk: app/iap-<ASC-språk>.json { "<nyckel>": [namn, beskrivning] } (skrivs av spelsessionen med översättningarna)
const IAPDIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'app');
for (const f of fs.readdirSync(IAPDIR).filter((f) => /^iap-.+\.json$/.test(f))) {
  const loc = f.slice(4, -5), J = JSON.parse(fs.readFileSync(path.join(IAPDIR, f), 'utf8'));
  for (const P of PRODUKTER) { const k = P.sku.slice(PFX.length); if (J[k]) P.loc[loc] = J[k]; }
}
for (const P of PRODUKTER) {
  P.namn = P.loc['en-US'][0];   // referensnamnet i App Store Connect
  for (const [l, [n, d]] of Object.entries(P.loc)) if (!n || !d || n.length > 30 || d.length > 45) throw new Error(`fel längd (${P.sku} ${l}): "${n}" ${n?.length}/30, "${d}" ${d?.length}/45`);
}
// (som Dawnkeep Heroes 2026-12-17): USA är basland och dollarpriset sätts exakt. Övriga länder räknas om av Apple;
// det svenska kronpriset visas för loggen.
async function prispunkt(id, usd) {
  const usa = await alla(`/v2/inAppPurchases/${id}/pricePoints?filter[territory]=USA&limit=200`);
  let bast = null;
  for (const p of usa) { const d = Math.abs(+p.attributes.customerPrice - usd); if (!bast || d < bast.d) bast = { p, d, usd: +p.attributes.customerPrice }; }
  if (!bast) throw new Error(`hittar ingen prisnivå i USA nära $${usd}`);
  if (bast.d > 0.001) throw new Error(`$${usd} finns inte som prisnivå i USA (närmast $${bast.usd})`);
  const eq = await call('GET', `/v1/inAppPurchasePricePoints/${bast.p.id}/equalizations?filter[territory]=SWE&limit=5`);
  bast.sek = +(eq.data?.[0]?.attributes?.customerPrice ?? NaN);
  return bast;
}

const befintliga = () => alla(`/v1/apps/${APP}/inAppPurchasesV2?limit=200`);
async function status(iap) {
  const id = iap.id;
  const loc = await alla(`/v2/inAppPurchases/${id}/inAppPurchaseLocalizations?limit=50`);
  const sched = await tyst404(call('GET', `/v2/inAppPurchases/${id}/iapPriceSchedule`));
  const avail = await tyst404(call('GET', `/v2/inAppPurchases/${id}/inAppPurchaseAvailability`));
  const bild = await tyst404(call('GET', `/v2/inAppPurchases/${id}/appStoreReviewScreenshot`));
  let pris = '–', lander = '–';
  if (sched?.data) {
    const mp = await call('GET', `/v1/inAppPurchasePriceSchedules/${sched.data.id}/manualPrices?include=inAppPurchasePricePoint,territory&limit=5`);
    const bas = await tyst404(call('GET', `/v1/inAppPurchasePriceSchedules/${sched.data.id}/baseTerritory`));
    const pp = (mp.included || []).find((x) => x.type === 'inAppPurchasePricePoints');
    pris = `${pp?.attributes?.customerPrice ?? 'satt'} (${bas?.data?.id || '?'})`;
  }
  if (avail?.data) {
    const t = await alla(`/v1/inAppPurchaseAvailabilities/${avail.data.id}/availableTerritories?limit=200`);
    lander = t.length + (avail.data.attributes.availableInNewTerritories ? '+nya' : '') + (t.some((x) => x.id === 'CHN') ? ' MED KINA' : ' utan Kina');
  }
  return { sku: iap.attributes.productId, typ: iap.attributes.inAppPurchaseType, state: iap.attributes.state, sprak: loc.map((l) => l.attributes.locale).sort().join(' ') || '–', pris, lander, bild: bild?.data ? (bild.data.attributes.assetDeliveryState?.state || 'finns') : '–', note: iap.attributes.reviewNote ? 'ja' : '–', id };
}

// Laddar upp en granskningsbild (jpg/png) till ett köp och väntar på Apples besked (COMPLETE eller FAILED + fel).
async function laddaUppBild(id, fil) {
  const buf = fs.readFileSync(fil), fileName = path.basename(fil);
  const r = await call('POST', '/v1/inAppPurchaseAppStoreReviewScreenshots', { data: { type: 'inAppPurchaseAppStoreReviewScreenshots', attributes: { fileName, fileSize: buf.length }, relationships: { inAppPurchaseV2: { data: { type: 'inAppPurchases', id } } } } });
  for (const op of r.data.attributes.uploadOperations) {
    const h = {}; for (const x of op.requestHeaders) h[x.name] = x.value;
    const u = await fetch(op.url, { method: op.method, headers: h, body: buf.subarray(op.offset, op.offset + op.length) });
    if (!u.ok) throw new Error(`uppladdningen: ${u.status} ${await u.text()}`);
  }
  await call('PATCH', `/v1/inAppPurchaseAppStoreReviewScreenshots/${r.data.id}`, { data: { type: 'inAppPurchaseAppStoreReviewScreenshots', id: r.data.id, attributes: { uploaded: true, sourceFileChecksum: crypto.createHash('md5').update(buf).digest('hex') } } });
  for (let i = 0; i < 20; i++) {
    await new Promise((res) => setTimeout(res, 3000));
    const st = (await call('GET', `/v1/inAppPurchaseAppStoreReviewScreenshots/${r.data.id}`)).data.attributes.assetDeliveryState;
    if (st?.state === 'COMPLETE') return `COMPLETE (${fileName})`;
    if (st?.state === 'FAILED') return `FAILED ${JSON.stringify(st.errors)} (${fileName})`;
  }
  return 'väntar fortfarande';
}

const cmd = process.argv[2] || 'lista';
const BARA = cmd === 'allt' ? process.argv.slice(3) : [];   // allt <nyckel …>: bara de här köpen
for (const k of BARA) if (!PRODUKTER.some((P) => P.sku === PFX + k)) throw new Error(`okänt köp: ${k}`);
if (cmd === 'lista') {
  const list = await befintliga();
  for (const iap of list) console.log(await status(iap));
  if (!list.length) console.log('(inga köp än)');
}
if (cmd === 'versioner') {
  for (const iap of await befintliga()) {
    const v = await alla(`/v2/inAppPurchases/${iap.id}/versions?limit=20`).catch((e) => [{ attributes: { state: 'FEL ' + e.status } }]);
    console.log(iap.attributes.productId, iap.attributes.state, v.map((x) => x.attributes.state).join(' | '));
  }
}
if (cmd === 'bild') {
  const fil = process.argv[3], filt = process.argv[4] || '';
  if (!fil || !fs.existsSync(fil)) throw new Error('ange bilden: node asc/asc-iap.mjs bild <fil.jpg> [del av produkt-id]');
  for (const iap of (await befintliga()).filter((x) => x.attributes.productId.includes(filt))) {
    const bild = await tyst404(call('GET', `/v2/inAppPurchases/${iap.id}/appStoreReviewScreenshot`));
    if (bild?.data) { await call('DELETE', `/v1/inAppPurchaseAppStoreReviewScreenshots/${bild.data.id}`); console.log(`- gammal bild borttagen (${bild.data.attributes.assetDeliveryState?.state})`); }
    console.log(iap.attributes.productId, await laddaUppBild(iap.id, fil));
  }
}
if (cmd === 'not') {
  const text = process.argv[3];
  if (!text) throw new Error('ange texten: node asc/asc-iap.mjs not "…"');
  for (const iap of await befintliga()) {
    await call('PATCH', `/v2/inAppPurchases/${iap.id}`, { data: { type: 'inAppPurchases', id: iap.id, attributes: { reviewNote: text } } });
    console.log(`✓ Review Notes: ${iap.attributes.productId}`);
  }
}
if (cmd === 'noter') {   // läser bara: början av varje köps Review Notes
  for (const iap of await befintliga()) console.log(iap.attributes.productId.slice(PFX.length).padEnd(12), (iap.attributes.reviewNote || '–').slice(0, 110));
}
if (cmd === 'notnya') {   // notnya <nyckel …>: Review Notes från P.not, bara på de köp som nämns (inga andra anrop som skriver)
  const nycklar = process.argv.slice(3);
  if (!nycklar.length) throw new Error('ange köpen: node asc/asc-iap.mjs notnya julkorg sasongspass');
  const ids = new Map((await befintliga()).map((i) => [i.attributes.productId, i.id]));
  for (const k of nycklar) {
    const P = PRODUKTER.find((q) => q.sku === PFX + k);
    if (!P || !P.not) throw new Error(`okänt köp eller ingen egen not: ${k}`);
    if (!ids.has(P.sku)) throw new Error(`köpet finns inte i ASC: ${P.sku}`);
    await call('PATCH', `/v2/inAppPurchases/${ids.get(P.sku)}`, { data: { type: 'inAppPurchases', id: ids.get(P.sku), attributes: { reviewNote: P.not } } });
    console.log(`✓ Review Notes: ${P.sku}`);
  }
}
if (cmd === 'allt') {
  const list = await befintliga();
  const terr = (await alla('/v1/territories?limit=200')).filter((t) => t.id !== 'CHN');   // utom Kina (se APPSTORE-AUTOMATION.md)
  for (const P of PRODUKTER.filter((P) => !BARA.length || BARA.includes(P.sku.slice(PFX.length)))) {
    let iap = list.find((x) => x.attributes.productId === P.sku);
    if (!iap) {
      const attributes = { name: P.namn, productId: P.sku, inAppPurchaseType: P.typ, ...((P.not || REVIEW) ? { reviewNote: P.not || REVIEW } : {}) };
      iap = (await call('POST', '/v2/inAppPurchases', { data: { type: 'inAppPurchases', attributes, relationships: { app: { data: { type: 'apps', id: APP } } } } })).data;
      console.log(`+ skapad: ${P.sku} (${iap.id}, ${P.typ})`);
    } else console.log(`✓ finns: ${P.sku} (${iap.id})`);
    const id = iap.id;
    // språken
    const har = await alla(`/v2/inAppPurchases/${id}/inAppPurchaseLocalizations?limit=50`);
    for (const [locale, [name, description]] of Object.entries(P.loc)) {
      const fin = har.find((x) => x.attributes.locale === locale);
      if (!fin) { await call('POST', '/v1/inAppPurchaseLocalizations', { data: { type: 'inAppPurchaseLocalizations', attributes: { locale, name, description }, relationships: { inAppPurchaseV2: { data: { type: 'inAppPurchases', id } } } } }); console.log(`  + ${locale}: ${name} – ${description}`); }
      else if (fin.attributes.name !== name || fin.attributes.description !== description) console.log(`  (${locale} finns redan: "${fin.attributes.name}" / "${fin.attributes.description}" – lämnas)`);
    }
    // priset: USA som basland, exakt dollarpris
    const sched = await tyst404(call('GET', `/v2/inAppPurchases/${id}/iapPriceSchedule`));
    if (!sched?.data) {
      const { p: pt, sek, usd } = await prispunkt(id, P.usd);
      console.log(`  pris: $${usd} i USA = ${sek} kr i Sverige`);
      await call('POST', '/v1/inAppPurchasePriceSchedules', { data: { type: 'inAppPurchasePriceSchedules', relationships: { inAppPurchase: { data: { type: 'inAppPurchases', id } }, baseTerritory: { data: { type: 'territories', id: 'USA' } }, manualPrices: { data: [{ type: 'inAppPurchasePrices', id: '${p0}' }] } } }, included: [{ type: 'inAppPurchasePrices', id: '${p0}', attributes: { startDate: null }, relationships: { inAppPurchasePricePoint: { data: { type: 'inAppPurchasePricePoints', id: pt.id } } } }] });
      console.log(`  + pris $${usd} (basland USA)`);
    }
    // alla länder utom Kina, även nya
    const avail = await tyst404(call('GET', `/v2/inAppPurchases/${id}/inAppPurchaseAvailability`));
    if (!avail?.data) { await call('POST', '/v1/inAppPurchaseAvailabilities', { data: { type: 'inAppPurchaseAvailabilities', attributes: { availableInNewTerritories: true }, relationships: { inAppPurchase: { data: { type: 'inAppPurchases', id } }, availableTerritories: { data: terr.map((t) => ({ type: 'territories', id: t.id })) } } } }); console.log(`  + ${terr.length} länder (inte Kina)`); }
    // granskningsbilden, när den finns
    const PB = P.bild ? path.join(STORE, 'iap', P.bild) : BILD;
    if (fs.existsSync(PB)) {
      const bild = await tyst404(call('GET', `/v2/inAppPurchases/${id}/appStoreReviewScreenshot`));
      if (!bild?.data) console.log('  + granskningsbild:', await laddaUppBild(id, PB));
    }
  }
  console.log('--- läget nu:');
  for (const iap of await befintliga()) console.log(await status(iap));
  if (!fs.existsSync(BILD)) console.log(`(ingen granskningsbild än: lägg ${path.relative(process.cwd(), BILD)} och kör allt igen, eller bild <fil>)`);
}
