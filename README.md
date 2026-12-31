# Block Pals

Thirteen touch-screen learning games for children of about four to six. It runs in a phone or tablet browser, with a spoken voice, so a child doesn't need to read any instructions.

| Game | What the child does |
| --- | --- |
| Trace | Follows the dots with a finger: abc, ABC and 0 to 30 |
| Dot it | Dots every matching letter or number |
| Numbers | Builds, finds and continues numbers, with extra practice at 20 to 30 |
| Match | Finds pairs: pictures, big and small letters, numbers and blocks |
| Read | Slides along three letters to hear them blend into a word |
| Cut | Steers scissors along straight, zigzag and curvy lines |
| Join | Joins numbered dots to make a picture |
| Maze | Drags a friend to a treat |
| Spot it | Finds 3, 4 or 5 differences between two pictures |
| Puzzle | Jigsaws in 3x3, 4x4 and 5x5 |
| Snap | Taps when two cards are the same |
| Pattern | Picks the shape that comes next |
| Stickers | Decorates seven scenes with 83 stickers |

## Run it

There is no build step. The page fetches its sound files, so serve the folder rather than opening `index.html` directly:

```
python3 -m http.server 8000
```

Then open http://localhost:8000. Progress and sticker pictures are saved in that browser's local storage.

## Files

- `index.html`, `app.css`: the page and its look
- `app.js`: the games, sound and saved progress
- `glyphs.js`: pen strokes for every letter and number
- `art.js`, `pictures.js`: characters, pictures, dot-to-dots and shapes
- `stickers.js`: sticker scenes and stickers. Add new scenes at the end of `SCENES`, because saved pictures are stored by position.
- `voice.mp3`, `voice.json`: every spoken clip in one file, and where each one starts
- `tools/`: the scripts that made the voice

## Changing the voice

The voice is computer-made, using [Piper](https://github.com/OHF-Voice/piper1-gpl) with the British English "cori" voice, which was trained on public domain LibriVox recordings.

1. `pip install piper-tts onnx lameenc numpy sherpa-onnx`
2. From the [sherpa-onnx releases](https://github.com/k2-fsa/sherpa-onnx/releases), unpack `vits-piper-en_GB-cori-high` into `tools/work/en_GB-cori-high/` and `sherpa-onnx-whisper-base.en` into `tools/work/asr/`.
3. Run `voice_numbers.py`, `voice_snap.py` and `voice_shapes.py`, then `voice.py`.
4. Run `listen.py` to check the clips with speech recognition, then listen to them yourself.

Short words come out wrong when spoken alone, so the scripts say them inside a sentence and cut them out.

The characters are original drawings.
