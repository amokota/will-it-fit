"""python -m pytest: runs the browser code in Node."""
import json, subprocess, pathlib, pytest
ROOT = pathlib.Path(__file__).parents[1]
def js(code): r = subprocess.run(["node", "--input-type=module", "-e", f'import * as c from "{(ROOT / "site/core.js").as_uri()}"; import {{ VOICES }} from "{(ROOT / "site/voices.js").as_uri()}"; console.log(JSON.stringify({code}))'], capture_output=True, text=True, encoding="utf8"); assert r.returncode == 0, r.stderr; return json.loads(r.stdout)
@pytest.mark.parametrize("text, lang, want", [
    ("It was 1984.", "en", "It was nineteen eighty four."), ("In 2005 and 2024", "en", "In two thousand five and twenty twenty four"), ("1,250,300 people", "en", "one million two hundred fifty thousand three hundred people"),
    ("at 5:30, not 10:00", "en", "at five thirty, not ten o'clock"), ("costs $5 million", "en", "costs five million dollars"), ("the 21st and 30th", "en", "the twenty first and thirtieth"), ("3.14%", "en", "three point one four percent"), ("Dr. Smith ran 5 km", "en", "Dr Smith ran five kilometers"),
    ("Saat 14:30", "tr", "Saat on dört otuz"), ("%25 indirim", "tr", "yüzde yirmi beş indirim"), ("1.250 kişi", "tr", "bin iki yüz elli kişi"), ("3,5 kg", "tr", "üç virgül beş kilogram"), ("1100", "tr", "bin yüz"), ("2024", "tr", "iki bin yirmi dört")])
def test_said_as_words(text, lang, want): assert js(f"c.spoken({json.dumps(text)}, '{lang}')") == want
def test_no_digit_is_left(): assert js("""["0", "007", "1e5", "12:05:33", "10-20", "x2", "1.2.3", "99999999999999999999"].flatMap(t => ["en", "tr"].map(l => /\\d/.test(c.spoken(t, l)))).some(Boolean)""") is False
def test_empty(): assert js("[c.seconds('', c.voice('en')), c.seconds(' ... !', c.voice('en')), c.fitScript('', 10, c.voice('en')).need]") == [0, 0, 0]
def test_longer_text_takes_longer(): a, b, d = js("['Hello.', 'Hello there.', 'Hello there my old friend.'].map(t => c.seconds(t, c.voice('en')))"); assert 0 < a < b < d
def test_every_sentence_adds_its_silence(): a, b = js("[c.seconds('Come in and sit down', c.voice('en', 1, 1)), c.seconds('Come in. And sit down', c.voice('en', 1, 1))]"); assert b - a == pytest.approx(1, abs=.05)
def test_setting_up_a_voice_finds_its_pace_and_gap():
    r = js("['en', 'tr'].map(l => { const ref = c.voice(l), W = ref.w.sentence, T = c.READ[l].map(t => c.counts(t, l).sentence); return T; })"); assert r == [[3, 12], [3, 12]]
    assert js("[c.calibrate(16.83, 9.51, 'en'), c.calibrate(2, 90, 'en'), c.calibrate(0, 5, 'en'), c.calibrate(NaN, 5, 'en')]")[1:] == [None, None, None]
    a = js("c.calibrate(16.83, 9.51, 'en')"); assert a["pace"] == pytest.approx(1) and a["gap"] == pytest.approx(.3439)
    slow = js("c.calibrate((16.83 - 3 * .3439) * 1.5 + 3 * .8, (9.51 - 12 * .3439) * 1.5 + 12 * .8, 'en')"); assert slow["pace"] == pytest.approx(1.5) and slow["gap"] == pytest.approx(.8)
def test_language(): assert js("[c.language('The cat is on the table'), c.language('Kedi masanin ustunde ve bir kopek var'), c.language('Çok güzel')]") == ["en", "tr", "tr"]
def test_subtitles():
    r = js(r"c.subtitles('\uFEFF1\r\n00:00:01,000 --> 00:00:02,500\r\n<i>Hello</i>\r\nthere\r\n\r\n2\r\n00:01:00,000 --> 00:01:01,000\r\nBye.')"); assert r == [dict(start=1, end=2.5, text="Hello there"), dict(start=60, end=61, text="Bye.")]
    assert js(r"c.subtitles('WEBVTT\n\n01:02.500 --> 01:04.000 align:start\nHi')") == [dict(start=62.5, end=64, text="Hi")] and js("c.subtitles('An arrow --> is not a time')") is None
def test_lines_that_do_not_fit():
    T = "This sentence is certainly much too long for a slot of one second."; r = js(f"c.fitSubtitles([{{start:0,end:1,text:{json.dumps(T)}}},{{start:1.1,end:3,text:'Yes.'}},{{start:4,end:5,text:{json.dumps(T)}}}], c.voice('en')).map(l => l.state)"); assert r == ["too long", "fits", "runs over"]
def test_script_verdicts(): assert js("[3, 60, 0].map(t => c.fitScript('This is a short script. It has two sentences, and it should take some seconds.', t, c.voice('en'))).map(r => [r.state, Math.sign(r.change)])") == [["too long", -1], ["short", 1], ["", 0]]
def test_measured_scripts_stay_accurate():
    out = subprocess.run(["node", str(ROOT / "eval/scripts.mjs")], capture_output=True, text=True, encoding="utf8", check=True).stdout.strip().split("\n")[-1]; assert float(out.split("sounds")[1].split("%")[0]) < 4.5
def test_voices_are_complete(): assert js("VOICES.every(v => v.pace > 0 && v.gap >= 0 && ['en', 'tr'].includes(v.lang) && v.name)")
def test_long_text_is_fast(): assert js("(() => { const t = 'The year 1984 was cold, and it rained. '.repeat(5000), a = performance.now(); c.seconds(t, c.voice('en')); return performance.now() - a; })()") < 3000
