# Pet Shop Tycoon: Puppy Hotel

*Djurhotell och hunddagis (sköta gästhundar)* · koncept k-202612221008-2 från Studions konceptfabrik, släppt i produktion av Carl 2026-12-22 11:57:36

> Driv ett mysigt hunddagis där varje gästhund har namn, humör och favoritleksak och kommer tillbaka som stamgäst om den trivs.

I en liten kuststad har du öppnat Tassbo, ett hunddagis i ett gammalt stall. Matte och husse lämnar sina hundar på morgonen, och du matar, rastar, badar och leker med dem tills de hämtas på kvällen. Glada hundar blir stamgäster, och deras ägare tipsar grannarna.

## Namn och sökord
Undertitel: **Puppy care & dog grooming**. Hette tidigare Pet Hotel: Dog Daycare. «Pet Shop Tycoon: Puppy Hotel» innehåller sökordet «pet shop»: de tio första träffarna i App Store har 1,4 mn betyg tillsammans, och 1 av dem har över 100 000. Det ger 55 poäng, mot 48 för «Pet Hotel: Dog Daycare».

Sökord: pet hotel, dog daycare, dog game, puppy, pet care, dog grooming, pet shop

## Grafikstilen (jämförelse, 1–5)
- pixel: genre 4, målgrupp 4, sticker ut 5, bygga 5 = **18** – Tolv hundraser med egen siluett, små animationer som viftning, skakning och sömn, och behovsikoner i pratbubblor passar kit.js och Drömgården-stilens varma, myshåriga känsla, och ingen i topp 10 ser ut så.
- vektor/platt: genre 4, målgrupp 4, sticker ut 3, bygga 4 = **15** – Platt tecknad stil passar en söt skötselsimulator och går snabbt att bygga, men den ligger nära Pet Shop Story och mobilspelens vanliga tecknade utseende och får svårt att synas i listan.
- low poly: genre 4, målgrupp 4, sticker ut 2, bygga 2 = **12** – 3D-känslan motsvarar vad Pet World, Pet Shop Journey och Vet Salon redan visar, så spelet smälter in, och tolv animerade hundraser plus stall och stationer i Blender kräver mycket arbete per modell.

## Så spelas det
- Morgon: tre hundar lämnas i receptionen och var och en visar ett behov i en bubbla
- Du drar Bella till matskålen och Otto till rastgården
- Smutsiga Kasper ska badas, föns och få en rosett
- Behoven fylls, hundarna leker och hjärtan stiger
- Kväll: ägarna hämtar och betalar efter hur glad hunden är
- Du köper ett nytt sovrum eller en agilitybana för morgondagens fler gäster

## Kärnloop
- Hundar kommer med behov
- Dra hunden till rätt station
- Hunden blir glad och ger hjärtan
- Kvällsbetalning och utbyggnad

## Huvudskärmen (skiss)
```
$ 3 250   * 4,6   DAG 12
[RECEPTION] <- hund kommer
   |
[RASTGÅRD]   [BADKAR]
  hund  hund    tvål
[MATSKÅL]   [SOVRUM x4]
  Bella: hungrig!
  Otto:  vill leka
[====== ] Stamgäster 7/10
--------------------------
[BYGG] [HUNDAR] [BUTIK]
```

## Progression
Tio stjärnnivåer låser upp stationer (badkar, fön, agilitybana, pool, veterinärhörna, kattrummet) och fler hundraser. Hundboken samlar alla raser och stamgäster med deras vänskapsnivå, och nästa ras och station syns gråa i boken och i byggmenyn.

## Skäl att komma tillbaka
- Stamgästerna har dagar då de kommer, och du vill inte missa Bella på tisdag
- Hundboken med raser och vänskapsnivåer ska fyllas
- Veckans tema (strandvecka, valpvecka) ger unika rosetter och halsband

## Notiser
- Lokal: «Bella står i receptionen och viftar på svansen!»
- Lokal: «Tre hundar väntar på kvällspromenaden.»
- Server: «Din vän Omar har fått en sällsynt valp till sitt dagis.»

## Pengar och drivkrafter
**Kroken** (de första 30 sekunderna: vad får spelaren att börja och fastna): En valp springer in i receptionen med en pratbubbla: en matskål. Guiden säger «Dra Bella till matskålen», hon äter, viftar och ett hjärta flyger upp. Efter 30 sekunder har man en egen stamgäst med namn som man vill se igen.

**Loopen** (kärnloopen och varför man spelar en runda till): Behov dyker upp, du drar hundar till stationer, de blir glada och ägarna betalar på kvällen. Varje dag är en kort omgång på 3–4 minuter, och nästa station och nästa ras syns hela tiden i byggmenyn.

