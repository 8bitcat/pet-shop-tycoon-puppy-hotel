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

## Koll före inskick 1.0 (2026-12-22)

Provkört med `spel/testa.cjs` (sv 390×844 med notch, de 430×932): guiden, alla menyer och rutor, en hel dag 2 med
drag, kvällen och nivå 10 – «inga fel». `tools/i18n-koll.mjs`: 0 fel på alla 13 översättningar (279 texter).
Servertestet godkänt. Grundreglerna 11–15 (händelse, Game Center, PPO, säsongspass, «vi saknar dig») är bonus efter 1.0.

**Grundreglerna 0–10**
- 0 ✓ 15 språk i spelet och i App Store-texterna (app/appstore-*.md, app/iap-*.json).
- 1 ✓ Egna menyer i Drömgården-stilen (menyer.js, grafik.js), inga systemdialoger.
- 2 ✓ Korta vägar: dra eller tryck hund → station, fem knappar i nedre listen.
- 3 ✓ Musik (3) och 25 effekter med ACE-Step + Stable Audio lokalt (97561c4).
- 4 ✓ Lokala notiser: morgon, bygge klart, stamgäst, gåva, 3 och 7 dagar.
- 5 ✓ Servernotiser från puppyhotel.8bitcat.io (vänner, tack, tillbaka).
- 6 ✓ Målrad överst och Mål-rutan: nästa nivå med siffror och stapel.
- 7 ✓ Sju köp skickas med 1.0 (tabellen ovan).
- 8 ✓ Betygsfrågan efter en 4–5-stjärnig kväll, först när alla rutor är stängda (K26).
- 9 ✓ «Fler spel från 8bitcat» i menyn.
- 10 ✓ stats8.js skickar händelser från första start; App Privacy får Usage Data/Product Interaction.

**K1–K27**
- K1 ✓ Alla knappar via kn() med minst 44×44; hundar och stationer är större. K2 ✓ Prövat med notch och 430×932.
- K3 ✓ Alla ikonknappar har ett ord under sig. K4 ✓ Tyska och finska ryms (två rader vid behov; «Vaatekaa…» kortas i
  nedre listen men ikonen säger det).
- K5 ✓ Toasten ligger under HUD:en (toastY), inga knappar bakom andra. K6 ✓ Bygglistan tonas ut och visar «▼ 2 till».
- K7 ✓ ✕ på alla rutor, «Hoppa över» i guiden. K8 ✓ Paus uppe till vänster under dagen (klockan stannar): Fortsätt,
  Ljud, Musik, Språk, Guide, Meny, Stäng för i dag. Rättat i e75b360.
- K9 ✓ En kö för rutor (koTick). K10 ✓ Kvällsrutan och HUD visar nästa mål. K11 ✓ Låsta stationer säger «Ab Level 3».
- K12 ✓ Nya kläder har «Ta på», nya stationer «Bygg». K13 ✓ Guiden klar på ~18 s, första hjärtat inom ~10 s, snabbspolning
  när ingen hund väntar.
- K14 ✓ Guiden: mata, leka, bada, vänta, kvällen, bygga, gåvan. K15 ✓ Pekar-steg går vidare bara på rätt tryck, fel
  tryck skakar målet.
- K16 ✓ Rutor skalas in och tonas ut. K17 ✓ Hjärtan och mynt flyger till HUD:en; gåvan skakar inte före öppning
  (mindre, till 1.0.1).
- K18 ✓ Ny station: låset faller, pling och puff, kameran åker dit (e75b360). K19 ✓ Hundarna går, äter, leker, plaskar och sover.
- K20 ✓ Rätt station: puff + vibration; fel station blinkar rött (e75b360). K21 ✓ Mätningen från första bygget.
- K22 ✓ Kakburken när mynten inte räcker, Spa vid låst station, godispåsen när godiset är slut.
- K23 ✓ Inga köp i första passet; valpkorgen visas i kvällsrutan efter en bra dag (e75b360).
- K24 ✓ Butiken: prisstege $0.99–19.99, «Top-Preis»/«Am beliebtesten», Återställ köp. K25 ✓ Röda prickar på gåva,
  uppdrag och Bygg.
- K26 ✓ Notisfrågan efter guiden, betygsfrågan efter rutorna. K27 ✓ Fem App Store-bilder med rubrik på 15 språk,
  den första visar dagiset med en hund på väg till badet.

**Kvar till 1.0.1:** gåvan skakar före öppning (K17), egna rasporträtt i hundboken. (Båda gjorda 22 dec: a12, a13.)

## Bygge och inskick 1.0 (2026-12-22)

- Bygge 1 hemma med xtool i WSL (byggkön bygg:313): VALID, inskickskoll 0 fel. Den enda varningen (2.3.8, namnet på
  telefonen) är kollad för hand: hemskärmen visar «Puppy Hotel», som finns i App Store-namnet.
- TestFlight: IN_BETA_TESTING i gruppen Intern, Carl INSTALLED.
- App Store: 5 bilder × 15 språk (6,9"; Apple skalar ner till 6,5"), App Privacy publicerad, gratis i 174 länder
  (inte Kina), 4+, Games/Simulation + Family.
- Inskick 883f1214-8e37-454b-ab9d-21d0fce5b234: 1.0 + alla 7 köp, WAITING_FOR_REVIEW, AFTER_APPROVAL.
- Rekommenderade val: köpens priser = spelets butik; gratis app; inga 6,5"-bilder; ingen granskningsfilm (Notes for
  review förklarar guiden och köpen); rapporten beställd i tornet.

## Första rapporten (2026-12-22)

- Apprapporten med fem flikar ligger i tornet: https://kingensdator.taildec823.ts.net/rapport/pet-shop-tycoon-puppy-hotel/
  (54 förslag: u1–u7, m1–m22, a1–a14, s1–s12, p1–p8). Störst: hundarna i lobbyn står i vägen för varandra (fel hund i
  5 av 10 tryck), «hjälp till» på en station går inte att nå, guidens mörka lager täcker de första belöningarna, och
  bristrutan vid poolen erbjuder bara Kakburken som inte räcker. Inget är byggt än – Carl väljer i rapporten.

