"""Pet Shop Tycoon: Puppy Hotel: promptarna till effekterna (Stable Audio Open). Används av gen_hs_sfx.py och hs_valj.py."""
NEG_SFX = "low quality, music, melody, speech, voice, talking, singing, distorted, muffled, noise hiss, reverb tail"
NEG_MUS = "low quality, speech, voice, talking, singing, vocals, choir, distorted, muffled, out of tune"
NEG_FOLEY = "low quality, music, melody, speech, voice, talking, singing, distorted, muffled"
# vrålet och «ooh» ÄR röster: inget speech/voice i negativlistan
NEG_DJUR = "low quality, music, melody, singing, words, distorted, muffled, noise hiss, scary, horror"
NEG_ROST = "low quality, music, melody, singing, distorted, muffled, noise hiss, scream, crying, crowd"
NEG_MAGI = "low quality, speech, voice, talking, singing, vocals, distorted, muffled, scary, horror, dark"

# namn: (prompt, sekunder att generera, negativ)
LJUD = {
    # ---- tryck och menyer ----
    "klick": ("A single soft short wooden tap, a fingertip clicking a small wooden button, crisp tiny click, "
              "close up, isolated", 1, NEG_SFX),
    "oppna": ("A light wooden cupboard door being opened, a short soft creak and latch click, close up foley, "
              "isolated", 1, NEG_FOLEY),
    "stang": ("A small wooden latch closing softly, short gentle wooden tap, close up foley, isolated", 1, NEG_FOLEY),
    "nej": ("A short soft wooden bonk and a gentle low descending two note marimba boop, not possible, cute cozy "
            "video game, isolated", 1, NEG_MUS),
    "pling": ("A short bright sparkle chime, a single happy bell ding with a light twinkle, cozy video game, "
              "isolated", 1, NEG_MAGI),
    "hjarta": ("A short happy sparkle, two soft rising bell tones with a warm twinkle, a puppy is happy, cozy video "
               "game, isolated", 1, NEG_MAGI),
    # ---- hundarna ----
    "voff": ("A single friendly happy bark from a small dog, one short cheerful woof, close up, isolated", 1, NEG_DJUR),
    "gnall": ("A puppy giving a short soft impatient whine, a little yip, close up, isolated", 1, NEG_DJUR),
    "tassar": ("A small dog trotting across a wooden floor, quick light paw and claw taps, close up foley, isolated",
               2, NEG_FOLEY),
    "skak": ("A wet dog shaking off water, a quick flappy fur shake with a spray of droplets, close up foley, "
             "isolated", 2, NEG_FOLEY),
    "plask": ("A small dog stepping into a wooden bathtub with warm soapy water, a playful splash and bubbles, "
              "close up foley, isolated", 2, NEG_FOLEY),
    "fon": ("A small hair dryer blowing on a dog for one second, a soft whirring hum starting and stopping, close "
            "up foley, isolated", 2, NEG_FOLEY),
    "mums": ("A dog eating dry kibble from a metal bowl, crunchy happy munching and a bowl clink, close up, "
             "isolated", 2, NEG_FOLEY),
    "snark": ("A tiny puppy snoring softly while sleeping in a basket, two little cute snores, close up, isolated",
              2, NEG_DJUR),
    "boll": ("A tennis ball bouncing twice on grass and a wooden floor, light rubbery bounces, close up foley, "
             "isolated", 1, NEG_FOLEY),
    "pip": ("A squeaky rubber dog toy squeezed twice, cute high squeaks, close up foley, isolated", 1, NEG_FOLEY),
    "dorr": ("A small shop door bell jingling as a door opens, a short bright brass bell jingle, close up, "
             "isolated", 1, NEG_FOLEY),
    "ringklocka": ("A reception desk service bell being tapped once, a clear bright ding, close up, isolated", 1,
                   NEG_FOLEY),
    "vissla": ("A friendly person whistling a short two note call for a dog, cheerful whistle, close up, isolated",
               1, NEG_ROST),
    # ---- bygge, pengar och vinster ----
    "bygg": ("A few quick hammer taps on wood and a saw stroke, a small wooden room being finished, cheerful "
             "carpentry, short, close up foley", 2, NEG_FOLEY),
    "mynt": ("A single gold coin dropped onto a small pile of coins, bright metallic clink and short jingle, "
             "close up foley", 1, NEG_FOLEY),
    "kop": ("Short happy purchase chime, two bright rising vibraphone notes with a light coin sparkle, cheerful, "
            "video game, isolated", 2, NEG_MUS),
    "gava": ("A small gift box being opened: paper rustle and a bright magical glockenspiel sparkle rising, "
             "present unwrapped, video game, isolated", 2, NEG_MAGI),
    "niva": ("Short cheerful fanfare jingle, bright ukulele strum and whistle playing a quick rising happy "
             "melody ending on a major chord, the dog daycare grows, video game", 3, NEG_MUS),
    "fanfar": ("A short happy celebration jingle, ukulele, glockenspiel and hand claps, quick rising melody ending "
               "on a major chord, a perfect day, video game", 3, NEG_MUS),
}
