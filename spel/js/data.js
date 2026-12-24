// Pet Shop Tycoon: Puppy Hotel – allt innehåll: hundraser, stationer, stjärnnivåer, gästhundarna (stamgäster),
// garderoben, gåvor och köp. Texter är par [engelska, svenska]; övriga språk slås upp i js/i18n/<id>.js.
// Grafiken (js/grafik.js) ritar efter id:na här, se spel/GRAFIK.md.

// ---------- hundraserna (hundboken) ----------
// storlek 0 liten, 1 mellan, 2 stor. niva = stjärnnivån (0–9) där rasen börjar komma till dagiset.
// v = två färgvarianter per ras (namnen står i hundboken).
export const RASER = {
  tax:        { namn: ['Dachshund', 'Tax'],                 storlek: 0, niva: 0, v: [['Red', 'Röd'], ['Black and tan', 'Svart med tanteckning']] },
  mops:       { namn: ['Pug', 'Mops'],                      storlek: 0, niva: 0, v: [['Fawn', 'Ljus'], ['Black', 'Svart']] },
  golden:     { namn: ['Golden retriever', 'Golden retriever'], storlek: 2, niva: 0, v: [['Golden', 'Guld'], ['Cream', 'Krämvit']] },
  beagle:     { namn: ['Beagle', 'Beagle'],                 storlek: 1, niva: 1, v: [['Tricolour', 'Trefärgad'], ['Lemon', 'Citron']] },
  vallhund:   { namn: ['Swedish vallhund', 'Västgötaspets'], storlek: 1, niva: 2, v: [['Grey sable', 'Gråsobel'], ['Red sable', 'Rödsobel']] },
  pudel:      { namn: ['Poodle', 'Pudel'],                  storlek: 1, niva: 3, v: [['White', 'Vit'], ['Apricot', 'Aprikos']] },
  dalmatiner: { namn: ['Dalmatian', 'Dalmatiner'],          storlek: 2, niva: 5, v: [['Black spots', 'Svarta prickar'], ['Brown spots', 'Bruna prickar']] },
  husky:      { namn: ['Husky', 'Husky'],                   storlek: 2, niva: 7, v: [['Grey', 'Grå'], ['Red', 'Röd']] },
  // s8: fyra nya raser, en var på nivå 4, 6, 7 och 9 (Hundboken 16 → 24)
  corgi:      { namn: ['Corgi', 'Corgi'],                   storlek: 1, niva: 3, v: [['Red and white', 'Röd och vit'], ['Tricolour', 'Trefärgad']] },
  chihuahua:  { namn: ['Chihuahua', 'Chihuahua'],           storlek: 0, niva: 5, v: [['Fawn', 'Ljus'], ['Chocolate', 'Choklad']] },
  schafer:    { namn: ['German shepherd', 'Schäfer'],       storlek: 2, niva: 6, v: [['Black and tan', 'Svart med tanteckning'], ['Black', 'Svart']] },
  bernhardiner: { namn: ['St. Bernard', 'Bernhardiner'], storlek: 2, niva: 8, v: [['Red and white', 'Röd och vit'], ['Mahogany', 'Mahogny']] },
};
export const RASORDNING = ['tax', 'mops', 'golden', 'beagle', 'vallhund', 'pudel', 'corgi', 'dalmatiner', 'chihuahua', 'schafer', 'husky', 'bernhardiner'];
// s3: varje hund har en favoritleksak (sparas i hunden). Texten står på stamgästens kort i hundboken.
export const LEKSAKER = { boll: ['Loves the ball', 'Älskar bollen'], rep: ['Loves the rope toy', 'Älskar repet'], anka: ['Loves the rubber duck', 'Älskar gummiankan'], ben: ['Loves the chew bone', 'Älskar tuggbenet'] };
// Rastgårdens platser har var sin leksak, i den här ordningen och förskjuten ett steg varje dag (S.dag), så att det
// lönar sig att skicka hunden när dess egen leksak är ledig. Rätt leksak = ett extra hjärta och vänskap dubbelt så fort.
export const LEKORDNING = ['boll', 'rep', 'anka', 'ben'];
// namnen på gästhundarna (översätts inte). Bella, Otto och Kasper kommer första dagen.
export const HUNDNAMN = ['Bella', 'Otto', 'Kasper', 'Molly', 'Sixten', 'Luna', 'Charlie', 'Elsa', 'Ludde', 'Maja', 'Rufus', 'Nova', 'Bamse',
  'Stella', 'Milo', 'Selma', 'Max', 'Frasse', 'Ronja', 'Tyson', 'Lilly', 'Svea', 'Zorro', 'Doris', 'Pixie', 'Hugo', 'Vilma', 'Sigge',
  'Kanel', 'Nala', 'Rocky', 'Smilla', 'Teddy', 'Wilma', 'Bosse', 'Freja', 'Leo', 'Mira', 'Ozzy', 'Tindra'];