## Rapportens förslag (från 22 dec)

Carl bad om alla förslag. Första omgången byggs i ordning, provkörs med `spel/testa.cjs` och går ut som självuppdatering
först när Apple har godkänt 1.0.

- **u1 + m17 (lobbyn):** högst fem hundar som behöver något står i en rad, 58 punkter isär med 56 breda tryckytor som
  aldrig nuddar varandra. De som inte får plats väntar ute, och dörren visar «+3 väntar». En hund med fler behov behåller
  sin plats medan den är på en station, så att den alltid kommer tillbaka dit. Hundar som är klara lägger sig och vilar
  vid väggen bakom raden (utan namn och tryckyta), eftersom de annars hade tagit platserna. Hundskötaren står vid disken
  (x 350) så att han inte skymmer den femte platsen. Testet kollar nivå 10 med tio hundar: högst fem i raden, 0 överlapp.
- **u2 + m18 + a4 (hjälp till):** stationens tryckyta registreras före hundarnas, så att ett tryck på en hund på en
  station hjälper till (glitter, pip, −0,6 s). Är en hund vald eller dras den går trycket till stationen som förut.
  Första gången en hund står på en station visar ett engångstips med hand «Tryck på hunden så blir den klar fortare!».
  Under dagen öppnar ett tryck på en station utan vald hund ingen ruta, bara en lapp, och dagen står still medan
  vilken ruta som helst är öppen (inte bara Paus). Testet trycker på en hund på en station: ingen ruta, tiden kortas.
- **u3 (guidens ruta):** när guiden pekar in i kvällsrutan eller gåvorutan lägger sig guidens ruta ovanför rutan, i
  bandet under notchen (finns det inte plats där, under rutan). Kvällens lista och dag 1–7 syns hela tiden. I Bygg står
  den kvar under målet, eftersom arket börjar högt upp och det inte finns plats ovanför.
- **u4 (lapparna):** lapparna (toasten) ligger alltid nederst, ovanför knapparna, precis som med en ruta öppen. Under
  dagen skymmer de inte bubblorna i lobbyn och på morgonen inte skylten «Dag 2».
- **u5 (morgonen):** prick bara där något nytt väntar: Gåva, Uppdrag, Mål (när nivån är klar), Bygg och Hundar (bara
  tills hundboken öppnats efter Garderob-erbjudandet). Öppna har ingen prick och Butik ingen när erbjudandet har sin egen
  knapp. Erbjudandeknappen heter «Valpkorgen» (köpets namn, så att det matchar butiken) och tiden står i en röd lapp på
  ikonen («68 h»). Stjärnan har ordet «i betyg» efter siffran. Målradens stapel står till vänster om «236/260». Lapparna
  lägger sig ovanför ett tips i stället för över det.
- **u6 + m7 + m21 (kvällsrutan):** en perfekt dag ger fem stjärnor och betyget 5,0 (också överst och i dricksen;
  förut gav humöret 84 betyget 4,2 under «En perfekt dag!»). Raderna är 50 höga så att porträtten inte ligger över
  varandra, och rutans höjd räknas exakt (inget tomt papper under knappen). Erbjudandets underrad bryts på två rader.
  I guiden lyses hela kvällsrutan upp och ramen pulserar runt «Hämta dricks». Guidens text står ovanför rutan (u3)
  och inte under knappen som förslaget sa: under knappen finns inte plats på 390×844 utan att täcka bottenlisten.
  En hund som går hem utan hjärta står som «Nöjd», inte «Glad».
- **u7 (hundboken och Garderoben):** erbjudandets underrad i hundboken bryts på två rader. Hunden i Garderoben ritas
  inte i ×3, eftersom det hade blandat pixelstorlekar (pixelstilen: 1 bildpunkt = 2×2 överallt). I stället finns en egen
  byst (`G.hundByst`): samma framifrånhuvud som porträttet men ritat med 2,5 gånger så många bildpunkter, och bröstet i
  tröjans färg. Den blir 100×120 punkter (förut en hel hund på 64×52), med rosett, halsband och tröja tydliga, och
  tungan går ut och in. Rutan överst i Garderoben blev 16 punkter högre.
- **m1 (välkomsten):** under guidens drag-steg öppnar ett tryck på det upplysta rummet ingen ruta. Ramen runt rummet
  skakar och blir röd en kort stund, och handen börjar om draget från hunden. Testet trycker på matskålarna i första
  steget och kollar att ingen ruta öppnas och att guiden står kvar.
- **m2 + a1 (belöningen ovanpå guiden):** konfettin, glittret, «+N»-mynten, hjärtan och mynt som flyger till räknarna och
  hunden man drar ritas efter guidens nedtoning (och över rutor och skylten). Kvällsrutans stjärnor syns eftersom hela
  rutan är upplyst i guiden (m7). En hund som blir klar på en station hoppar av glädje i 0,6 s innan den går tillbaka, och
  i guiden ritas den hoppande hunden ovanpå det mörka lagret.
- **m4 + a2 (badet):** hunden i karet lyfts efter storlek (små 20, mellan 12, stora 4 punkter), så att huvud och rygg
  syns över skummet. Skummet ligger kvar i vattnet. Efter badet kliver hunden ur och skakar sig på golvet bakom karet
  (inte under kanten) med droppar runt sig, och går sedan därifrån till lobbyn. Dropparna syns också när en hund skakar
  sig i poolen.
- **m9 (gåvan före notisfrågan):** kön för rutor väntar 1,5 s efter att guiden blivit klar (gåvan hämtad), så att
  konfettin och mynten hinner fram innan notisfrågan öppnas.
- **m12 (stamgästerna kommer på sin dag):** dagens nya stamgäster får var sin veckodag i den ordning de hämtas (i
  morgon, i övermorgon, dagen efter …), så guidens Bella, Otto och Kasper får tre olika dagar. Alla stamgäster som har
  sin veckodag kommer, och dagen blir större om det behövs (alltid minst en ny hund också). Förut kom bara två fast tre
  hade samma dag, och Hundboken lovade fel.
- **m13 (fler behov):** en hund som vill fler saker efter den i bubblan har en liten röd lapp «+1», «+2» eller «+3» på
  bubblans hörn (ritad i pixlar i `G.bubblaFler`, ingen text), så att det inte känns som ett fel när den kommer tillbaka
  till lobbyn.
