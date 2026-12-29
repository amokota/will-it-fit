# Will It Fit?

**Know how long the narration will be before you make the voice.**

You have 30 seconds of video and a script. Will the voice finish in time? Usually you find out by generating the speech, trimming the text and paying again. Will It Fit reads the text the way a voice does and tells you the length, how many words to cut, and which subtitle lines would talk over the next one. It makes no sound and costs nothing.

![A script of 60 words needs 20 of 30 seconds](docs/screenshot.jpg)

## Why not count words?

"1984" is one word and takes as long as four. "Look up. Good. Wait." is mostly silence. Word counters miss both, and in the test below they were off by 21 percent or more in one script out of ten.

## Run it

The page needs no server program, no key and no install. Browsers only load its files over http, so start any small web server:

    python -m http.server 8000 --directory site

Open http://localhost:8000. Text stays in the browser. From the command line (Node 18 or newer), with an exit code of 1 when something does not fit:

    node fit.mjs script.txt --time 30 --voice amy
    node fit.mjs subtitles.srt --lang en --pace 1.1 --gap 0.4

## How it works

1. **Say it.** Numbers, years, prices, times, dates, units and abbreviations become words: *$3.4 million* is "three point four million dollars", *%12,5* is "yüzde on iki virgül beş".
2. **Count sounds.** Vowels, stops, hisses and so on each take a certain time. The times were fitted on 200 English and 260 Turkish practice texts read by one open voice per language.
3. **Know the voice.** Voices differ in two ways: how fast they speak, and how long they rest after a sentence (from 0 to 0.7 seconds in the voices I measured). Let your voice read two short texts, type in the two lengths, and both are known.
4. **Compare.** Scripts get a range and a number of words to cut. Subtitle files (SRT, VTT) get a list of lines that run into the next one.

## How accurate

13 scripts written for the test (advertisement, announcement, recipe, audio guide and so on), read by three English and two Turkish voices: 33 recordings of 8 to 17 seconds. Each voice was set up only with its two reading texts.

| error | typical | nine of ten below | worst |
|---|---|---|---|
| **Will It Fit** | **3.8%** | **9.0%** | 11.4% |
| counting letters, same set-up | 7.7% | 15.6% | 18.9% |
| counting words, same set-up | 9.9% | 21.0% | 25.6% |

Full output: [reports/final.txt](reports/final.txt).

My first version looked better on paper (2 to 3 percent) because I tested it on single long sentences. On real scripts with short sentences it was off by 7 to 9 percent. That is where the rest after each sentence came from, and why the test now uses whole scripts.

## What is not tested yet

- **People.** Readers in the FLEURS recordings differ from each other by a factor of 1.7, so the two "person reading aloud" settings are rough. Time your own reading and set it up as your voice.
- Only Piper voices were measured. Paid voices should work after set-up, but I have not checked, and some change their speed from one take to the next.

## Limits

- English and Turkish only.
- Emotion, sound effects and pauses written as instructions are not understood.

## Repeat the numbers

    pip install -r requirements.txt
    python -m pytest
    node eval/scripts.mjs

The measured lengths are in `eval/scripts`, so this needs no voice. To fit again: `build/make_texts.py`, `build/record.py`, `build/fit.py`.

## Credits

Voices: [Piper](https://github.com/OHF-Voice/piper1-gpl) and [Piper-TR](https://huggingface.co/dcx514ai/piper-tr-turkish-tts-xlow). Practice sentences: [FLEURS](https://huggingface.co/datasets/google/fleurs) (CC BY 4.0, not included here).