export const VECKODAG = [['Sunday', 'söndag'], ['Monday', 'måndag'], ['Tuesday', 'tisdag'], ['Wednesday', 'onsdag'], ['Thursday', 'torsdag'], ['Friday', 'fredag'], ['Saturday', 'lördag']];

// ---------- behoven och stationerna ----------
// Varje behov fylls på en station. tid = sekunder hunden är där. max = flest platser. pris[n] = vad plats n+1 kostar
// (pris[0] = att bygga stationen). byggTid[n] = sekunder. niva = stjärnnivån där stationen går att bygga.
export const BEHOV = {
  mat:    { station: 'mat',     namn: ['Hungry', 'Hungrig'] },
  lek:    { station: 'rast',    namn: ['Wants to play', 'Vill leka'] },
  bad:    { station: 'bad',     namn: ['Muddy', 'Smutsig'] },
  sov:    { station: 'sov',     namn: ['Sleepy', 'Sömnig'] },
  fon:    { station: 'fon',     namn: ['Wet fur', 'Blöt päls'] },
  spring: { station: 'agility', namn: ['Full of energy', 'Full av energi'] },
  sim:    { station: 'pool',    namn: ['Too warm', 'För varm'] },
  vet:    { station: 'vet',     namn: ['A sore paw', 'Ont i en tass'] },
};
export const STATIONER = {
  mat:     { namn: ['Food bowls', 'Matskålar'],      behov: 'mat',    niva: 0, tid: 4, max: 3, pris: [0, 120, 600],     byggTid: [0, 5, 60],    text: ['Hungry dogs eat here.', 'Hungriga hundar äter här.'] },
  rast:    { namn: ['Play yard', 'Rastgård'],        behov: 'lek',    niva: 0, tid: 5, max: 3, pris: [0, 300, 900],     byggTid: [0, 10, 90],   text: ['Dogs who want to play run after the ball.', 'Hundar som vill leka springer efter bollen.'] },
  bad:     { namn: ['Bathtub', 'Badkar'],            behov: 'bad',    niva: 0, tid: 5, max: 2, pris: [0, 800],          byggTid: [0, 60],       text: ['Muddy dogs get a foam bath.', 'Smutsiga hundar får ett skumbad.'] },
  sov:     { namn: ['Bedroom', 'Sovrum'],            behov: 'sov',    niva: 1, tid: 6, max: 4, pris: [250, 400, 1100, 2400], byggTid: [5, 20, 120, 600], text: ['Sleepy dogs take a nap in a basket.', 'Sömniga hundar sover en stund i en korg.'] },
  fon:     { namn: ['Grooming table', 'Trimbord'],   behov: 'fon',    niva: 2, tid: 4, max: 2, pris: [900, 2200],       byggTid: [30, 300],     text: ['After the bath: blow-dry and a bow. Bathed dogs pay more.', 'Efter badet: föning och en rosett. Badade hundar betalar mer.'] },
  agility: { namn: ['Agility course', 'Agilitybana'], behov: 'spring', niva: 3, tid: 5, max: 2, pris: [2600, 5200],      byggTid: [120, 900],    text: ['Energetic dogs run the tunnel and the jumps.', 'Pigga hundar springer genom tunneln och över hindren.'] },
  pool:    { namn: ['Dog pool', 'Hundpool'],         behov: 'sim',    niva: 5, tid: 5, max: 2, pris: [7000, 12000],     byggTid: [600, 1800],   text: ['A cool swim for warm dogs. Beach days bring more swimmers.', 'Ett svalt dopp för varma hundar. Strandveckor ger fler simmare.'] },
  vet:     { namn: ['Vet corner', 'Veterinärhörna'], behov: 'vet',    niva: 7, tid: 6, max: 2, pris: [15000, 24000],    byggTid: [1200, 2400],  text: ['A bandage for sore paws. Regulars feel safe here.', 'Ett bandage för ömma tassar. Stamgästerna känner sig trygga här.'] },
};
export const STATIONORDNING = ['mat', 'rast', 'bad', 'sov', 'fon', 'agility', 'pool', 'vet'];

// ---------- dagen ----------
// En dag är en omgång på 3–4 minuter: 07–18 på klockan. Hundarna kommer på morgonen, ägarna hämtar på kvällen.
export const DAG = { sek: 150, oppnar: 7, stanger: 18 };
// Humöret (0–100) sjunker långsamt medan en hund väntar på något, och stiger när ett behov fylls.
export const HUMOR = { start: 70, vantan: 1.1, fylld: 14, gladGrans: 80 };
export const BETALNING = { bas: 30, perBehov: 14, badad: 1.3, klad: 0.15, vanskap: 0.06, trick: 0.08 };   // mynt per hund på kvällen (trick: per trick hunden kan, s6)
export const GODIS = { perDag: 3, humor: 35 };   // godis gör en väntande hund glad direkt
export const STAMGAST = { humor: 75, maxVanskap: 5 };   // humöret när ägaren hämtar som gör en ny hund till stamgäst
// s6: tricks – vid vänskap 2 och 4 lär sig en stamgäst ett trick. Vilka två beror på hunden (id), så att olika hundar
// kan olika saker. Tricket visas när ägaren hämtar och ger lite extra dricks (BETALNING.trick per trick).
export const TRICKS = { sitt: ['Sit', 'Sitt'], tass: ['Give paw', 'Ge tass'], rulla: ['Roll over', 'Rulla runt'] };
export const TRICKORDNING = ['sitt', 'tass', 'rulla'];
export const TRICKVANSKAP = [2, 4];
// s4: övernattning – en eller två nöjda stamgäster sover kvar i sovrummet. Ägaren betalar dagens pris + tillägg nästa
// morgon (riktigt datum), högst en natt i taget.
export const NATT = { max: 2, tillagg: 0.5 };