- **m14 (tryck-och-tryck):** guidens första steg säger nu «Dra henne till matskålarna, eller tryck på henne och sedan
  på skålarna.» (på alla 15 språk). Det gamla steget lärde bara ut att dra.
- **m20 (myntbrist som förklaras):** ett grått pris i Bygg öppnar rutan «Det saknas X mynt» (varje gång, och mätningen
  får `pengar_racker_inte`). I rutan visas Kakburken (5 000) bara när den räcker, annars Tassbo allt-i-ett (30 000) om
  den räcker och inte redan är köpt, annars inget köp, bara «Öppna en ny dag». Inga priser är ändrade.

**Andra omgången (22 dec):**

- **s2 (Julveckan på Tassbo, 27 dec–6 jan):** veckoteman ligger i `D.TEMAN` (datum MM-DD i lokal tid, får gå över nyår),
  så att s9 bara lägger till ett tema. Under julen snöar det utanför den öppna dörren (snöig mark och kullar, flingor
  som faller), den stängda dörren har frostigt glas och en julkrans, och en julgran med blinkande slinga och klappar
  står där tavlorna hängde (tavlorna tas ner, granen sorteras med hundarna). Första morgonen öppnas rutan «Julveckan på
  Tassbo» i kön (K9). Tomteluvan och julhalsduken läggs i Garderoben (fliken «Jul») och blir kvar efteråt; de ritas på
  hunden från sidan, i porträttet och i bysten, och mössan ersätter rosetten. Juluppdraget är ett fjärde uppdrag om
  dagen (grön rad) som roterar: ge julgodis, klä en stamgäst i julkläder (godis om man inte har någon stamgäst), låt
  hundar gå hem glada. Julklappen är en egen knapp efter Gåva (med prick) och ett tryck på granen: 300–1 500 mynt och
  ibland godis, störst nyårsafton och sista dagen. Testbart med `?datum=2026-12-28` eller `SPEL.datum('2026-12-28')`.
  Ingen julmusik. Allt ritat i kod med 1 bildpunkt = 2×2 (ikonerna i Garderoben i 2×, inte förstorade).
- **s1 (välkommen tillbaka):** efter minst 3 dagar borta (räknat från senaste sparningen vid kallstart, och från när
  appen gick i bakgrunden när den kommer tillbaka) öppnas «Bella har saknat dig!» först i kön (K9), med den stamgäst som
  har mest vänskap (annars Bella) som byst. 500 mynt och 3 godis med «Hämta». Gåvan sparas i `S.tillbaka` tills den
  hämtas, så den kommer en gång per frånvaro även om appen stängs innan rutan hann visas. Rutan har ingen ✕ (bara
  «Hämta»), som kvällsrutan, så att gåvan inte försvinner av misstag. Mätningen får `tillbaka` och `tillbaka_gava`.
- **p1 (mätningen):** `erbjudande_visat {kop, plats}` skickas nu när raden eller rutan faktiskt ritas (en gång per
  öppnad ruta: bristrutan, Godispåsen slut, kvällsrutan, Hundboken/Garderoben, byggrutan, sista stationen, Valpkorgen
  i snabbraden en gång per session), inte vid trycket. `butik_oppnad` har fältet `plats` (meny, mynt, nav, garderob,
  brist …) i stället för `fran`. Nya händelser: `ny_stamgast`, `vanskap_upp`, `gava`, `uppdrag`, `klader`,
  `garderob_oppnad`, `station_full`, `dag_avbruten`, `notis_fragad`, `tema_start`, `tema_gava`. Testet läser alla
  händelser ur `window.__h8` (inget skickas i test) och kollar att ingen har `fran` kvar.
- **p2 (nytt speltillfälle):** kommer appen tillbaka efter minst 30 minuter i bakgrunden räknas `S.sessioner` upp,
  gränsen «högst en egen ruta per start» nollas och Valpkorgsknappen räknas som visad igen. Händelsen heter
  `ny_session {min, n}`. Kortare pauser än 30 min ändrar ingenting.
- **p3 (bristrutan visar det som räcker, bygger på m20):** rutan får `varfor` från `betala` och byggknappen. Gäller
  det trimbordet eller poolen och de inte är byggda visas Spa-avdelningen. Annars Godispåsen när det saknas högst
  1 500 mynt, Kakburken upp till 5 000 och Tassbo allt-i-ett upp till 30 000 (inget köp över det, eftersom inget räcker).
  Köpets innehåll står under knappen. Kakburkens text blev «5 000 mynt till nästa bygge.» (den gamla lovade en ny
  station, men stationerna kostar mer längre fram). Inga priser ändrade. Beskrivningen av köpet i App Store Connect
  kan stå kvar med den gamla texten. Den rör jag inte medan 1.0 granskas.
- **p4 (Tassbo allt-i-ett i nivårutan):** på nivå 5–8, när hundpoolen eller veterinärhörnan är nästa byggmål (öppnar
  på den här eller nästa nivå och är inte byggd), får nivårutan en rad med Tassbo allt-i-ett («Nästa mål: Hundpool för
  7 000 mynt.» och vad paketet ger). En gång per nivå (`S.tassboNiva`), bara när köp är tillåtna och Tassbo inte är
  köpt. Samma pris. `erbjudande_visat {kop: 'tassbo', plats: 'niva'}` när raden syns.
- **p6 (butikens texter):** Hundskötarens märke «Populärast» blev «Sparar tid» (det fanns inget som visade att den var
  populärast). Fotraden säger nu «Engångsköp, utom Kakburken och Godispåsen som går att köpa flera gånger. Alla
  stationer går också att bygga för mynt.», på två rader, och fotens höjd räknas från radbrytningen så att texten får
  plats på alla språk.

**Tredje omgången (22 dec, animationerna):**

- **m22 + a6 (Hundskötaren går med hunden):** hon står vid disken tills en hungrig eller lekfull hund väntar och rummet
  har plats. Då går hon fram till hunden, och hunden går till rummet i hennes takt (120 i stället för 260 punkter/s) med
  henne bakom sig. När hunden är framme går hon tillbaka till disken och vilar 1,5 s. Tar spelaren hunden först (tryck
  eller drag), blir rummet fullt eller blir det kväll går hon tillbaka direkt. Hon vänder sig åt det håll hon går.
