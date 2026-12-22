# Pet Shop Tycoon: Puppy Hotel – beslut

Carl släppte konceptet till produktion 22 dec 2026 och bad om rekommenderade val utan frågor. Varje val står här
med en rad om varför.

## Plan (22 dec)

- **Motorn kommer från Horse Stable: Pixel Ranch.** Det är vårt senaste djurskötselspel i Drömgården-stilen och är
  redan inskickat. Byggkedjan (WSL/xtool), App Store-verktygen, servern, köpen, notiserna, statistiken, «Fler spel»,
  betygsfrågan och självuppdateringen följer med. Själva spelet (spel.js, menyer.js, data.js, grafik.js) är nyskrivet
  för ett hunddagis, med egna figurer och namn, så att det inte blir en kopia (Apple 4.3).
- **Namnet är reserverat i App Store Connect:** «Pet Shop Tycoon: Puppy Hotel», bundle
  `io.eightbitcat.petshoptycoonpuppyhotel`, App ID L332ZTH762, Apple ID 6850639732. App Privacy «samlar inte in data»
  är publicerat, och statistiken läggs till före inskicket.
- **Spelidén:** dagiset Tassbo i ett gammalt stall. Hundarna kommer genom dörren på morgonen och visar sitt behov
  i en bubbla. Spelaren drar hunden (eller trycker på hunden och sedan på stationen) till matskålar, rastgård,
  badkar, sovrum, trimbord, agilitybana, pool och veterinärhörna. På kvällen hämtar ägarna hundarna och betalar mer för
  glada hundar. En hund som går hem glad blir stamgäst och kommer tillbaka på sin egen veckodag. Vänskapen med
  stamgästerna låser upp kläder.
- **8 raser i 1.0** (tax, mops, golden, beagle, västgötaspets, pudel, dalmatiner, husky), två färger var. Fler raser
  kan komma som självuppdatering.
- **Veckans tema (strandvecka, valpvecka) väntar till 1.1.** Det kräver nytt innehåll i grafiken och skulle försena
  inskicket. Pool-texten nämner strandveckor redan nu.
- **10 nivåer** från «Gamla stallet» till «Tassbo Grand», med tre mål var (K10).
- **Guiden (1c, K14, K15):** Bella till matskålarna, Otto till rastgården, Kasper till badkaret, vänta på kvällen,
  hämta dricksen, bygg en matskål till och hämta dagens gåva. Spelaren gör varje steg. Resten av skärmen är nedtonad,
  och «Hoppa över» finns i rutan. Guiden kan startas igen från menyn.
- **Pausen (K8):** under dagen sitter Paus uppe till höger och stoppar klockan. «Stäng för i dag» hoppar till kvällen.
- **Ingen väntan (K13):** när ingen hund väntar i lobbyn går klockan 3–4 gånger fortare, och på kvällen finns
  «Snabbare».

## Köpen (betalplanen, G3)

| Köp | Pris | Innehåll | Var spelaren möter det |
|---|---|---|---|
| Tassbo allt-i-ett | $19.99 | Hundskötaren, Spa, Garderoben, 30 000 mynt, dubbla mynt | Butiken (Bäst värde) |
| Hundskötaren | $4.99 | Matar och tar ut hundar på lek själv | Kvällen när tre hundar väntat samtidigt |
| Spa-avdelningen | $5.99 | Trimbord + pool direkt, dubbelt betalt för badade | Låsta trimbordet/poolen, Bygg |
| Garderoben | $3.99 | Alla 30 kläder | Hundboken när en stamgäst nått vänskap 3, låst färg |
| Valpkorgen | $2.99 | 2 000 mynt, extra sovplats, rosa halsband | Startpaket i 72 h efter en bra dag, från pass 3 (K23) |
| Kakburken | $2.99 | 5 000 mynt | När mynten inte räcker (K22) |
| Godispåsen | $0.99 | 1 500 mynt + 10 godis | När godiset är slut |

- **Godispåsen ($0.99) lades till** så att prisstegen börjar lågt (G3), och **Tassbo allt-i-ett höjdes till $19.99**
  med 30 000 mynt så att toppen är tydligt mest värd.
- Inga köpknappar under första passet (K23). Allt i spelet går också att nå med mynt, utom kläderna i Garderoben, som
  annars kommer med vänskap.

## Ljud och musik

- Tre slingor (morgon, dag, kväll) och 25 effekter görs med ACE-Step och Stable Audio i GPU-kön (gpu:98). Saknas en
  fil spelas ett syntljud, så spelet låter alltid något.