// ---------- stjärnnivåerna (TIO, från Gamla stallet till Tassbo Grand) ----------
// mal: hundar (hundar omhändertagna totalt), hjartan (totalt), bygg (en station), platser (id: platser på en station,
// annars alla platser), stamgaster (antal), raser (i hundboken), perfekt (perfekta dagar), vanskap (en hund med minst n)
export const NIVAER = [
  { namn: ['The Old Stable', 'Gamla stallet'],          mal: [{ typ: 'hundar', n: 4 }, { typ: 'hjartan', n: 10 }, { typ: 'platser', id: 'mat', n: 2 }] },
  { namn: ['Puppy Corner', 'Valphörnan'],              mal: [{ typ: 'hundar', n: 12 }, { typ: 'bygg', id: 'sov' }, { typ: 'stamgaster', n: 2 }] },
  { namn: ['Wagging Tails', 'Svansviftet'],            mal: [{ typ: 'hjartan', n: 80 }, { typ: 'bygg', id: 'fon' }, { typ: 'raser', n: 4 }] },
  { namn: ['Tassbo Daycare', 'Tassbo dagis'],          mal: [{ typ: 'hundar', n: 40 }, { typ: 'bygg', id: 'agility' }, { typ: 'platser', n: 11 }] },
  { namn: ['The Dog Hotel', 'Hundhotellet'],           mal: [{ typ: 'stamgaster', n: 6 }, { typ: 'hjartan', n: 260 }, { typ: 'perfekt', n: 1 }] },
  { namn: ['Spa Stable', 'Spa-stallet'],               mal: [{ typ: 'bygg', id: 'pool' }, { typ: 'raser', n: 6 }, { typ: 'hundar', n: 90 }] },
  { namn: ['Beach Hotel', 'Strandhotellet'],           mal: [{ typ: 'hjartan', n: 600 }, { typ: 'platser', n: 16 }, { typ: 'stamgaster', n: 10 }] },
  { namn: ['House of Regulars', 'Stamgästernas hus'],  mal: [{ typ: 'bygg', id: 'vet' }, { typ: 'vanskap', n: 3 }, { typ: 'hundar', n: 150 }] },
  { namn: ['Finest on the Coast', 'Kustens finaste'],  mal: [{ typ: 'raser', n: 10 }, { typ: 'hjartan', n: 1300 }, { typ: 'perfekt', n: 5 }] },
  { namn: ['Tassbo Grand', 'Tassbo Grand'],            mal: [{ typ: 'hundar', n: 320 }, { typ: 'vanskap', n: 5 }, { typ: 'stamgaster', n: 20 }] },
];
export const DAGISNAMN = 'Tassbo';
// ---------- balansen (mäts med C:/GamesProjects/balansagenten, node agent.mjs petshoptycoonpuppyhotel) ----------
// Två regler: 1 = målen, byggtiderna och klädkraven ovan och nedan, för den som hade spelat före balansen (inget mål blir längre
// och inget plagg låses). 2 = nya spelare: längre mål, ett mål till (förbättringar), längre byggtider sent i spelet, plaggen
// utspridda över två veckor och högst två hundar fler om dagen än nivån säger. Räcker i tre veckor med 20 minuter om dagen.
export const REGLER2 = {
  mal: [
    { hundar: 4, hjartan: 10 },
    { hundar: 40, stamgaster: 5, forb: 5 },
    { hjartan: 240, raser: 4, forb: 12 },
    { hundar: 280, platser: 11, forb: 26 },
    { stamgaster: 20, hjartan: 1400, perfekt: 5, forb: 45 },
    { raser: 7, hundar: 720, forb: 66 },
    { hjartan: 3400, platser: 17, stamgaster: 40, forb: 90 },
    { vanskap: 4, hundar: 1650, forb: 118 },
    { raser: 11, hjartan: 8600, perfekt: 20, forb: 152 },
    { hundar: 3500, vanskap: 5, stamgaster: 80, forb: 190 },
  ],
  byggTid: { agility: [300, 2700], pool: [2700, 7200], vet: [7200, 21600] },
  klader: { 'rosett:rod': 3, 'halsband:gron': 10, 'troja:bla': 150, 'rosett:gul': 410, 'troja:rod': 535, 'halsband:lila': 597, 'troja:gron': 718, 'rosett:lila': 772, 'troja:rosa': 830 },
  extraGaster: 2,
};
export function anvandRegler2(){
  NIVAER.forEach((n, i) => { const r = REGLER2.mal[i]; for(const m of n.mal) if(r[m.typ] && !m.id) m.n = r[m.typ]; if(r.forb) n.mal.push({ typ: 'forb', n: r.forb }); });
  for(const [id, t] of Object.entries(REGLER2.byggTid)) STATIONER[id].byggTid = t;
  Object.assign(KLADLAS, REGLER2.klader);
}
// Förbättringar: lobbyn och varje byggd station förbättras i steg för mynt. steg[i] = så många nya steg per sak som nivå i öppnar,
// pris[i] = vad ett sådant steg kostar, bonus = mer betalt av varje hund per steg. stjarna = steg per stjärna på stationens skylt.
export const FORB = { steg: [1, 1, 2, 3, 3, 3, 3, 3, 3, 5], pris: [80, 260, 900, 1900, 3000, 4000, 5500, 7000, 9000, 12000], bonus: 0.01, stjarna: 5,
  lobby: { namn: ['The lobby', 'Lobbyn'], niva: 0, ikon: 'dorr' } };