- **a3 (glad hund efter varje rum):** hoppet från a1 fanns men syntes knappt (3 bildpunkter inne i hundens bild). Nu
  hoppar hunden två gånger på 0,6 s, upp till 10 punkter med skuggan kvar på golvet (`G.hund({ luft })` ritar hunden
  utan markskugga), viftar dubbelt så fort och har en hjärtbubbla ovanför. Först sedan går den tillbaka.
- **a5 (kameran glider):** `visaPa` räknar ut målet och kameran glider dit på 0,4 s med mjuk start och inbromsning
  (nivå upp med ny station och när något byggs). Drar spelaren med fingret, rullar med hjulet eller drar en hund mot
  kanten tar det över direkt. Filmat: 0 → 85 punkter på 12 bildrutor i stället för en.
- **a7 (klockan rullar fram):** när kvällen börjar rullar klockan och dagens stapel från där de stod till 17:00 på 1 s
  (mjuk start och inbromsning), solen blir kvällsikonen halvvägs och det orange ljuset tonas in samtidigt
  (`kvallAndel`). Klockan stannar nu på 17:00 i stället för 16:50. Ägarna börjar komma när klockan är framme (1,1 s
  i stället för 0,6 s).
- **a8 (rutorna tonas ut, K16):** en ruta som stängs, eller byts mot en annan, tonas ut och glider ner 12 punkter på
  0,2 s (`M.ritaUt`). Det fungerar för alla sätt att stänga (✕, knappar, `C.modal = null` i koden), eftersom spelet
  märker att rutan försvann. Under uttoningen är rutan bara en bild: dess knappar tas bort och en yta över hela skärmen
  tar trycket, så inget går igenom till dagiset (filmat: tryck på Butik under uttoningen öppnar ingenting). Guiden
  räknar inte ett sådant tryck som fel.
- **a9 (hunden lyfts när man drar):** hunden man drar ritas med fötterna 34 punkter ovanför fingret och gungar lite,
  och en markskugga (efter rasens storlek) ligger på golvet vid fingret. Var hunden släpps räknas fortfarande från
  fingret, så att rummet som lyser är rummet under fingret.
- **a10 (dörren och kvällsljuset):** när dagen öppnas slås dörren upp i två bilder (`G.dorr('glipa')` och `'halv'`,
  bladen 8 och 5 bildpunkter breda och snett sedda, 0,1 s var) innan den står öppen. På kvällen tonas kvällshimlen i
  dörren in samtidigt som det orange ljuset och klockan (a7), på 1 s. Bilderna finns i proof-arket (avsnitt 7).
- **a11 (fest för ny stamgäst):** när ägaren hämtar en hund som blir stamgäst hoppar hunden 0,9 s (a3:s hopp), ett
  hjärtmärke (ikonen, 16 bildpunkter) stiger upp över den med fyra gnistor som snurrar, 18 bitar konfetti flyger och den
  skäller glatt två gånger med ett pling. Ägaren väntar 1 s i stället för 0,5 s innan de går. I kvällsrutan ligger en
  guldplatta som pulserar bakom den nya stamgästens namn, med en gnista i hörnet. Ingen ny text.
- **a12 (gåvan skakar och lyser, K17):** i Dagens gåva står dagens ruta som ett paket (ikonen `gava`) i stället för
  mynten, med en glans bakom (`G.glans`: åtta strålar i gult som vrider sig, 3 bilder/s). Var 1,3:e sekund skakar
  paketet och hoppar till i 0,45 s, tills man trycker Hämta. Övriga dagar visar belöningen som förut.
- **a13 (egna rasporträtt):** varje ras har nu en egen huvudform framifrån (`FRAM` i grafik.js: skallens bredd och höjd,
  mulens bredd, höjd och läge, ögonens storlek): taxen och pudeln lång smal nos, mopsen brett runt huvud med kort nos,
  rynkor och stora ögon, vallhunden spetsigt rävansikte, huskyn brett huvud. Det gäller alla porträtt och bysten i
  Garderoben. Hundbokens flik Raser har ett eget större porträtt (`G.rasPortratt`, 32×32 bildpunkter, huvudet ritat
  med 1,35 gånger så många bildpunkter, inte förstorat, på en bricka med grön kant). En ras man inte träffat visas som
  sin egen siluett med «?», så att man ser vilken form som saknas. Alla raser och varianter finns i proof-arket
  (avsnitt 3).
- **a14 (agility genom tunneln):** hunden på agilitybanan springer ett varv (70 bildpunkter/s, ca 2,9 s): längs
  framkanten åt vänster, upp till tunnelns bortre ände, genom tunneln (där den klipps bort, så att den syns krypa in och
  komma ut genom öppningen), över det röda hindret i en båge 12 bildpunkter hög med skuggan kvar på gräset, och ner
  igen. Den börjar på den punkt av varvet som ligger närmast dess plats, så två hundar springer isär. Stapeln och
  «hjälp till»-ytan följer hunden. Förut sprang den fram och tillbaka på en rad framför hindren.

**Fjärde omgången (22 dec, utbyggnaden):**

- **s4 (övernattning):** när kvällen börjar väljs en eller två stamgäster som är nöjda (inga behov kvar) att sova över,
  bara om sovrummet är byggt, guiden klar och ingen annan redan sover över (högst en natt i taget). Antalet är 1 eller 2
  (slump), högst så många som sovrummet har platser. Ägaren kommer inte på kvällen: hunden springer till sin korg och
  somnar, och kvällsrutan säger «Sover över · betalar i morgon» med beloppet i grått. Vänskap, hjärtan och hundboken
  räknas samma kväll som vanligt. Betalningen är dagens pris + 50 % (`D.NATT`) och väntar i `S.natt` tills datumet har
  bytts (riktigt datum, `idag()`, så att `?datum=` går att prova). Då kommer rutan «Bella har sovit gott!» först i kön på
  morgonen, utan ✕, med «Hämta». Hunden sover i korgen på morgonskärmen tills dess och kommer inte som gäst. Morgonnotisen
  kl. 8.30 säger «Bella har sovit gott – ägaren väntar med betalningen.» i stället för den vanliga. Mätningen får
  `natt_start {n}` och `natt_betald {n, mynt}`.
