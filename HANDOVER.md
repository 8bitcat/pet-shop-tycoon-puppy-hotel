# Överlämning – Pet Shop Tycoon: Puppy Hotel (23 dec 2026)

## Läget (23 dec, förmiddag)
- **24 dec: 1.0.1 är godkänd och ute. Självuppdatering 1.0.3 är släppt** (b42ffe2) med balansen och köpskyddet. Punkterna om granskning nedan är historik. Nästa App Store-bygge görs från `master`, så att balansen kommer med.
- `spel/testa.cjs` kan tappa ett tryck på en lastad dator (rutan har inte öppnats än, t.ex. rad 265). Kör provet ensamt.
- **1.0 (bygge 1) är ute i App Store** sedan 23 dec. `omritning` är inmergad i `master`; allt arbete sker på `master`.
- **Självuppdatering 1.0.1** (02:44) gav omritningen och rapportförslagen. **1.0.2** stänger av AI-ljudet.
- **Appversion 1.0.1 (bygge 8) väntar på Apples granskning** sedan 23 dec 13:16 (inskick 8cb2b94d), AFTER_APPROVAL: ny ikon, butiksbilder på 15 språk (bytta 23 dec), texter,
  köpen `julkorg` och `sasongspass` och Game Center (2 topplistor, 10 medaljer).

## AI-ljudet väntar på Carl
- 3 låtar och 25 effekter i `spel/audio/` (ACE-Step/Stable Audio, commit 97561c4). Inget godkännande från Carl finns nedskrivet.
- De är avstängda med `AI_LJUD = false` i `spel/js/config.js`. Effekterna är då syntljud, spelet har ingen musik och
  Musik-knapparna är dolda. `app/build.mjs` tar inte med filerna och stoppar om en ljudfil ändå hamnar i paketet.
- Filerna har redan gått ut i självuppdateringen 1.0.1 och TestFlight-byggena 2–7, troligen även i App Store 1.0.
- **När Carl godkänner:** sätt `AI_LJUD = true` och släpp. Då kan raden om ukulele och gitarr läggas tillbaka i App Store-texterna.
- **Säger Carl nej:** ta bort filerna och gör nya ljud som han får lyssna på först.

## Nästa steg
1. Vänta på Apples beslut om 1.0.1. Tornet meddelar. Släpp ingen självuppdatering medan den granskas.
2. Avslag: rätta på `master`, bygg nytt och skicka in igen.
3. **Oavslutat från en tidigare session, inte granskat:** julevent och PPO-test (`app/store/event/`, `app/store/ppo/`,
   `asc/asc-event.mjs`, `asc/asc-ppo.mjs`, `tools/event-bilder.cjs`, ändringen i `tools/storebilder.cjs`). Inte committat och
   inget är skapat hos Apple. `tools/slapp.mjs` tar inte med de två bildmapparna.