export const forbTak = (oppnar, niva) => FORB.steg.slice(oppnar, niva + 1).reduce((a, b) => a + b, 0);
export function forbPris(oppnar, steg, nr){ let i = oppnar, kvar = steg; while(i < 9 && kvar >= FORB.steg[i]) kvar -= FORB.steg[i++]; return Math.round(FORB.pris[i] * (1 + (nr % 3) * 0.1) / 10) * 10; }

// ---------- garderoben ----------
// Tre slags kläder i tio färger. «gratis» finns från start, «van» låses upp när stamgästerna når vänskap
// (summan av alla vänskapsnivåer), «kop» kommer med Garderoben.
export const KLADER = { halsband: ['Collar', 'Halsband'], rosett: ['Bow', 'Rosett'], troja: ['Sweater', 'Tröja'], luva: ['Hat', 'Mössa'], halsduk: ['Scarf', 'Halsduk'] };
export const KLADORDNING = ['halsband', 'rosett', 'troja'];   // Garderobens tio färger; mössan och halsduken kommer med teman
export const FARGER = {
  rod:    { namn: ['Red', 'Röd'],        hex: '#d04a3e' },
  bla:    { namn: ['Blue', 'Blå'],       hex: '#3d6cb8' },
  rosa:   { namn: ['Pink', 'Rosa'],      hex: '#ec8aae' },
  gron:   { namn: ['Green', 'Grön'],     hex: '#4c8a36' },
  gul:    { namn: ['Yellow', 'Gul'],     hex: '#e8b030' },
  lila:   { namn: ['Purple', 'Lila'],    hex: '#7a4ca8' },
  orange: { namn: ['Orange', 'Orange'],  hex: '#e07a30' },
  turkos: { namn: ['Teal', 'Turkos'],    hex: '#2a9a9a' },
  vit:    { namn: ['White', 'Vit'],      hex: '#f4ead6' },
  guld:   { namn: ['Gold', 'Guld'],      hex: '#f6d050' },
  // s9: temafärgerna (bara i temaveckornas flikar, inte i FARGORDNING). monster = prickarnas färg på rosetten och halsbandet
  strand: { namn: ['Beach', 'Strand'],   hex: '#2aa8c8', monster: '#fff8ec' },
  valp:   { namn: ['Puppy', 'Valp'],     hex: '#f592b8', monster: '#fff8ec' },
  regn:   { namn: ['Rain', 'Regn'],      hex: '#f0c030', monster: '#3d6cb8' },
  // s7: utställningsrosetten (bara för pallplats på lördagens hundutställning): kungsblå med guldprickar
  utst:   { namn: ['Show', 'Utställning'], hex: '#2f58c8', monster: '#f6d050' },
};
export const FARGORDNING = ['rod', 'bla', 'rosa', 'gron', 'gul', 'lila', 'orange', 'turkos', 'vit', 'guld'];
// Vad som är gratis och vad vänskapen låser upp (vänskapssumman = alla stamgästers vänskap tillsammans)
export const KLADLAS = { 'halsband:rod': 0, 'halsband:bla': 0, 'rosett:rosa': 0, 'rosett:rod': 3, 'halsband:gron': 5, 'troja:bla': 8, 'rosett:gul': 11,
  'troja:rod': 14, 'halsband:lila': 18, 'troja:gron': 22, 'rosett:lila': 27, 'troja:rosa': 32 };
export const kladLas = (typ, f) => KLADLAS[typ + ':' + f];   // undefined = bara med Garderoben

// ---------- dagens gåva (en missad dag kostar ingenting: nästa gåva väntar) ----------
export const GAVOR = [{ mynt: 100 }, { mynt: 160 }, { mynt: 240, godis: 2 }, { mynt: 340 }, { mynt: 460 }, { mynt: 600 }, { mynt: 1200, klader: true }];

