# Ljud i Pet Shop Tycoon: Puppy Hotel

Effekterna och musiken är gjorda med vår lokala AI på grafikkortet: **Stable Audio Open 1.0** för effekterna och **ACE-Step v1 3.5B** för musiken. Inget är köpt, stock eller från molnet.

Varje effekt genererades i tre varianter och varje låt i två. Den bästa valdes på mått (ingen tystnad, rätt längd, inga klipp, sömmen i slingan). Effekterna är trimmade, jämnade till ungefär samma ljudstyrka och kodade som mono AAC 96 kbit/s; musiken är stereo AAC 128 kbit/s, klippt där ackorden och takten liknar början och korsövertonad, så att den går att loopa. Inga toppar över -1 dBFS.

`manifest.json` listar filerna (relativa sökvägar).

## Musik (music/)

| Fil | Längd | Prompt |
|---|---|---|
| music/morgon.m4a | 76.0 s (slinga) | instrumental, original melody, no vocals, video game soundtrack for a cozy pixel art dog daycare game, warm and friendly, high quality, gentle fingerpicked acoustic guitar and soft ukulele melody, light glockenspiel, soft upright bass, a sunny morning at a little seaside dog daycare in an old red stable, calm and cosy, seamless loop, G major, 86 bpm |
| music/dag.m4a | 82.7 s (slinga) | instrumental, original melody, no vocals, video game soundtrack for a cozy pixel art dog daycare game, warm and friendly, high quality, bouncy ukulele strumming, playful acoustic guitar melody, whistling lead, light hand claps and brushed snare, happy puppies playing and running around, cheerful and busy but cosy, seamless loop, D major, 112 bpm |
| music/kvall.m4a | 66.9 s (slinga) | instrumental, original melody, no vocals, video game soundtrack for a cozy pixel art dog daycare game, warm and friendly, high quality, warm slow acoustic guitar and ukulele duet, soft felt piano, gentle shaker, golden evening sun by the sea as tired happy dogs go home with their owners, content and tender, seamless loop, C major, 76 bpm |

## Effekter (sfx/)

| Fil | Längd | Prompt |
|---|---|---|
| sfx/klick.m4a | 0.06 s | A single soft short wooden tap, a fingertip clicking a small wooden button, crisp tiny click, close up, isolated |
| sfx/oppna.m4a | 0.33 s | A light wooden cupboard door being opened, a short soft creak and latch click, close up foley, isolated |
| sfx/stang.m4a | 0.10 s | A small wooden latch closing softly, short gentle wooden tap, close up foley, isolated |
| sfx/nej.m4a | 0.25 s | A short soft wooden bonk and a gentle low descending two note marimba boop, not possible, cute cozy video game, isolated |
| sfx/pling.m4a | 0.47 s | A short bright sparkle chime, a single happy bell ding with a light twinkle, cozy video game, isolated |
| sfx/hjarta.m4a | 0.54 s | A short happy sparkle, two soft rising bell tones with a warm twinkle, a puppy is happy, cozy video game, isolated |
| sfx/voff.m4a | 0.37 s | A single friendly happy bark from a small dog, one short cheerful woof, close up, isolated |
| sfx/gnall.m4a | 0.41 s | A puppy giving a short soft impatient whine, a little yip, close up, isolated |
| sfx/tassar.m4a | 0.44 s | A small dog trotting across a wooden floor, quick light paw and claw taps, close up foley, isolated |
| sfx/skak.m4a | 0.85 s | A wet dog shaking off water, a quick flappy fur shake with a spray of droplets, close up foley, isolated |
| sfx/plask.m4a | 1.20 s | A small dog stepping into a wooden bathtub with warm soapy water, a playful splash and bubbles, close up foley, isolated |
| sfx/fon.m4a | 1.40 s | A small hair dryer blowing on a dog for one second, a soft whirring hum starting and stopping, close up foley, isolated |
| sfx/mums.m4a | 1.20 s | A dog eating dry kibble from a metal bowl, crunchy happy munching and a bowl clink, close up, isolated |
| sfx/snark.m4a | 1.13 s | A tiny puppy snoring softly while sleeping in a basket, two little cute snores, close up, isolated |
| sfx/boll.m4a | 0.20 s | A tennis ball bouncing twice on grass and a wooden floor, light rubbery bounces, close up foley, isolated |
| sfx/pip.m4a | 0.43 s | A squeaky rubber dog toy squeezed twice, cute high squeaks, close up foley, isolated |
| sfx/dorr.m4a | 0.75 s | A small shop door bell jingling as a door opens, a short bright brass bell jingle, close up, isolated |
| sfx/ringklocka.m4a | 0.66 s | A reception desk service bell being tapped once, a clear bright ding, close up, isolated |
| sfx/vissla.m4a | 0.22 s | A friendly person whistling a short two note call for a dog, cheerful whistle, close up, isolated |
| sfx/bygg.m4a | 0.48 s | A few quick hammer taps on wood and a saw stroke, a small wooden room being finished, cheerful carpentry, short, close up foley |
| sfx/mynt.m4a | 0.58 s | A single gold coin dropped onto a small pile of coins, bright metallic clink and short jingle, close up foley |
| sfx/kop.m4a | 0.90 s | Short happy purchase chime, two bright rising vibraphone notes with a light coin sparkle, cheerful, video game, isolated |
| sfx/gava.m4a | 1.13 s | A small gift box being opened: paper rustle and a bright magical glockenspiel sparkle rising, present unwrapped, video game, isolated |
| sfx/niva.m4a | 2.58 s | Short cheerful fanfare jingle, bright ukulele strum and whistle playing a quick rising happy melody ending on a major chord, the dog daycare grows, video game |
| sfx/fanfar.m4a | 1.88 s | A short happy celebration jingle, ukulele, glockenspiel and hand claps, quick rising melody ending on a major chord, a perfect day, video game |

Skripten ligger i `tools/ljud/` (se `tools/ljud/README.md`).