- **s3 (favoritleksaken):** favoritleksaken (boll, rep, gummianka, tuggben, sparad i hunden sedan 1.0) syns i bubblan när
  hunden vill leka (egna glyfer `lek_rep`, `lek_anka`, `lek_ben`; bollen är den gamla) och på stamgästens kort i
  Hundboken («Älskar bollen» med leksaken ritad, en rad under hjärtana). För att «rätt leksak» ska vara ett val har
  rastgårdens platser var sin leksak (`D.LEKORDNING`, förskjuten ett steg varje speldag), och leksaken ligger på marken
  tills en hund leker med den (`G.leksak`, i stället för de fasta bollarna i stationsbilden). Hunden går till platsen med
  sin egen leksak om den är ledig (även med Hundskötaren). Då syns ett hjärta över den medan den leker, det blir ett
  extra hjärta när leken är klar, och på kvällen räknas besöket som två glada besök för vänskapen (för en ny stamgäst
  börjar räkningen på 2). Ett engångstips pekar på rastgården första gången en hund vill leka efter guiden. Repet är blått
  och vitt så att det inte ser ut som en rosett. Mätningen får `favoritleksak {leksak}`. De gamla texterna «rubber duck»
  och «chew bone» är borttagna ur översättningarna (de användes aldrig).
- **s6 (tricks):** en stamgäst lär sig ett trick vid vänskap 2 och ett till vid vänskap 4 (`D.TRICKVANSKAP`). Vilka två
  beror på hundens id (sitt, ge tass, rulla runt i tur och ordning, `D.TRICKORDNING`), så att olika hundar kan olika
  saker. När ägaren hämtar visar hunden ett trick i 1,5 sekunder (det nya om den lärde sig det samma kväll, annars ett av
  dem den kan) med «Sitt!» i guld bredvid sig, och ägaren väntar tills det är klart. Nya animationer i `G.hund`: `tass`
  (sitter och lyfter framtassen) och `rulla` (magen, ryggen med tassarna i luften, magen). Varje trick ger 8 % mer betalt
  (`BETALNING.trick`). Kortet i Hundboken visar «Trick: Sitt, Ge tass» bredvid hjärtana, och kvällsrutan säger «Nytt
  trick: Ge tass!». Mätningen får `trick {trick}` när ett nytt trick lärs in.
- **s8 (fyra nya raser):** corgi (röd och vit, trefärgad), chihuahua (ljus, choklad), schäfer (svart med tanteckning,
  svart) och bernhardiner (röd och vit, mahogny), så att Hundboken går från 16 till 24. Var och en har egna mått (`HR`),
  egen päls (`hundPals`) och eget huvud framifrån (`FRAM`; stående öron kan nu vara högre, sitta längre ut och luta utåt:
  `orh`, `orx`, `orl`). Alla tolv animationer inklusive tricken ritas av samma skelett. De börjar komma på nivå 4 (corgi),
  6 (chihuahua), 7 (schäfer) och 9 (bernhardiner), så att varje nivå efter 3 har något nytt i Hundboken. Målet «raser» på
  nivå 9 är höjt från 8 till 10, eftersom det nu finns 12 raser att träffa då. På svenska heter rasen «Bernhardiner»
  (det får plats på kortet).
- **s9 (veckoteman efter jul):** Strandveckan, Valpveckan och Regnveckan använder samma system som julveckan (`D.TEMAN`):
  temaruta, en gåva och ett temauppdrag om dagen, egen flik i Garderoben och kläder som blir kvar. De rullar enligt
  `D.TEMARULL`: första veckan börjar 7 januari 2027, sedan kommer en ny temavecka var fjärde vecka (28 dagar) i
  turordningen strand, valp, regn, och varje vecka är 7 dagar. Julveckan (27 dec–6 jan) går alltid före, så en rullande
  vecka som krockar med den visas som jul. Varje tema har en egen rosett och ett eget halsband: nya färger i `D.FARGER`
  (strand turkos, valp rosa, regn gul) med prickar (`monster`), som ritas på hunden, i porträttet och i Garderoben
  (`G.kladIkon`). Gåvorna har egna ikoner (strandboll, valppaket, paraply), och regnveckan har regn utanför dörren.
  Uppdragens, gåvans och Garderobens texter ligger per tema (`texter`), så att julens texter inte syns på sommaren.
  Hundarnas behov viktas efter veckan (`vikt`: strand fler simmare och lekar, valp fler sömniga och hungriga, regn fler
  leriga), så att hundpoolens text «Strandveckor ger fler simmare» stämmer. `temaSett` får nyckeln `strand-2027-01-07`
  (julen behåller `jul-2026`). Gåvorna är 300–900 mynt per dag, lite mindre än julens. Prova med `?datum=2027-01-08`.
  Garderoben har nu en enda flik för temakläderna («Teman» när man har kläder från flera teman, annars temats namn),
  med veckans tema först. Med fyra teman blev annars sju flikar för smala för texten. Temauppdraget räknas bara för
  veckans egna kläder.

**Femte omgången (22 dec, utbyggnaden del 2):**

- **s7 (hundutställning på lördagar):** följer den riktiga kalendern (lördag i telefonens tid, som temaveckorna), inte
  spelets egna veckodagar. Första gången spelet är igång en lördag kommer rutan «Utställning i dag!», och snabbraden får
  knappen «Utställning» (pokal) hela dagen. Man anmäler en stamgäst om dagen. Poängen (`utstPoang`, max 30): kläder
  3 per plagg och +1 om två plagg har samma färg, vänskap 2 per hjärta, päls 4 +3 för bad och +3 för trimbordet den
  senaste veckan (nya fälten `badDag`, `fonDag` på hunden). Tre motståndare slumpas med dagens datum som frö (samma
  för alla anmälningar den dagen). Domaren (ny figur `G.domare`) och prispallen (`G.pall`, `G.utstRing`) ritas i kod.
  Pris 500/300/200/100 mynt + 120/80/50/30 per nivå. Plats 1–3 ger utställningsrosetten (blå med gula prickar, färgen
  `utst`), som bara finns här. Den ligger sist i Garderobens temaflik (en egen flik gjorde fem flikar och klippta
  namn). «Sätt på rosetten» tar av tomteluvan, som annars döljer rosetten. Snabbraden tappar «Mål» när den har fler än
  sex knappar. Mätningen får `utstallning` och `utstallning_hamtad`. Prova med `?datum=2026-12-26`.
