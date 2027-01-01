# Letter sounds from any text-to-speech voice

Children learn to read with **sounds**, not letter names: M is "mmmm", not "em"; S hisses like a snake; K is a short
click without a vowel behind it. Text-to-speech can't say that. Ask for "m" and you get "em"; ask for "mmmm" and you get
"mə", or somebody spelling.

But every voice says these sounds perfectly well **inside words**. So this has the voice say ordinary words, finds the
sound in them, cuts it out and makes it last:

```
"Mamma"  →  where is the m?  →  0.28 to 0.39 s  →  cut, stretch  →  mmmmmm
```

The game in this repository, [Lautlinge](https://lautlinge.mariozechner.at), uses sounds made this way (its W is a recorded one). The recipes are
German; for another language you change one file.

## Try it

You need Python 3.10 to 3.12. No graphics card: a run takes well under a minute, after about 1.5 GB of downloads the
first time.

```sh
cd letter-sounds
python -m venv venv && . venv/bin/activate
pip install -r requirements.txt

# with the takes that are here (the game's voice)
python letter_sounds.py cut takes/pipi out/pipi
python letter_sounds.py check out/pipi takes/pipi      # then open out/pipi/listen.html

# from nothing, with a free German voice
python letter_sounds.py piper takes/thorsten
python letter_sounds.py cut takes/thorsten out/thorsten
python letter_sounds.py check out/thorsten takes/thorsten
```

You get `m.mp3`, `m.wav` and so on, a page to listen to them, and a picture of what they look like.

## With your own voice

1. `python letter_sounds.py lines` prints about 30 words and the file names they need: `mamma__0.wav  Mamma.`
2. Have your voice say each word **alone, as a file of its own**, three to five times (`mamma__0.wav`, `mamma__1.wav`,
   …). Any speech model will do, or a person with a microphone. Any sample rate. The takes differ a little, and the
   clearest one wins.
3. `cut`, `check`, listen.

If a sound is bad, make more takes of its words, or add other words for it to `recipes.json`.

The game's voice was made with [Qwen3-TTS](https://github.com/QwenLM/Qwen3-TTS) 1.7B from a 30 second reference clip.
Let such a model vary (sampling on, for example `top-k 0` or a temperature near 0.7), or all takes come out the same.

## How it works

**1. Finding the sound.** A phoneme recogniser
([wav2vec2-lv-60-espeak-cv-ft](https://huggingface.co/facebook/wav2vec2-lv-60-espeak-cv-ft), trained on many languages)
says for every 20 ms which sound it hears. Its peak for "m" says where the m is; the peaks before and after say where
the neighbours are.

**2. Finding its edges.** Near that peak we look for the spot where the colour of the sound (its spectrum) changes
least, and grow from there until it starts to turn into its neighbour. Sounds flow into each other, so this matters more
than anything else: 20 ms too much and the m ends in an "a".

**3. Making it last.** That gives 50 to 150 ms. How it becomes a second depends on the sound (`how` in `recipes.json`):

| `how` | for | what happens |
|---|---|---|
| `hold` | m n l w and the vowels | The [WORLD](https://github.com/mmorise/World) vocoder takes the voice apart into pitch and colour. We walk slowly back and forth through the colour and give it a calm new pitch. Playing the piece in a loop would buzz. |
| `hiss` | s f h | Noise has no pitch, so many tiny grains of it are laid over each other in random order. |
| `burst` | b k p | Never stretched. Cut from the moment the lips or tongue let go to just before the vowel: "k", not "keh". A b keeps its hum before and a trace of vowel after, or nobody can hear it. |
| `take` | r | A rolled r is a movement, not a state: it needs a voice that can hold it ("Rrrrrrrr."). |

**4. Checking.** `check` compares every finished sound with the same sound in the voice's *other* takes and with all
other letters, and lists what it is closest to. With the takes here, 13 of 15 are closest to their own letter (r has a
single take, so it can't be compared); with the free voice, untouched, 11 of 16, and 3 more nearly.

That tells you **where to listen first, not what is right.** M and N really are almost the same while held; we tell them
apart by how they begin and end. Always listen before a child does.

## Good to know when you teach with them

- **Which word a sound comes from matters.** A short German A comes from "Affe", not from "Mama", where the m's around it
  make it nasal. The o comes from "Oma", not "Sonne".
- **S:** standard German says a buzzing z at the start of "Sonne". In Austria and southern Germany it is sharp, and it is
  easier for children too, so ours comes from "Tasse".
- **Don't offer sounds side by side that are hard to tell apart** (b and p, w and f, m and n) before each is known well.

## Files

`letter_sounds.py` is everything, `recipes.json` says which words and which way for each letter, `takes/pipi/` are the
game's takes. The Thorsten voice is by Thorsten Müller (CC0). What you may do with sounds from another voice is up to
that voice's licence, and a real person's voice needs their consent.