// ---------- veckoteman (s2 Julveckan, s9 Strand-, Valp- och Regnveckan) ----------
// Julveckan är datumstyrd i lokal tid: fran/till = 'MM-DD' (till räknas med, får gå över nyår). Övriga teman rullar
// (TEMARULL): från start kommer en temavecka var steg:e dag, i turordning. Julveckan går alltid först. Medan temat pågår:
//   sno/gran   grafiken ritar snö utanför dörren och en julgran i lobbyn (regn: regndroppar utanför dörren)
//   texter     uppdragens, gåvans och Garderobens texter för just det temat
//   vikt       extra vikt på hundarnas behov under veckan (se behovFor i spel.js)
//   klader     [typ, id] som är gratis i Garderoben under temat och blir kvar efteråt (namnen i TEMAKLAD)
//   uppdrag    ett temauppdrag om dagen, i den här ordningen dag för dag
//   gavor      en temagåva om dagen (index = dag i temat; den sista gäller resten)
export const TEMAN = {
  jul: { fran: '12-27', till: '01-06', namn: ['Christmas Week at Tassbo', 'Julveckan på Tassbo'], kort: ['Christmas', 'Jul'], gava: ['Present', 'Julklapp'], ikon: 'julklapp', sno: true, gran: true,
    text: ['It\'s snowing outside and the tree is up in the lobby! Until 6 January: a Christmas present and a Christmas task every day, and the Santa hat and the Christmas scarf are free in the Wardrobe.',
      'Det snöar ute och granen står i lobbyn! Till 6 januari: en julklapp och ett juluppdrag varje dag, och tomteluvan och julhalsduken är gratis i Garderoben.'],
    klader: [['luva', 'tomte'], ['halsduk', 'jul']],
    extra: [['luva', 'guld'], ['halsduk', 'polka']],   // p7: Julkorgens plagg (bara med köpet), i samma flik i Garderoben
    uppdrag: ['godis', 'temaklad', 'glada'],
    texter: { godis: ['Give Christmas treats to {0} dogs', 'Ge julgodis till {0} hundar'], klad: ['Dress a regular for Christmas', 'Klä en stamgäst i julkläder'],
      oppnad: ['Opened! A new present tomorrow.', 'Öppnad! En ny julklapp i morgon.'], tack: ['Merry Christmas! +{0} coins', 'God jul! +{0} mynt'],
      kvar: ['Christmas clothes stay in the Wardrobe after the week.', 'Julkläderna blir kvar i Garderoben efter veckan.'] },
    gavor: [{ mynt: 300, godis: 2 }, { mynt: 350 }, { mynt: 400, godis: 2 }, { mynt: 450 }, { mynt: 800, godis: 3 }, { mynt: 600 },
      { mynt: 500, godis: 2 }, { mynt: 550 }, { mynt: 600, godis: 2 }, { mynt: 650 }, { mynt: 1500, godis: 5 }] },
  strand: { namn: ['Beach Week at Tassbo', 'Strandveckan på Tassbo'], kort: ['Beach', 'Strand'], gava: ['Beach bag', 'Strandväska'], ikon: 'strandboll', vikt: { sim: 3, lek: 2 },
    text: ['Sun, sand and splashing! For a week: a beach bag and a beach task every day, and the beach bow and the beach collar are free in the Wardrobe.',
      'Sol, sand och plask! I en vecka: en strandväska och ett stranduppdrag varje dag, och strandrosetten och strandhalsbandet är gratis i Garderoben.'],
    klader: [['rosett', 'strand'], ['halsband', 'strand']],
    extra: [['troja', 'strand'], ['halsduk', 'strand']],   // p8: säsongspassets guldrad
    uppdrag: ['glada', 'temaklad', 'godis'],
    texter: { godis: ['Give ice-cold treats to {0} dogs', 'Ge iskallt godis till {0} hundar'], klad: ['Dress a regular for the beach', 'Klä en stamgäst för stranden'],
      oppnad: ['Opened! A new beach bag tomorrow.', 'Öppnad! En ny strandväska i morgon.'], tack: ['Beach day! +{0} coins', 'Stranddag! +{0} mynt'],
      kvar: ['The beach clothes stay in the Wardrobe after the week.', 'Strandkläderna blir kvar i Garderoben efter veckan.'] },
    gavor: [{ mynt: 300, godis: 2 }, { mynt: 350 }, { mynt: 400, godis: 2 }, { mynt: 450 }, { mynt: 500 }, { mynt: 550, godis: 2 }, { mynt: 900, godis: 3 }] },
  valp: { namn: ['Puppy Week at Tassbo', 'Valpveckan på Tassbo'], kort: ['Puppies', 'Valpar'], gava: ['Puppy gift', 'Valppaket'], ikon: 'valppaket', vikt: { sov: 3, mat: 2 },
    text: ['Puppies everywhere! For a week: a puppy gift and a puppy task every day, and the puppy bow and the puppy collar are free in the Wardrobe.',
      'Valpar överallt! I en vecka: ett valppaket och ett valpuppdrag varje dag, och valprosetten och valphalsbandet är gratis i Garderoben.'],
    klader: [['rosett', 'valp'], ['halsband', 'valp']],
    extra: [['troja', 'valp'], ['halsduk', 'valp']],   // p8: säsongspassets guldrad
    uppdrag: ['temaklad', 'godis', 'glada'],
    texter: { godis: ['Give puppy treats to {0} dogs', 'Ge valpgodis till {0} hundar'], klad: ['Dress a regular in puppy clothes', 'Klä en stamgäst i valpkläder'],
      oppnad: ['Opened! A new puppy gift tomorrow.', 'Öppnat! Ett nytt valppaket i morgon.'], tack: ['Puppy love! +{0} coins', 'Valpkärlek! +{0} mynt'],
      kvar: ['The puppy clothes stay in the Wardrobe after the week.', 'Valpkläderna blir kvar i Garderoben efter veckan.'] },
    gavor: [{ mynt: 300, godis: 2 }, { mynt: 350 }, { mynt: 400, godis: 2 }, { mynt: 450 }, { mynt: 500 }, { mynt: 550, godis: 2 }, { mynt: 900, godis: 3 }] },
  regn: { namn: ['Rain Week at Tassbo', 'Regnveckan på Tassbo'], kort: ['Rain', 'Regn'], gava: ['Rain gift', 'Regnpaket'], ikon: 'paraply', regn: true, vikt: { bad: 4 },
    text: ['It\'s raining outside, so it\'s cosy indoors! For a week: a rain gift and a rain task every day, and the rainy day bow and collar are free in the Wardrobe.',
      'Det regnar ute, så det är mysigt inne! I en vecka: ett regnpaket och ett regnuppdrag varje dag, och regnrosetten och regnhalsbandet är gratis i Garderoben.'],
    klader: [['rosett', 'regn'], ['halsband', 'regn']],
    extra: [['troja', 'regn'], ['halsduk', 'regn']],   // p8: säsongspassets guldrad
    uppdrag: ['godis', 'glada', 'temaklad'],
    texter: { godis: ['Give cosy treats to {0} dogs', 'Ge mysgodis till {0} hundar'], klad: ['Dress a regular for the rain', 'Klä en stamgäst för regnet'],
      oppnad: ['Opened! A new rain gift tomorrow.', 'Öppnat! Ett nytt regnpaket i morgon.'], tack: ['Cosy rain day! +{0} coins', 'Mysig regndag! +{0} mynt'],
      kvar: ['The rain clothes stay in the Wardrobe after the week.', 'Regnkläderna blir kvar i Garderoben efter veckan.'] },
    gavor: [{ mynt: 300, godis: 2 }, { mynt: 350 }, { mynt: 400, godis: 2 }, { mynt: 450 }, { mynt: 500 }, { mynt: 550, godis: 2 }, { mynt: 900, godis: 3 }] },
};
export const TEMAORDNING = ['jul', 'strand', 'valp', 'regn'];
// s9: de rullande temaveckorna: första börjar 7 januari 2027, sedan en ny var fjärde vecka (steg dagar), 7 dagar var
export const TEMARULL = { start: '2027-01-07', steg: 28, dagar: 7, ordning: ['strand', 'valp', 'regn'] };
export const TEMAKLAD = { 'luva:tomte': ['Santa hat', 'Tomteluva'], 'halsduk:jul': ['Christmas scarf', 'Julhalsduk'],
  'luva:guld': ['Golden Santa hat', 'Guldtomteluva'], 'halsduk:polka': ['Candy cane scarf', 'Polkagrishalsduk'],
  'rosett:strand': ['Beach bow', 'Strandrosett'], 'halsband:strand': ['Beach collar', 'Strandhalsband'],
  'rosett:valp': ['Puppy bow', 'Valprosett'], 'halsband:valp': ['Puppy collar', 'Valphalsband'],
  'rosett:regn': ['Rainy day bow', 'Regnrosett'], 'halsband:regn': ['Rainy day collar', 'Regnhalsband'],
  'rosett:utst': ['Show rosette', 'Utställningsrosett'],
  // p8: säsongspassets plagg (guldraden), i temats färg med ränder
  'troja:strand': ['Beach sweater', 'Strandtröja'], 'halsduk:strand': ['Beach scarf', 'Strandhalsduk'],
  'troja:valp': ['Puppy sweater', 'Valptröja'], 'halsduk:valp': ['Puppy scarf', 'Valphalsduk'],
  'troja:regn': ['Rainy day sweater', 'Regntröja'], 'halsduk:regn': ['Rainy day scarf', 'Regnhalsduk'] };