- **s10 (kvällspromenaden):** när dagiset har stängt minst en gång under dagen (riktigt datum, `S.dagKlar`) får
  snabbraden knappen «Promenad» (koppel) med prick, och ett engångstips säger «Tre hundar väntar på kvällspromenaden
  längs stranden!». Promenaden går en gång om dagen och tar 45 sekunder (`D.PROMENAD`). Den visas på hela skärmen:
  solnedgång i platta band, hav med solens spegling och skum, och sand som rullar förbi. Spelaren (samma keps och
  förkläde som porträttet, `G.spelare`) går med tre hundar i koppel: stamgästerna med mest vänskap först. Kopplen ritas
  från handen till halsen (`G.hundHals`) och sträcks när hunden springer. Spelaren trycker på pinnar, snäckor och
  sjöstjärnor i sanden. Den närmaste lediga hunden springer dit, nosar (`ata`) och tar saken, och mynten flyger till
  räknaren: 6, 10 och 25 mynt, +25 % per nivå. «Gå hem» avslutar tidigare. Mynten läggs till först när spelaren
  trycker Hämta i slutrutan. Första gången visar en ruta vad man ska göra och handen pekar på en sak. Mätningen får
  `promenad`. Notisen «Tre hundar väntar på kvällspromenaden» är inte inlagd, eftersom notiserna ligger i
  `plattform.js` som Game Center-spåret ändrar just nu. Den får läggas till när det spåret är klart.
- **s10 notisen (22 dec, efter Game Center-sammanslagningen):** har dagiset stängt i dag och promenaden inte gjorts, kommer «Tre hundar väntar på kvällspromenaden längs stranden!» kl. 19 (eller en halvtimme efter att appen lagts undan, aldrig efter 21). Id 607 i `plattform.js`, `lage().promenad = promenadRedo()`.
- **s11 (inredningen):** Bygg får två flikar, «Stationer» och «Inredning», från nivå 4 (Tassbo dagis, `D.INREDNING.niva`),
  och ett engångstips pekar på Bygg. I Inredning finns fyra sorter med fem val var: tapet (gräddvita brädor, rosa
  prickar, blå ränder, mintgröna tassar, gyllene stjärnor), golv (ek, björk, valnöt, klinker, rutigt kakel), matta
  (röd, blå, löv, regnbåge, ben) och lampor (inga, lyktor, papperslampor, ljusslinga som blinkar, ljuskrona). Det första
  valet i varje sort är dagisets eget och gratis. De andra kostar 1 500–15 000 mynt, så att det finns något att lägga
  mynten på också efter Tassbo Grand. Köpt inredning blir kvar och kan bytas fritt (`S.inred`). Tapeten, golvet och
  mattan ritas i lobbyn (`G.lobby`), och golvet också mellan rummen (`G.golv`). Rummens egna golv är som förut.
  Lamporna ritas ovanpå lobbyn (`G.lampor`). Varje val har en provbild i listan (`G.inredProv`). För lite mynt ger
  bristrutan, som för stationerna. Mätningen får `inredning`. På morgonen täcker lappen med dagens gäster mitten av
  väggen, så en del av lamporna och tapeten syns först när dagen börjar.
- **s12 (godis och hälsningar till kompisar):** rapporten tänkte sig servern. Spelet har ingen egen server för detta och
  ingen ny kostnad får tillkomma, så det byggdes utan server med en godiskod. I Kompisar finns «Godis till en kompis»:
  spelaren väljer en av fyra hälsningar och får dagens kod (16 tecken, `XXXX-XXXX-XXXX-XXXX`, `spel/js/halsning.js`).
  Koden bär hälsningen, spelarens kompiskod, nivån och den bästa stamgästen (namn, ras, vänskap och kläder) och har en
  kontrollsumma, så att en felskriven kod nekas. «Dela koden» öppnar delningsrutan (annars kopieras koden). Kompisen
  trycker «Skriv in» under «Har du fått en godiskod?», ser ett kort med stamgästen och hälsningen och får +1 godis.
  Gränser: en kod om dagen att skicka, koden gäller i två dagar, högst fem koder om dagen kan tas emot, samma kod går
  bara en gång och den egna koden nekas. De fem senaste hälsningarna står kvar i listan och kan öppnas igen. Det som
  inte går utan server: koden måste skickas för hand (meddelande, chatt), avsändaren får inget tillbaka och ser inte
  om kompisen tagit emot den, och kompisens stamgäst syns bara som den var när koden gjordes. Mätningen får
  `godis_skickad` och `godis_mottagen`.
