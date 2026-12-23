# Överlämning – Pet Shop Tycoon: Puppy Hotel (23 dec 2026)

## Läget
- **1.0 bygge 1 ligger hos App Review** (WAITING_FOR_REVIEW, AFTER_APPROVAL). Rör inte inskicket.
- **TestFlight: 1.0 bygge 6** har den nya grafiken och alla rapportförslag (se BESLUT.md).
- Omritningen ligger på grenen `omritning`, inte på `master`.
- Före och efter: https://kingensdator.taildec823.ts.net/rapport/pet-shop-tycoon-puppy-hotel-omritning/

## Nästa steg
1. **Merga inte `omritning` och släpp ingen självuppdatering medan 1.0 granskas.**
2. När 1.0 står som **READY_FOR_SALE**, i den här ordningen:
   1. `git merge omritning` i master och kör `node spel/testa.cjs --lang sv --snabb` («inga fel»).
   2. `node tools/slapp.mjs 1.0.1 "Ny grafik"`: självuppdateringen. Den skapar `version.json` och `app-paket/` första
      gången, och appen hämtar från https://8bitcat.github.io/pet-shop-tycoon-puppy-hotel/. Kolla att adressen svarar.
   3. Skapa version 1.0.1 (`node asc/asc-ny-version.mjs 1.0.1`), bygg ur master (BYGGKO, `ios-linux/bygg.sh hotel 1.0.1`)
      och ladda upp de nya butiksbilderna (`node asc/asc-app.mjs bilder --om`). De ligger klara i `app/store/skarmbilder/`
      på 15 språk.
   4. Game Center: `node asc/asc-gamecenter.mjs allt` med de nya medaljerna i `app/store/gc/`.
   5. Köpen `julkorg` och `sasongspass` skickas med i samma inskick. Granskningsbilderna ligger i `app/store/iap/`.
   6. Skicka in direkt. Fråga inte (rules/appstore.md).
3. **Avslag från Apple:** rätta på `master` utan `omritning`, bygg nytt och skicka in igen.
4. Ingen vänteloop. Tornet meddelar Apples beslut.