// ---------- p8: säsongspasset ----------
// En säsong är 28 dagar (TEMARULL.steg) och börjar med en rullande temavecka (strand, valp, regn), första 7 januari 2027.
// Säsongerna ligger kant i kant, så passet finns alltid från januari. Tassar samlas hela säsongen: tassar = per glad hund,
// per hämtat uppdrag (temauppdrag mer) och per hämtad gåva. steg = tassar som behövs för varje steg. Gratisraden är för
// alla, guldraden låses upp med köpet Säsongspasset för den säsong som pågår. Det som nåtts men inte hämtats när säsongen
// slutar hämtas åt spelaren. Plaggen (klad) är i säsongens temafärg och blir kvar.
export const PASS = { tassar: { glad: 1, uppdrag: 3, temauppdrag: 5, gava: 2 }, steg: [10, 25, 45, 70, 100, 135, 175, 220],
  gratis: [{ mynt: 150 }, { godis: 2 }, { mynt: 250 }, { godis: 3 }, { mynt: 400 }, { godis: 4 }, { mynt: 600 }, { mynt: 1000, godis: 3 }],
  guld: [{ mynt: 500 }, { klad: 'troja' }, { godis: 5 }, { mynt: 1200 }, { klad: 'halsduk' }, { godis: 8 }, { mynt: 2000 }, { mynt: 3000, godis: 10 }] };