**Återkomsten** (varför man kommer tillbaka i morgon): Stamgästerna har dagar då de kommer, och notisen säger till när Bella står i receptionen. Hundboken ska fyllas och veckans tema ger unika rosetter.

**Så tjänar vi pengar** (köpen, priserna och modellen): Köp i appen utan annonser: Valpkorgen 29 kr, Garderoben 39 kr, Hundskötaren 49 kr, Spa-avdelningen 59 kr och Tassbo allt-i-ett 119 kr.

**Varför man köper** (vad som får spelaren att vilja köpa, och i vilket ögonblick köpet erbjuds): Hundskötaren erbjuds när tre hundar väntar samtidigt, Spa-avdelningen när en smutsig hund kommer och badkaret är grått, och Garderoben när en favorithund når en ny vänskapsnivå.

**Längre fram med köp** (hur köpen tar spelaren längre fram utan att det blir orättvist): Köpen ger fler platser, hjälp och utseende men inga raser eller stationer som inte går att nå genom att spela. Vänlistan jämför bara hundböcker, inte poäng som går att köpa.

## Så får vi folk att betala
Gratis och utan annonser. Spelaren köper fler platser, hjälpare som sköter stationer och utseende till hundarna. Köpen erbjuds när dagiset är fullt och hundar får vänta.

- Valpkorgen (29 kr): 2 000 mynt, en extra sovplats och ett rosa halsband – erbjuds: Efter första dagen, när ägarna betalar
- Hundskötaren (49 kr): En anställd som själv matar och rastar – erbjuds: När tre hundar väntar samtidigt
- Spa-avdelningen (59 kr): Badkar, fön och pool direkt, med 2x betalning för badade hundar – erbjuds: När spa-stationen syns grå i byggmenyn
- Garderoben (39 kr): 30 rosetter, halsband och tröjor till hundarna – erbjuds: I hundboken när en stamgäst nått vänskapsnivå 3
- Tassbo allt-i-ett (119 kr): Hundskötaren, Spa-avdelningen, Garderoben och 2x mynt för alltid – erbjuds: I butiken och efter nivå 4

Första erbjudandet: I kvällsbetalningen efter första dagen (ca 3 minuter in). Utan annonser och utan spårning. Alla stationer och raser går att nå utan att betala, och köpen ger bara fart och utseende.

## Stil
Grafikstil: **pixel** – De flesta stora pet shop-spelen i topp 10 är 3D eller blank tecknad stil, så en varm pixelstil syns direkt i listan och känns ändå mysig och rätt för ett hunddagis. Den är också snabbast att bygga, eftersom tolv hundraser med animationer och alla stationer kan ritas i kod med kit.js och Drömgårdens färdiga figurer och djur. (pixelstilen: C:\Users\palss\.claude\rules\pixelstil.md)

Drömgården-stilen. Ett ombyggt rött stall med rastgård i gräs, träbadkar med skumbubblor, matskålar och sovkorgar. Tolv hundraser med egen siluett (tax, golden, mops, pudel, vallhund …) som viftar, skakar av sig vatten och somnar. Behov visas som små ikoner i pratbubblor.

Palett: #3a2420, #a8714e, #fdeed8, #6fae6a, #e88a6a

## Ljud
Lugn akustisk gitarr och ukulele från ACE-Step. Gläfs, tassar på trägolv, plask i badkaret, fönens surr och ett pling när ett hjärta flyger, från Stable Audio.

## Motor
Tycoon-motorn i Pixel Pizza (kunder och stationer), djur.js och kit.js från Drömgården, och djurlogiken från Pixel Vet

## Konkurrensen i App Store (App Store-data)
- Dog Life Simulator ! (FUNCELL GAMES PRIVATE LIMITED): 182765 betyg, 4.7★, Free
- Dog Town: Pet & Animal Games (FRISMOS INC): 48183 betyg, 4.9★, Free
- Dog Escape: Pet Dog Games (Sunday GmbH): 45424 betyg, 4.5★, Free
- Old Friends Dog Game (Runaway Play Ltd): 38337 betyg, 4.9★, Free
- Dog Game - The Dogs Collector! (MinoMonsters Inc.): 19416 betyg, 4.9★, Free

## Risker
- Krockar med Pixel Vet och Horse Stable om spelet inte tydligt handlar om dagis och stamgäster
- Tolv raser med fulla animationer tar tid, så det kan behöva bli sex raser i 1.0
- Dra-och-släpp av många hundar kan bli rörigt på liten skärm

## Varför
Hundar säljer, och stamgäster med namn ger en känsla som tycoons saknar: man kommer tillbaka för Bella, inte för mynten. Sökorden pet hotel och dog daycare har efterfrågan men få spel som ser mysiga ut.

Konceptsidan med bilder: tornet → Studio → Öppna sidan