- **s5 (Game Center) går ut i 1.0.1 med ett nytt bygge, inte som självuppdatering** (det behöver plugin och entitlement).
  Två topplistor: «Veckans perfekta dagar» (återkommande varje vecka från måndag 28 dec 00:00 svensk tid, räknas i
  `S.pv`) och «Omhändertagna hundar» (`S.tot.hundar`). Tio prestationer (410 p): Öppningsdagen, Första stamgästen,
  Perfekt dag, Tio perfekta dagar, Hundvän (100 hundar), Bubbelexpert (100 bad), Hundhotellet (nivå 5), Hela hundboken,
  Bästa vänner (fem stamgäster med vänskap 5) och Tassbo Grand. Texter på 15 språk i `app/gamecenter.json`, medaljerna
  ritas av `tools/gc-bilder.cjs` (brons/silver/guld efter poäng) och skapas i App Store Connect med
  `asc/asc-gamecenter.mjs allt`. Inloggningen är tyst och sker först när guiden och notisfrågan är klara. Knappen
  «Game Center» i Menyn syns bara när pluginet finns, så självuppdaterade 1.0-spelare ser den inte.
  **Vid inskicket av 1.0.1, i den här ordningen (APPLE-FEL.md):** 1) `node asc/asc-gamecenter.mjs koll` ska ge 0 utan
  bild (alla bilder COMPLETE; fastnad bild: `bild <id> <locale>`). 2) Bygget måste ha entitlementen, och App ID:t
  GAME_CENTER (asc-xtool gör en ny profil). 3) `node asc/asc-gamecenter.mjs version --version 1.0.1` (gameCenterAppVersions)
  innan versionen läggs i ett reviewSubmission, annars 409 BUILD_INDICATES_GAME_CENTER_ENABLED. 4) `asc-app.mjs` gör utkastet.
  5) `node asc/asc-gamecenter.mjs inskick --version 1.0.1` lägger topplistorna och prestationerna i samma inskick.
  6) `asc-app.mjs skicka`. Topplistor och prestationer granskas första gången tillsammans med appversionen.
  Läget 22 dec kl. 19.45: 2 topplistor och 10 prestationer i ASC (PREPARE_FOR_SUBMISSION), 15 språk var, 150 av 150
  prestationsbilder COMPLETE (`koll` exit 0). GAME_CENTER påslagen på App ID:t 17.16, efter att bygge 2 blev VALID.

**Sjätte omgången (22 dec, nya köp):**

- **p7 (Julkorgen, $1.99, engångsköp `julkorg`):** tomteluvan och julhalsduken är redan gratis under julveckan (s2), så
  korgen ger egna julfärgade varianter i stället: guldtomteluvan (`luva:guld`) och polkagrishalsduken (`halsduk:polka`,
  röd och vit), plus en julgran med guldglitter och 2 000 mynt. Plaggen ligger i Garderobens temaflik under julen. Granen
  står kvar i lobbyn efter julen och kan tas bort eller sättas tillbaka i Bygg → Inredning (egen rad «Julgran» sist,
  fliken finns för den som äger korgen även före nivå 4). Korgen säljs bara under julveckan: i julveckans ruta, vid
  julklappen och i butiken. Efteråt syns den i butiken bara för den som äger den, och den kommer tillbaka med Återställ köp.
  Nya köp visas först när App Store har svarat med dem (`P.finns`, `ny: true` i `D.KOP`), så att självuppdateringen kan gå
  ut innan Apple har godkänt köpet. På webben syns de med `?testkop=1`. I ASC: READY_TO_SUBMIT med 15 språk, $1.99,
  174 länder utan Kina och en egen granskningsbild (`tools/storebilder.cjs iap julkorg`), skapad med
  `asc-iap.mjs allt julkorg`, som bara rör de köp som nämns. **Inskicket:** granskaren hittar korgen bara 27 dec–6 jan
  (Review Note säger det). Skickas 1.0.1 in efter 6 januari tas korgen inte med, utan väntar till nästa jul.
- **p8 (Säsongspasset, $2.99, förbrukningsbart köp `sasongspass`):** Apple tillåter inte ett engångsköp som slutar gälla,
  och en prenumeration är för tung för ett pass på en månad. Därför är passet ett förbrukningsbart köp som gäller den
  pågående säsongen. En säsong är 28 dagar och börjar med temaveckan (strand, valp, regn i tur och ordning). Säsongerna
  ligger kant i kant från 7 januari 2027, så passet går alltid att köpa och granska från det datumet. Passet har en
  gratisrad och en guldrad med 8 steg var: mynt, godis och säsongens tröja och halsduk (nya temaplagg i Garderoben).
  Spelaren tjänar tassar: 1 för varje glad hund, 3 för ett uppdrag (5 för ett temauppdrag) och 2 för dagens gåva. Varje
  belöning syns innan köpet och inget är slumpat. Det som har nåtts men inte hämtats när säsongen slutar hämtas åt
  spelaren. Köps passet utan säsong, eller en gång till samma säsong, sparas köpet till nästa säsong, så inget köp går
  förlorat. Guldraden visas bara när den går att köpa eller redan är köpt. Passet nås via «Pass» i snabbraden, via
  temagåvan under temaveckan och i butiken. Det är förbrukningsbart och kommer därför inte tillbaka med Återställ köp,
  vilket är Apples standard för den typen. I ASC står det READY_TO_SUBMIT med 15 språk, $2.99, 174 länder utan Kina och
  en egen granskningsbild (`tools/storebilder.cjs iap pass`), skapat med `asc-iap.mjs allt sasongspass`.
  **Inskicket:** före 7 januari 2027 finns inget pass i spelet. Skickas 1.0.1 in före dess säger Review Note att
  enhetens datum ska vara 7 januari 2027 eller senare, annars väntar passet till nästa version.
- **Fix för granskningen (p7, p8), ersätter «Inskicket» ovan:** ingen granskare byter datum, och 1.0.1 kan granskas före
  27 dec. Julkorgen säljs därför hela december till och med 6 januari (i butiken, och under julveckan också i rutan och
  vid julklappen). Julveckans gratisdelar är oförändrade. Säsongerna räknas nu bakåt också i 28-dagarsblock, så att
  varje datum ligger i en säsong och passet alltid går att köpa. Det passar temasystemet utan nya plagg: blocket
  10 dec–6 jan är regnsäsongen (ordningen strand, valp, regn baklänges), och förhandsvisningen visar regntröjan och
  regnhalsduken. Temaveckorna börjar fortfarande 7 januari 2027. Review Notes för de två köpen är utbytta med
  `asc-iap.mjs notnya julkorg sasongspass` (rör bara de nämnda köpen). Datumraden är borta, och noterna säger var köpen
  finns: «Shop» → «Christmas Basket», «Pass» i översta raden → «Unlock the gold row» eller «Shop» → «Season Pass».