// ---------- s7: hundutställningen på lördagar ----------
// En gång varje lördag (idag(), riktigt datum) anmäler spelaren en stamgäst. Domaren ger 0–10 poäng i tre delar:
//   kläder   3 per plagg hunden har på sig, +1 när två av halsband, rosett och tröja har samma färg
//   vänskap  2 per vänskapsnivå
//   päls     4, +3 om hunden badats och +3 om den fönats på trimbordet de senaste palsDagar speldagarna
// Tre andra hundar tävlar (bas + perNiva × nivå, ± spridning/2, samma för alla som spelar samma lördag på samma nivå).
// Pallplats (1–3) ger utställningsrosetten, som bara finns här, och mynt efter placeringen (mynt + niva × spelarens nivå).
export const UTST = { veckodag: 6, bas: 11, perNiva: 1.3, spridning: 8, palsDagar: 7, klader: [['rosett', 'utst']], kort: ['Dog show', 'Utställning'],
  pris: [{ mynt: 500, niva: 120 }, { mynt: 300, niva: 80 }, { mynt: 200, niva: 50 }, { mynt: 100, niva: 30 }],
  texter: { kvar: ['Only dogs on the podium win the show rosette.', 'Bara hundar på prispallen vinner utställningsrosetten.'] } };
// s10: kvällspromenaden längs stranden, en gång om dagen efter att dagiset stängt. sek = promenadens längd, fart = hur
// fort stranden rullar (punkter/s), var = sekunder mellan sakerna i sanden. Varje sak är värd mynt × (1 + perNiva × nivån).
// s11: inredningen av lobbyn (Bygg → Inredning), från nivå 4 (Tassbo dagis). Det första valet i varje sort är dagisets
// eget och kostar inget. Köpt inredning är kvar och kan bytas fritt.
export const INREDNING = { niva: 3, ordning: ['tapet', 'golv', 'matta', 'lampa'], kat: {
  tapet: { namn: ['Wallpaper', 'Tapet'], val: [{ id: 'standard', namn: ['Cream boards', 'Gräddvita brädor'], pris: 0 }, { id: 'rosa', namn: ['Pink dots', 'Rosa prickar'], pris: 2500 },
    { id: 'bla', namn: ['Blue stripes', 'Blå ränder'], pris: 4000 }, { id: 'gron', namn: ['Mint paws', 'Mintgröna tassar'], pris: 6500 }, { id: 'guld', namn: ['Golden stars', 'Gyllene stjärnor'], pris: 9000 }] },
  golv: { namn: ['Floor', 'Golv'], val: [{ id: 'standard', namn: ['Oak planks', 'Ekplankor'], pris: 0 }, { id: 'ljus', namn: ['Birch', 'Björk'], pris: 3000 },
    { id: 'mork', namn: ['Walnut', 'Valnöt'], pris: 5000 }, { id: 'klinker', namn: ['Terracotta tiles', 'Klinker'], pris: 8000 }, { id: 'rutor', namn: ['Checkered tiles', 'Rutigt kakel'], pris: 12000 }] },
  matta: { namn: ['Rug', 'Matta'], val: [{ id: 'standard', namn: ['Red rug', 'Röd matta'], pris: 0 }, { id: 'bla', namn: ['Blue rug', 'Blå matta'], pris: 1500 },
    { id: 'mossa', namn: ['Leaf rug', 'Lövmatta'], pris: 2500 }, { id: 'randig', namn: ['Rainbow rug', 'Regnbågsmatta'], pris: 4000 }, { id: 'ben', namn: ['Bone rug', 'Benmatta'], pris: 6000 }] },
  lampa: { namn: ['Lamps', 'Lampor'], val: [{ id: 'ingen', namn: ['No lamps', 'Inga lampor'], pris: 0 }, { id: 'lykta', namn: ['Lanterns', 'Lyktor'], pris: 2000 },
    { id: 'klot', namn: ['Paper lamps', 'Papperslampor'], pris: 3500 }, { id: 'slinga', namn: ['String lights', 'Ljusslinga'], pris: 6000 }, { id: 'krona', namn: ['Chandelier', 'Ljuskrona'], pris: 15000 }] },
  // p7: julgranen från Julkorgen (inte i ordning: listas bara för den som äger köpet, kop = köpet som äger valet)
  gran: { namn: ['Christmas tree', 'Julgran'], val: [{ id: 'ingen', namn: ['No tree', 'Ingen gran'], pris: 0 }, { id: 'jul', namn: ['Christmas tree', 'Julgran'], kop: 'julkorg' }] },
} };
// s12: godiskoden till en kompis (utan server, se js/halsning.js). En kod om dagen att skicka. Den som skriver in en kod
// får en godisbit och ser avsändarens bästa stamgäst. Koden gäller i dagar dagar, och högst perDag koder tas emot om dagen.
export const GODISKOD = { dagar: 2, perDag: 5, spara: 12 };
export const HALSNINGAR = [['Woof! A treat for your dogs!', 'Voff! En godisbit till dina hundar!'], ['Greetings from my daycare!', 'Hälsningar från mitt dagis!'],
  ['Come and meet my best regular!', 'Kom och hälsa på min bästa stamgäst!'], ['Have a waggy day!', 'Ha en viftande dag!']];
