// How long will a voice need for this text? Numbers are turned into words, sounds are counted, pauses are added.

const EN = { ones: "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" "), tens: ",,twenty,thirty,forty,fifty,sixty,seventy,eighty,ninety".split(","), big: ["", "thousand", "million", "billion", "trillion"] };
const TR = { ones: "sıfır bir iki üç dört beş altı yedi sekiz dokuz".split(" "), tens: ",on,yirmi,otuz,kırk,elli,altmış,yetmiş,seksen,doksan".split(","), big: ["", "bin", "milyon", "milyar", "trilyon"] };
function under1000(n, L) {
  const o = [], h = Math.floor(n / 100), r = n % 100;
  if (L === EN) { if (h) o.push(EN.ones[h], "hundred"); if (r < 20) { if (r) o.push(EN.ones[r]); } else { o.push(EN.tens[Math.floor(r / 10)]); if (r % 10) o.push(EN.ones[r % 10]); } }
  else { if (h) { if (h > 1) o.push(TR.ones[h]); o.push("yüz"); } if (r >= 10) o.push(TR.tens[Math.floor(r / 10)]); if (r % 10) o.push(TR.ones[r % 10]); }
  return o;
}
/** 1984 -> one thousand nine hundred eighty four; bin dokuz yüz seksen dört */
export function number(n, lang) {
  const L = lang === "tr" ? TR : EN; if (n === 0) return L.ones[0]; if (!(n < 1e15)) return [...String(n)].map(c => L.ones[+c] ?? "").join(" ");
  const parts = []; for (let k = 0; n > 0; k++, n = Math.floor(n / 1000)) { const g = n % 1000; if (!g) continue; const w = L === TR && k === 1 && g === 1 ? [] : under1000(g, L); if (k) w.push(L.big[k]); parts.unshift(w.join(" ")); }
  return parts.join(" ");
}
const year = n => { const a = Math.floor(n / 100), b = n % 100; return a === 20 && b < 10 ? number(n, "en") : `${number(a, "en")} ${b === 0 ? "hundred" : b < 10 ? "oh " + EN.ones[b] : number(b, "en")}`; };
const ORD = { one: "first", two: "second", three: "third", five: "fifth", eight: "eighth", nine: "ninth", twelve: "twelfth" };
const ordinal = w => w.replace(/\w+$/, x => ORD[x] ?? (x.endsWith("y") ? x.slice(0, -1) + "ieth" : x + "th"));
const SIGNS = { en: { "%": " percent", "&": " and ", "+": " plus ", "=": " equals ", "@": " at ", "°": " degrees ", "€": "euros", "$": "dollars", "£": "pounds", "₺": "lira", "×": " times " }, tr: { "&": " ve ", "+": " artı ", "=": " eşittir ", "@": " et ", "°": " derece ", "€": "euro", "$": "dolar", "£": "sterlin", "₺": "lira", "×": " çarpı " } };
const LETTER = { en: { w: "double u", h: "aitch", default: 2 } };
const UNITS = { en: { km: "kilometers", kg: "kilograms", cm: "centimeters", mm: "millimeters", mph: "miles per hour", "km/h": "kilometers per hour", ft: "feet", mi: "miles", min: "minutes", hrs: "hours", ml: "milliliters" }, tr: { km: "kilometre", kg: "kilogram", cm: "santimetre", mm: "milimetre", "km/h": "kilometre bölü saat", ml: "mililitre", dk: "dakika", sn: "saniye", sa: "saat" } };

const ABBR = /(?<!\p{L})(Dr|Mr|Mrs|Ms|Prof|St|vs|etc|e\.g|i\.e|a\.m|p\.m|No|vb|vs|örn|Sn|Av|Doç)\.(?=\s+[\p{L}\d])/gu;
/** The text the way it is said: digits, signs and units as words. */
export function spoken(text, lang) {
  let t = " " + text.normalize("NFC").replace(/[’‘`]/g, "'").replace(/https?:\/\/(www\.)?|www\./g, "") + " "; const N = x => ` ${number(x, lang)} `, tr = lang === "tr", int = s => parseInt(s.replace(/[.,\s]/g, ""), 10);
  t = t.replace(/([$€£₺])\s?(\d[\d.,]*\d|\d)(\s(?:thousand|million|billion|trillion|bin|milyon|milyar|trilyon))?/g, (_, s, n, b) => `${n}${b ?? ""} ${SIGNS[lang][s]} `);
  if (tr) t = t.replace(/%\s?(\d[\d.,]*)/g, " yüzde $1");
  t = t.replace(/(\d{1,2}):(\d{2})(?::\d{2})?/g, (_, h, m) => N(+h) + (+m ? (m[0] === "0" && !tr ? " oh " : "") + N(+m) : tr ? "" : " o'clock "));
  t = tr ? t.replace(/\d{1,3}(?:\.\d{3})+(?!\d)/g, s => s.replace(/\./g, "")) : t.replace(/\d{1,3}(?:,\d{3})+(?!\d)/g, s => s.replace(/,/g, ""));
  t = t.replace(/(\d)\s?(km\/h|mph|km|kg|cm|mm|ml|ft|mi|min|hrs|dk|sn|sa)(?![\p{L}])/gu, (m, d, u) => UNITS[lang][u] ? `${d} ${UNITS[lang][u]}` : m);
  t = t.replace(/(\d+)[.,](\d+)/g, (_, a, b) => N(+a) + (tr ? " virgül " : " point ") + (tr && b.length < 4 && b[0] !== "0" ? N(+b) : [...b].map(d => N(+d)).join(" ")));
  if (!tr) { t = t.replace(/(\d+)(?:st|nd|rd|th)\b/g, (_, n) => ` ${ordinal(number(+n, "en"))} `); t = t.replace(/(?<![\d.])(1[1-9]\d\d|20\d\d)(s?)(?![\d.]\d|\d)/g, (_, n, s) => ` ${year(+n)}${s} `); }
  t = t.replace(/(\d)\s?[–-]\s?(\d)/g, tr ? "$1 $2" : "$1 to $2").replace(/\d+/g, d => d.length > 1 && d[0] === "0" ? [...d].map(c => N(+c)).join("") : N(+d));
  t = t.replace(/[%&+=@°€$£₺×]/g, s => SIGNS[lang][s] ?? (s === "%" ? " yüzde " : " "));
  t = t.replace(/(?<![\p{L}'])\p{Lu}{2,5}(?![\p{L}])/gu, w => /[AEIOUÖÜIİ]/.test(w) && w.length > 3 ? w : [...w].map(c => tr ? (/[AEIİOÖUÜ]/.test(c) ? c : c + "e") : { W: "double u", H: "aitch", X: "ex" }[c] ?? (/[AEIOU]/.test(c) ? c + "y" : c + "ee")).join(" "));
  return t.replace(ABBR, "$1").replace(/\s+/g, " ").replace(/ (?=[,.;:!?](\s|$))/g, "").trim();
}

export const NAMES = ["vowels", "long", "open", "stops", "hiss", "soft", "little", "words", "comma", "sentence"];
/** Counts that decide the length. */
export function counts(text, lang) {
  const s = spoken(text, lang), low = lang === "tr" ? s.toLocaleLowerCase("tr") : s.toLowerCase(), words = low.match(/[\p{L}']+/gu) ?? [], c = Object.fromEntries(NAMES.map(n => [n, 0]));
  for (let w of words) {
    c.words++; w = w.replace(/'/g, "");
    if (lang === "tr") { for (const x of w) { if (/[aıoueiöüâîû]/.test(x)) { c.vowels++; if (/[aoeö]/.test(x)) c.open++; } else if (/[ptkçbdgc]/.test(x)) c.stops++; else if (/[sşzfhjv]/.test(x)) c.hiss++; else if (x === "ğ") c.long++; else c.soft++; } continue; }
    if (/^(the|a|an|of|to|and|in|is|it|at|on|or|as|for|was|be|by|that|are|with|from|his|her|its|he|she|we|you|i|but|had|has|have|were|been|this|not|can|will|would|which|their|they|them|there|then|than|if|so|do|did|does|could|should|us|our|my|your|me|him|who)$/.test(w)) c.little++;
    let x = w.replace(/(?<=[^aeiouy])es$/, m => /(s|x|z|ch|sh|c|g)es$/.test(w) ? "is" : "s").replace(/(?<=[^aeioutd])ed$/, "d").replace(/(?<=[aeiouy][^aeiouyx])e$/, "ː").replace(/(?<=[aeiouy][^aeiouyx])e(?=(ly|ment|ful|less|s)$)/, "ː").replace(/(?<=\w\w)[^aeiouy]\Ble$/, m => m[0] + "el").replace(/tion|sion/g, "shun").replace(/ious|eous/g, "ius").replace(/igh/g, "aː").replace(/ough|augh/g, "oː").replace(/ck|ch|sh|th|ph|wh|qu/g, m => ({ ck: "k", ch: "C", sh: "s", th: "h", ph: "f", wh: "w", qu: "kw" })[m]).replace(/([^aeiouy])\1/g, "$1").replace(/^kn|^wr|^gn/, "n").replace(/mb$/, "m");
    let v = 0; for (const m of x.matchAll(/[aeiou]+|y(?![aeiou])|ː|[^aeiouː]/g)) { const g = m[0]; if (g === "ː") c.long++; else if (/^[aeiouy]/.test(g) && !(g === "y" && m.index === 0)) { v++; if (/ia|io|eo|iu|ua$|uo/.test(g)) v++; if (g.length > 1) c.long++; if (/[ao]/.test(g)) c.open++; } else if (/[ptkbdgcCjx]/.test(g)) c.stops++; else if (/[szfhv]/.test(g)) c.hiss++; else c.soft++; }
    c.vowels += Math.max(1, v);
  }
  const inner = low.replace(/["“”»«)\]']+(?=\s|$)/g, ""); c.sentence = inner.split(/[.!?…]+(?=\s|$)|\n/).filter(x => /[\p{L}\p{N}]/u.test(x)).length || 1; c.comma = (inner.match(/[,;:](?=\s)|\s[–—-](?=\s)|\(/g) ?? []).length; return c;
}
/** Speaking time without the rests between sentences. */
const talk = (c, v) => NAMES.reduce((a, n) => n === "sentence" ? a : a + c[n] * v.w[n], 0) * v.pace;
/** Length of the recording a voice makes, with its silence after each sentence. */
export function seconds(text, v) { if (!/[\p{L}\p{N}]/u.test(text)) return 0; const c = counts(text, v.lang); return talk(c, v) + c.sentence * v.gap; }
/** The same without the silence at the very end, which can be cut off. */
export const spokenSeconds = (text, v) => Math.max(0, seconds(text, v) - v.gap);

// Seconds per count, fitted on one open voice per language (build/fit.py).
const W = { en: [0.0652, 0.0173, 0, 0.0626, 0.0325, 0.0553, 0, 0.0437, 0.226, 0.3439], tr: [0.0519, 0.0031, 0.0227, 0.0497, 0.0395, 0.0581, 0, 0.0671, 0.252, 0.4498] };
/** pace: 1 is the voice the counts were fitted on, more is slower. gap: seconds of silence that come with every sentence. */
export const voice = (lang, pace = 1, gap = .5) => ({ lang, pace, gap, w: Object.fromEntries(NAMES.map((n, i) => [n, W[lang][i]])) });
/** Two texts for setting up a voice: ordinary sentences, and many short ones. */
export const READ = {
  en: ["The old bridge over the river was closed last winter, because the stones had begun to move. People from the village now walk nearly two kilometers to reach the market on the other side. Some of them have started to sell their bread and cheese by the road instead, and visitors say it is the best food they have found on the whole journey.", "Look up. Do you see it? Good. Wait here. It is late. Come with me. Not yet. Are you ready? Yes. Let us go. Mind the step. This way."],
  tr: ["Nehrin üzerindeki eski köprü, taşları oynamaya başladığı için geçen kış kapatıldı. Köyde yaşayanlar artık karşı kıyıdaki pazara ulaşmak için yaklaşık iki kilometre yürüyor. Bazıları ekmeğini ve peynirini yol kenarında satmaya başladı, gelen ziyaretçiler de bütün yolculuk boyunca yedikleri en güzel yemeğin bu olduğunu söylüyor.", "Yukarı bak. Gördün mü? Güzel. Burada bekle. Geç oldu. Benimle gel. Henüz değil. Hazır mısın? Evet. Haydi gidelim. Basamağa dikkat et. Bu taraftan."] };
const READ_TIME = { en: [16.83, 9.51], tr: [20.3, 12.53] };       // what the voice the counts were fitted on took for them
/** Pace and gap from how long a voice took for the two READ texts; null when the times cannot be right. */
export function calibrate(t1, t2, lang) {
  if (!(t1 > 0 && t2 > 0)) return null; const own = W[lang].at(-1), [n, m] = READ[lang].map(t => counts(t, lang).sentence), A = READ_TIME[lang][0] - own * n, B = READ_TIME[lang][1] - own * m, det = A * m - B * n, pace = (t1 * m - t2 * n) / det, gap = (A * t2 - B * t1) / det;
  return pace > .3 && pace < 4 && gap > -.15 && gap < 3 ? { pace, gap: Math.max(0, gap) } : null;
}

/** Turkish or English? */
export function language(text) { const t = text.toLowerCase(); const tr = (t.match(/[ğışçöü]/g) ?? []).length + (t.match(/(?<!\p{L})(ve|bir|bu|için|ile|de|da|çok|ne|ama)(?!\p{L})/gu) ?? []).length * 3, en = (t.match(/\b(the|and|of|to|is|a|in|you|it|for)\b/g) ?? []).length * 3; return tr > en ? "tr" : "en"; }

const clock = s => { const m = s.trim().match(/^(?:(\d+):)?(\d{1,2}):(\d{1,2})[,.](\d{1,3})/); return m ? +(m[1] ?? 0) * 3600 + +m[2] * 60 + +m[3] + +m[4].padEnd(3, "0") / 1000 : NaN; };
/** Lines of an SRT or WebVTT file: [{start, end, text}], or null when the text is not a subtitle file. */
export function subtitles(text) {
  const out = []; for (const block of text.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n").split(/\n\s*\n/)) {
    const ls = block.trim().split("\n"), i = ls.findIndex(l => l.includes("-->")); if (i < 0) continue; const [a, b] = ls[i].split("-->"), start = clock(a), end = clock(b); if (!(end >= start)) continue;
    const t = ls.slice(i + 1).join(" ").replace(/<[^>]+>|\{\\[^}]+\}/g, "").replace(/\s+/g, " ").trim(); if (t) out.push({ start, end, text: t });
  }
  return out.length ? out : null;
}

export const RANGE = .09;     // nine of ten new scripts were off by less than this
/** Does each subtitle line fit? `room` reaches to the next line; `speed` is how much faster the voice has to be. */
export function fitSubtitles(lines, v) {
  return lines.map((l, i) => { const need = spokenSeconds(l.text, v), slot = l.end - l.start, room = Math.max(slot, (lines[i + 1]?.start ?? l.end + 60) - l.start - .05); return { ...l, need, slot, room, speed: need / slot, state: need <= slot * 1.02 ? "fits" : need <= room ? "runs over" : need * (1 - RANGE) <= room ? "close" : "too long" }; });
}
/** One text against the time there is. */
export function fitScript(text, time, v) {
  const paras = text.split(/\n\s*\n/).map(p => p.trim()).filter(Boolean); let at = 0;
  const parts = paras.map(p => { const need = seconds(p, v), r = { text: p, start: at, need }; at += need; return r; }), need = at, words = (text.match(/[\p{L}\p{N}'’]+/gu) ?? []).length;
  const state = !time ? "" : need > time * (1 + RANGE) ? "too long" : need < time * (1 - RANGE) * .85 ? "short" : need > time * (1 - RANGE) ? (need > time ? "over" : "close") : "fits";
  return { parts, need, low: need * (1 - RANGE), high: need * (1 + RANGE), state, words, change: time && need ? Math.round(words * (time / need - 1)) : 0 };
}