**Byggen under granskningen av 1.0 (22 dec):** 1.0 står WAITING_FOR_REVIEW med bygge 1 och rörs inte.
- Bygge 3 (job-000432): VALID, IN_BETA_TESTING, Carl INSTALLED. Innehåller 49 av 54 förslag (allt utom s5, p5, p7, p8).
- Bygge 4 (job-000434): Game Center (s5) och notisen för kvällspromenaden (s10), bara för TestFlight.
- Bygge 5 (job-000454): Julkorgen (p7) och Säsongspasset (p8), VALID, IN_BETA_TESTING, Carl INSTALLED. Köpen READY_TO_SUBMIT.
- Väntar på att 1.0 godkänns: självuppdateringen 1.0.1 (`tools/slapp.mjs`), 1.0.1 med Game Center som nytt bygge och inskick,
  julkorgen (p7) och säsongspasset (p8) som nya köp, PPO och framhävda köp (p5), Kakburkens nya beskrivning, och
  julveckans In-App Event (s2).

**Omritningen med Opus 5.6 (23 dec, grenen `omritning`):** all grafik i `spel/js/grafik.js` är omritad i Drömgården-stilen.
Före och efter: https://kingensdator.taildec823.ts.net/rapport/pet-shop-tycoon-puppy-hotel-omritning/
- Hundarna har fått valpproportioner (större huvud och ögon, kortare ben). Samma mått och fotlinje som förut.
- Skylten är mörkare trä så att den ljusa texten går att läsa, och bakom den ligger takpannor i stället för en platt brun yta.
- Rummens namn sitter på träskyltar. Färgerna i garderoben visas som rosett, halsband eller tröja i stället för rutor.
- Långa lappar («Nytt i Garderoben …») får mindre text och klipps inte. Snabbraden har mindre text vid sex knappar.
- Typsnittet: 5, 2, B och Z är omritade (`tools/femman.py`, körd en gång). Kör den inte igen på samma fil.
- Rita om något: ändra i `tools/omrit/N-*.js` och kör `CRLF=1 node tools/omrit/splitsa.mjs`. Hundarna ändras direkt i
  `grafik.js`. Titta utan webbläsare med `node tools/omrit/titta.mjs`.
- Bygge 6 av 1.0 (job-000462): VALID, IN_BETA_TESTING, Carl INSTALLED. Inskicket (bygge 1) rörs inte.
- Butiksbilderna är omtagna på 15 språk, med rubriken «Tolv raser» i stället för åtta. De laddas upp med nästa version.

**1.0.1 inskickad (23 dec 13:16):** bygge 8, inskick `8cb2b94d-2f57-4a4c-a2c7-4322dc179aed`, AFTER_APPROVAL.
- Med i inskicket: versionen, köpen `julkorg` och `sasongspass`, 2 topplistor och 10 medaljer.
- AI-ljudet är avstängt, eftersom inget godkännande från Carl finns. Självuppdatering 1.0.2 och bygge 8 har 0 ljudfiler.
  Spelet är utan musik tills han har godkänt låtarna. Butikstexterna lovar inte längre ukulele och gitarr.
- Namnet behålls (spelet står inte i NAMNVAL.md). Inga priser på köp som är ute är ändrade.
- `ios-linux/bygg.sh --bygge <nr> --fortsatt` fortsätter från signeringen när Apples kvot tar slut mitt i ett bygge.

## Balansen (24 dec, grenen `balans`, inte släppt)

Mätt med balansagenten (`adaptrar/petshoptycoonpuppyhotel.mjs`), 3 pass om dagen, 3 frön. Före = master 838f654.

| Vad | Före | Efter |
|---|---|---|
| Allt upplåst | dag 5 | dag 23–24 |
| Nio av tio köp kommer inom | 7,6 min | 3,8 min |
| Något nytt, dag 1–14 | 6 av 14 dagar | 14 av 14 dagar |
| Köparen (Tassbo allt-i-ett) mot gratisspelaren | 2,2 gånger fortare | 1,2 gånger |
| Olika erbjudanden i samma pass | upp till 3, sju visningar | 1 |

- **Bara nya spelare får de nya reglerna** (`S.regler` 2). En sparfil från före balansen får `regler` 1 och behåller sina mål,
  byggtider, klädkrav och hundar per dag. Den som är mitt i guiden räknas som ny. Allt i sparfilen finns kvar.
- **Förbättringarna** (Bygg → Förbättra, `FORB` i data.js): lobbyn och varje byggd station förbättras i steg, 210 steg totalt.
  Varje steg ger 1 % mer betalt av alla hundar. Fem steg ger en stjärna på skylten. De finns för alla spelare.
  Därför har gamla spelare något att lägga mynten på efter nivå 10.
- **Målen per nivå** är högre och varje nivå från 2 kräver förbättringar (`REGLER2.mal`). Alla mål på nivån måste vara klara.
- **Byggtider:** agilitybanan 5 och 45 min, poolen 45 min och 2 h, veterinärhörnan 2 och 6 h.
- **Kläderna** låses upp jämnt över två veckor (`REGLER2.klader`), så att dag 7–14 alltid ger något.
- **Hundar per dag:** högst två fler än nivån ger. Har fler stamgäster samma veckodag turas de om. Förut växte dagen utan gräns.
- **Erbjudanden:** högst ett per spelpass (`erbjTa`). Hundskötaren, Spavingen och Garderoben turas om, var tredje pass var, och
  hundskötaren visas en kväll i passet i stället för varje kväll. Butiken och «Det saknas mynt» är svar på spelaren och räknas inte.
- **Dagens gåva** backar inte längre efter en missad dag.
- **Priset i pengar** («5 000 mynt = pris») står överst i Bygg, Förbättra och Inredning när köp visas.
- Inget pris och inget innehåll i köpen är ändrat. Nya texter finns på alla 15 språk.
- **Tre krav är inte aktuella:** spelet säljer inget sätt att hoppa över väntan, och köpta mynt är samma mynt som man tjänar.
- Prov: `node spel/testa.cjs` (sv, de och 430×932) är utan fel, liksom i18n-koll och kopkollen. Sparfil från dag 4 i dagens version laddad i
  webbläsaren: nivå, mynt, hundar och mål är oförändrade. Tio minuter spelade med riktiga tryck: nivå 2 efter 1,1 min, nivå 3 efter 7,2 min.
- Kravet (`node krav.mjs petshoptycoonpuppyhotel`): I BALANS, 20 av 23 mål klaras (mätt 2026-12-24 11:51 UTC). De tre övriga är inte aktuella.
