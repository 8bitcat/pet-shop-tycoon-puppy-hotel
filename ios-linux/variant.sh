# Varianten för bygget i WSL (kopierat från heroes-tycoon/ios-linux 2026-12-20, som kom från mobilfabriken).
# Pet Shop Tycoon: Puppy Hotel har bara en variant.
#   . ios-linux/variant.sh [hospital]     sätter VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
# APPNAMN = SwiftPM-produkten (körbara filen, modulen, ~/xt/<APPNAMN>, ~/xt/ut-<APPNAMN>/<APPNAMN>.ipa).
# APPID = appens Apple ID i App Store Connect.
VARIANT=${1:-hotel}
case "$VARIANT" in
  hotel) APPNAMN=PuppyHotel; BUNDLE=io.eightbitcat.petshoptycoonpuppyhotel; APPID=6850639732; NAMN="Puppy Hotel"; SCHEMA=puppyhotel ;;
  *) echo "okänd variant «$VARIANT» (hotel)" >&2; return 1 2>/dev/null || exit 1 ;;
esac
export VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