export const PROMENAD = { sek: 45, fart: 46, var: 1.4, perNiva: 0.25, hundar: 3, saker: { pinne: { mynt: 6, vikt: 5 }, snacka: { mynt: 10, vikt: 4 }, stjarna: { mynt: 25, vikt: 1 } } };

// ---------- köpen ----------
// usd = reservpris innan App Store svarat. kr = ungefärligt pris för statistiken. once = engångsköp.
// Prisstegen (G3): Godispåsen $0.99 … Tassbo allt-i-ett $19.99.
export const KOP = {
  tassbo:   { usd: '$19.99', kr: 199, once: true, namn: ['Tassbo All-in-One', 'Tassbo allt-i-ett'], text: ['The Dog Carer, the Spa Wing, the Wardrobe, 30,000 coins and double coins forever.', 'Hundskötaren, Spa-avdelningen, Garderoben, 30 000 mynt och dubbla mynt för alltid.'], marke: ['Best value', 'Bäst värde'] },
  skotare:  { usd: '$4.99',  kr: 49,  once: true, namn: ['The Dog Carer', 'Hundskötaren'], text: ['A helper who feeds the dogs and takes them out to play all by herself.', 'En medhjälpare som själv matar hundarna och tar ut dem på lek.'], marke: ['Saves time', 'Sparar tid'] },
  spa:      { usd: '$5.99',  kr: 59,  once: true, namn: ['Spa Wing', 'Spa-avdelningen'], text: ['The grooming table and the dog pool right away, and double pay for bathed dogs.', 'Trimbordet och hundpoolen direkt, och dubbel betalning för badade hundar.'] },
  garderob: { usd: '$3.99',  kr: 39,  once: true, namn: ['The Wardrobe', 'Garderoben'], text: ['All 30 bows, collars and sweaters for your dogs.', 'Alla 30 rosetter, halsband och tröjor till hundarna.'] },
  valpkorg: { usd: '$2.99',  kr: 29,  once: true, namn: ['Puppy Basket', 'Valpkorgen'], text: ['2,000 coins, an extra bed and a pink collar.', '2 000 mynt, en extra sovplats och ett rosa halsband.'], marke: ['Starter', 'Start'] },
  kakburk:  { usd: '$2.99',  kr: 29,  namn: ['Biscuit Jar', 'Kakburken'], text: ['5,000 coins for your next build.', '5 000 mynt till nästa bygge.'] },
  godis:    { usd: '$0.99',  kr: 10,  namn: ['Bag of Treats', 'Godispåsen'], text: ['1,500 coins and 10 treats.', '1 500 mynt och 10 godisbitar.'] },
  // p7 (1.0.1): nya köp visas bara när App Store har svarat med köpet (ny: true, plattform.finns), på webben med ?testkop=1.
  // Julkorgen säljs bara under julveckan (tema), men den som äger den ser den alltid i butiken (och kan återställa den).
  // p8: förbrukningsköp som låser upp guldraden i säsongspasset för säsongen som pågår (pass: true)
  sasongspass: { usd: '$2.99', kr: 29, ny: true, pass: true, namn: ['Season Pass', 'Säsongspasset'], text: ['The gold row of this season\'s pass: more coins and treats, a sweater and a scarf. Lasts until the season ends.', 'Guldraden i säsongspasset: mer mynt och godis, en tröja och en halsduk. Gäller säsongen ut.'], marke: ['This season', 'Den här säsongen'] },
  julkorg:  { usd: '$1.99',  kr: 19,  once: true, ny: true, tema: 'jul', namn: ['Christmas Basket', 'Julkorgen'], text: ['A golden Santa hat, a candy cane scarf, a Christmas tree for the lobby and 2,000 coins.', 'En guldtomteluva, en polkagrishalsduk, en julgran i lobbyn och 2 000 mynt.'], marke: ['Christmas', 'Jul'] },
};
export const KOPORDNING = ['tassbo', 'skotare', 'spa', 'garderob', 'valpkorg', 'julkorg', 'sasongspass', 'kakburk', 'godis'];
