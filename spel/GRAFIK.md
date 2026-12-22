# Grafiken i Pet Shop Tycoon: Puppy Hotel – kontraktet mellan grafik.js och spel.js

Stilen är **Drömgården-stilen** (KONCEPT.md: pixel). Läs först `C:\Users\palss\.claude\rules\pixelstil.md` och
`D:\GamesProjects\grafikstilar\dromgarden\README.md`, och titta på bilderna i
`D:\GamesProjects\grafikstilar\dromgarden\bilder\` (1-oversikt, 3-figurer, 4-djur, 6-byggnader, 7-mark, 8-ui).
Förlagor i kod: `D:\GamesProjects\dromgarden-app\src\husdjur.js` och `djur.js` (hundar, katter, kor: kroppsform, ben,
gång), `figur.js` (bonden: människor), `ark\byggnader.js` (röda brädor och vita knutar), `ark\ui.js` (pergament, band,
knappar, ikoner). Kopiera ritfunktionerna, inte motorlayouten.

**Användargränssnittet finns redan** i den nuvarande `js/grafik.js` (kopierad från Horse Stable, samma stil):
`panel, rundKnapp, knapp, flik, prick, matare, bricka, skylt, hand, konfetti, smaMynt, hjartaLiten, puff, byggplats,
tomt, gras, buske, blommor, trad, mini, ikon` och hjälparna överst. Behåll dem (byt ikonerna enligt listan nedan) och
ta bort allt som handlar om hästar, stallet, hinderbanan och ryttaren.

Allt ritas i kod med `window.ARK` (`js/kit.js`: `ARK.Pix`, `ARK.PAL`, `P.kontur()`, `P.skugga()`, `ARK.hash`, `ARK.rng`).
**1 bildpunkt (bp) = 2×2 CSS-pixlar överallt.** En ruta = 16 bp = 32 CSS-px. Inga gradienter, ingen utjämning, ingen
text i grafiken, sel-out-kontur (aldrig svart), varma skuggor `rgba(30,26,20,.26)`, gräddvitt `#fff8ec`, ljus uppifrån
vänster, markskugga under allt som står på golvet. Skärmen är 390 CSS-px = 195 bp bred.

Konceptets palett: `#3a2420` (kontur), `#a8714e` (trä), `#fdeed8` (grädde), `#6fae6a` (gräs), `#e88a6a` (stallets
röda). Innehållets id:n (raser, stationer, kläder, färger, köp) står i `js/data.js`.

**Det viktigaste är hundarna** (KONCEPT.md: «Tolv hundraser med egen siluett … som viftar, skakar av sig vatten och
somnar»; 1.0 har åtta). De ska vara söta och kännas igen direkt på siluetten: stort huvud, stort mörkt öga med vit
glimt, nos med svart nostryffel, öron som rör sig, svans som viftar tydligt. Mjuka rundade former.

## Hundarna

Hunden ses från sidan och tittar åt **höger** (spelet speglar själv för vänster). Alla hundar ritas i samma canvas,
**32×26 bp**, med fötterna på nedersta raden (y = 25) och mitten på x = 16, så att spelet kan placera dem utan att
känna till rasen. Markskuggan ritas av hundfunktionen (platt ellips under fötterna).

| ras (`o.ras`) | storlek | kännetecken | v 0 | v 1 |
|---|---|---|---|---|
| `tax` | liten, ca 24×13: lång låg kropp, korta ben | hängande öron, lång nos | rödbrun | svart med tanteckning (bruna ögonbryn, bröst, tassar) |
| `mops` | liten, ca 16×14: knubbig, rund | platt nos med svart mask, rullad svans, små vikta öron, stora ögon | ljus (beige) med svart mask | helsvart (glans i blåbrunt) |
| `golden` | stor, ca 28×21 | fjäderhårig svans och bröst, hängöron, vänlig | guldgul | krämvit |
| `beagle` | mellan, ca 22×16 | långa hängöron, svans med vit spets | trefärgad: vit, brun, svart sadel | citron och vit |
| `vallhund` | mellan, ca 22×15 (västgötaspets) | låg och lång, spetsiga stående öron, kort svans | gråsobel | rödsobel |
| `pudel` | mellan, ca 20×18 | lockiga pompoms (huvud, bröst, svanstofs, vid tassarna), smal nos | vit | aprikos |
| `dalmatiner` | stor, ca 27×20 | slank, vit med prickar, hängöron | svarta prickar | bruna prickar |
| `husky` | stor, ca 27×21 | stående öron, ansiktsmask, ljusblå ögon, svans i båge över ryggen | grå och vit | röd och vit |

