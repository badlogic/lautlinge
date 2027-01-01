# Lautlinge

A German phonics game for Fabian: he catches letter monsters by their sound, builds and reads words with them, fights
King Grummel and tames a dragon. Live at https://lautlinge.mariozechner.at. No framework, no dependencies.

**Looking for the letter sounds?** How "mmmm", "ssss" and a short "k" are made out of any text-to-speech voice, with
a guide and code that runs by itself: [`letter-sounds/`](letter-sounds/).

## Work on it

```sh
npm run dev      # http://localhost:8123, built anew on every reload
npm run build    # into build/; stops when the code names a sound or picture that isn't there
npm run deploy   # on slayer, in /home/badlogic/lautlinge.mariozechner.at: build, copy to dist/, start the container
```

- `src/index.html`, `src/style.css`, `src/js/NN-*.js`: plain scripts, joined in the order of their numbers into one
  `app.js`, so they share one scope. `01-content.js` has letters and gate words, `06-map.js` the regions, `09-games.js`
  the balloons, chests, eggs and signs, `12-words.js` the gates, `13-duel.js` the fights.
- `assets/`: what the game loads. `public/`: the manifest and icons, copied as they are.
- `infra/`: a Caddy container serving `dist/`; slayer's caddy-docker-proxy routes the domain by its label.

## How it goes

`lvl` is the region he has reached (0 to 15). A region's own letter comes first in its tall grass. Five gems open its
gate, with a word to build (`WORDS`); region 5's is King Grummel, region 11's the dragon, region 15's the stone giant. New games start in regions 6
(balloons), 7 (chests), 8 (eggs) and 9 (signs). Building a word, he always hears the
next letter's sound; waiting or missing twice makes the right monster glow. Missed letters come back sooner (`due:`), and letters he mixes up
(`mix:`) stand side by side.

The save is in the browser's `localStorage`. Parents' page (hold the people icon): listen to every sound, jump ahead,
reset, or copy a link that carries the save to another device.

`13b-more.js` has what came later: the raven who steals a Lautling, the kraken, the ghost, the giant, the syllable drum,
rhymes, pairs, flying through hoops, friends (beaten enemies who help) and the tree house. **One new game at a time:** the
next in `NEWER` appears only after the one before it was played. B/P and W/F (`CLOSE`) are not offered side by side
until he knows both.

**Playtesting:** tap the start screen's top left corner three times. That menu jumps anywhere and has a save of its own
(`lautlinge-test`).

S words from the voice start with a buzzing z; `tools/voice/sharp_s.py` gives them the sharp S.

## Add a hero

Heroes are chosen on the start screen (`HEROES` in `01-content.js`) and share the device's save; `/#held=<id>` is a link
that starts with one. A new one:

1. Two sheets on flat magenta, `art/heroes/<id>-walk.png` and `<id>-poses.png`, made from Simon's or Fabian's as the
   template (the layout is described in `tools/art/hero.py`). Describe the person in words; no photo is needed.
2. `python tools/art/hero.py <id>`, then one entry in `HEROES`.
3. A letter of the name that isn't in the game by region 9 stands in the gate already, but needs its sound `l_<x>`: until
   it is there the hero stays hidden (Magda needed `l_g` and `l_d`).
4. Better with a voice: `w_<id>`, `x_<id>` (slow), `v_name_<id>`, `v_party_<id>`. Without them the name is sounded out.

Pictures for clothes in pink or purple need a green background instead of magenta; green clothes need magenta.

## Add a letter

A monster `assets/img/<x>.avif`, its sound `l_<x>.mp3`, words `w_*.mp3`; then `ORDER` and `INFO` in `01-content.js`,
`knownAt`, `START_WORDS`, a region in `REG` and its gate word.

## Sources

- `tools/art/cut.py`: cuts any sheet in `art/` into pictures.
- `art/`: the generated sheets (GPT Image 2.6 Sunburst, on magenta), cut by `tools/art/`.
- `tools/voice/batch.py`: picks the best of several takes with a speech recogniser and encodes it.
- `letter-sounds/`: the clean, automatic version of what `tools/voice/` did by hand. Start there.
- `voice/`: the takes of "Pipi", Mario's cloned voice, made with Qwen3-TTS 1.7B by pibot's worker on his laptop;
  `tools/voice/` cuts, stretches and encodes them. Single sounds are cut from held sounds or from words, since speech
  models add a vowel ("sə"). W is a recorded W, moved to the voice's pitch and mouth size. S is always voiceless, as in Austria.
- The scripts in `tools/` still have the paths of the folder they were written in
  (`/home/badlogic/scratch/yann`); set them before running.
- Font: Andika (SIL, OFL).