| Funktion | Vad |
|---|---|
| `G.hund(o)` | `o = { ras, v, anim, fi, halsband, rosett, troja, smutsig, vat }`. `halsband`, `rosett`, `troja`: hex-färg eller null (färgerna i `data.js` FARGER). Rosetten sitter vid ena örat, tröjan täcker bålen, halsbandet är 1 bp brett med en gul bricka. `smutsig`: lerfläckar på pälsen. `vat`: pälsen mörkare och tillplattad med droppar. Animationerna: `'idle'` (fi 0–3: andas, svansen viftar, blinkar på fi 3), `'walk'` (fi 0–3 gångcykel), `'glad'` (fi 0–3: litet hopp, svansen viftar fort, tungan ute), `'sitt'` (fi 0–1: sitter och väntar, svansen sveper golvet), `'ata'` (fi 0–1: huvudet nere i skålen, skålen ritas av stationen), `'sova'` (fi 0–1: ligger ihoprullad med slutna ögon, andas), `'skaka'` (fi 0–3: skakar av sig vatten, pälsen står ut, droppar flyger), `'leka'` (fi 0–3: lekbugning och hopp efter bollen), `'springa'` (fi 0–3: snabb galopp, utsträckt), `'simma'` (fi 0–1: bara huvud, rygg och svans ovanför vattenlinjen vid y = 20; resten ritas inte). |
| `G.hundPortratt(o)` | 24×24 porträtt till listor: huvud och hals snett framifrån på en rund pergamentbricka, med rosett och halsband om de är satta. `o = { ras, v, rosett, halsband, okand }`. `okand` = siluett i mörkt pergament (ras som inte finns i hundboken än). |
| `G.hundSkugga(b)` | platt ellipsskugga b bp bred, 3 bp hög |

## Dagiset (det ombyggda röda stallet, sett snett ovanifrån)

| Funktion | Vad |
|---|---|
| `G.vagg(b)` | stallets bakvägg överst, b×28 bp: röda brädor (`#e88a6a`-ramp) med vita knutar, två små fönster med spröjs och ljus, en rund skylt i mitten med en tass (ingen text), takfot i mörkare rött ovanför |
| `G.golv(x, y)` | 16×16 trägolv (varma breda plankor i `#a8714e`-rampen, fogar, kvistar ibland via `ARK.hash(x, y)`), sömlöst |
| `G.lobby(b)` | receptionen, b×64 bp (b = 187): trägolv med en rund matta, till vänster en dubbeldörr i en vit karm (öppningen 22×32 bp, x 4–26, y 4–36) och till höger en disk i trä (ca 44×26) med en ringklocka och en burk med hundkex. Hundarna står på linjen y = 58. Dörren själv ritas av `G.dorr`. |
| `G.dorr(lage)` | dörren i lobbyns öppning, 22×32: `'stangd'` (två dörrblad i rött med vita kryssreglar och ett fönster), `'oppen'` (bladen uppslagna utåt, ljus utifrån och gräs syns), `'kvall'` (öppen med gul kvällssol utanför) |
| `G.spjalor(b)` | det lilla staketet mellan stationerna: vitmålade spjälor, b×6 bp (används som skiljelinje mellan raderna) |

## Stationerna

Varje station är ett «rum» i dagiset: **92×52 bp**, golv, ett lågt vitt staket runtom (öppning nedtill mitt), och
utrustning för `n` platser (1 … `max` i `data.js` STATIONER). Spelet ställer hundarna på platserna.
`G.platser(id, n)` ger platsernas fotpunkter `[[x, y], …]` i stationens canvas; använd **x = round((i + 0.5) × 92 / n),
y = 44** för alla stationer utom `pool` (y = 40) och `sov` (y = 42), om inget annat behövs. Det som ska ligga framför
hunden (badkarets framkant, poolens vatten, korgens framkant) ritas i `G.stationFram(id, n, fi)` i samma storlek, med
resten genomskinligt. `fi` 0–3 för det som rör sig.

| `id` | Vad |
|---|---|
| `mat` | linoleum i rutor, en matskål per plats (röd, blå, grön), en säck hundmat i hörnet. Fram: inget. |
| `rast` | gräs i stället för golv, en liten buske och ett träd i hörnet, en boll per plats som ligger på marken, en vattenskål. Fram: inget. |
| `bad` | kakel i ljusblått, ett träbadkar per plats med skum och bubblor (fi: bubblorna rör sig), en hylla med schampo, en handduk. Fram: badkarets framkant så att bara hundens huvud och rygg syns. |
| `sov` | mjuk matta, en flätad sovkorg per plats med kudde, en månlampa på väggen. Fram: korgens framkant. |
| `fon` | ett trimbord per plats (grått med gummimatta), en fön på stativ som blåser (fi: luftlinjer), en låda med rosetter. Fram: inget. |
| `agility` | gräs, en randig tunnel, ett hopphinder i rött och vitt och slalompinnar. Fram: inget. |
| `pool` | kakel runt en blå pool formad som ett hundben, med vågor (fi 0–3) och en badring. Fram: vattnet (genomskinligt blått med vågkant) från y = 40 och nedåt. |
| `vet` | ljust golv, en brits med madrass, ett skåp med rött kors, en våg. Fram: inget. |

| Funktion | Vad |
|---|---|
| `G.station(id, n, fi)` | stationen med `n` platser (se ovan) |
| `G.stationFram(id, n, fi)` | framdelen (eller en tom canvas) |
| `G.platser(id, n)` | fotpunkterna |
| `G.stationLast(id)` | 92×52: samma rum i grått och tomt, med en stor hänglåsskylt i mitten (låst station). Används också när stationen inte är byggd än men går att bygga: `G.stationTom(id)` = 92×52 tomt golv med en träskylt med stationens ikon (`st_<id>`) och en hög brädor. |
| `G.byggplats(b, h, fi)` | (finns) byggställning med dammoln, används över en station som byggs |

## Människorna

| Funktion | Vad |
|---|---|
| `G.agare(v, anim, fi)` | hundägaren som hämtar på kvällen, ca 14×30 bp i en canvas 18×32 med fötterna på nedersta raden, tittar åt höger. `v` 0–7 ger olika hår, hudton och kläder (jacka, mössa, ryggsäck). `anim`: `'walk'` (fi 0–3), `'vinka'` (fi 0–1: armen upp), `'stå'` (fi 0). Förlaga: bonden i `figur.js`. |
| `G.skotare(anim, fi)` | Hundskötaren (köpet): ung kvinna i grönt förkläde med en matskål, samma mått och animationer som ägaren. |
| `G.agarePortratt()` | 24×24 porträtt av spelarens figur (den som driver Tassbo, guidens figur): glad person med rödbrun keps och grönt förkläde med en tass på, på pergamentbricka. |

## Små saker i dagiset

| Funktion | Vad |
|---|---|
| `G.bubbla(namn, arg)` | pratbubbla 18×18 (gräddvit, spets nertill) med en bild 10×10: `mat` (skål med mat), `lek` (boll), `bad` (tvålbubblor), `sov` (måne), `fon` (fön), `spring` (hopphinder), `sim` (badring), `vet` (plåster), `hjarta`, `utrop`, `las`, `godis` (hundkex). `arg` = true: kanten röd och spetsen skakar inte (spelet skakar själv). |
| `G.skum(fi)` | 24×10 skumbubblor ovanpå en hund i badet (fi 0–3) |
| `G.droppar(fi)` | 24×14 vattendroppar som flyger när hunden skakar sig (fi 0–3) |
| `G.zzz(fi)` | 10×12 sovande z (fi 0–3 stiger) |
| `G.boll(fi)` | 6×6 boll (fi 0–3 snurrar) |
| `G.luft(fi)` | 14×10 luftlinjer från fönen (fi 0–3) |
| `G.godisBen()` | 10×6 hundkex format som ett ben |
| `G.tassavtryck()` | 5×5 tassavtryck (spår på golvet) |
| `G.ring(b)` | ring på golvet runt en vald hund: gul oval b bp bred, 5 bp hög, bara kanten |

## Gränssnittet (Drömgårdens pergament och trä)

Finns redan (behåll): `panel(w, h, typ)` med `'papper' 'tra' 'mork' 'gron'`, `rundKnapp`, `knapp`, `flik`, `prick`,
`matare`, `bricka`, `skylt`, `hand`, `konfetti`, `smaMynt`, `hjartaLiten`, `puff`, `mini` (9×9: `hjarta stjarna tass
mynt klocka`).

`G.ikon(namn)`: 16×16 ikon med sel-out. Namn: `mynt stjarna hjarta meny stang ok las gava uppdrag bok kompisar butik
bygg hund garderob klocka ljud musik notis sprak guide fler dela betyg aterstall info plus pil skjut tass dorr sol kvall
godis halsband rosett troja skal` och stationerna `st_mat st_rast st_bad st_sov st_fon st_agility st_pool st_vet`, samt
köpen `kop_tassbo kop_skotare kop_spa kop_garderob kop_valpkorg kop_kakburk kop_godis`. Exportera `G.ikonNamn` (listan).

`G.appikon()`: 64×64 bp. En valp (golden eller beagle) med stort huvud, glada ögon och en rosa rosett, som tittar fram
ur det röda stallets dörr, varm grön och gräddig bakgrund, ett hjärta i hörnet. Ingen text. Förstoras ×16 till
1024×1024 RGB utan alfa.

## Bevis

Rita alla bilder på arksidan `spel/ark.html` (bp ×2 på grön bakgrund, sektioner: hundarna × raser × varianter,
animationerna, porträtten, kläderna, stationerna med 1 … max platser och hundar på platserna, lobbyn och dörren,
människorna, små saker, ikonerna, UI, appikonen). `node tools/ark.cjs` tar skärmbilder `spel/bilder/ark*.png`. Jämför
sida vid sida med Drömgårdens `4-djur.png` och `8-ui.png`.
