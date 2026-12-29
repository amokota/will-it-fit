// Whole scripts in five voices. Each voice is set up only with its times for the two READ texts. node eval/scripts.mjs
import { readdirSync, readFileSync } from "node:fs"; import { calibrate, seconds, voice } from "../site/core.js"; const dir = new URL("./scripts/", import.meta.url), W = t => t.split(/\s+/).length, all = { sounds: [], letters: [], words: [] };
const med = a => { a = [...a].sort((x, y) => x - y); return [a[a.length >> 1], a[Math.min(a.length - 1, Math.floor(a.length * .9))], a.at(-1)].map(x => (x * 100).toFixed(1).padStart(5) + "%").join(" "); };
console.log("error: typical, nine of ten, worst");
for (const f of readdirSync(dir).filter(f => f.startsWith("took-"))) {
  const [A, B, ...D] = JSON.parse(readFileSync(new URL(f, dir), "utf8")), lang = f.slice(5, 7), c = calibrate(A[1], B[1], lang), E = { sounds: [], letters: [], words: [] }; if (!c) { console.log(f, "could not be set up"); continue; }
  const v = voice(lang, c.pace, c.gap), perLetter = (A[1] + B[1]) / (A[0].length + B[0].length), perWord = (A[1] + B[1]) / (W(A[0]) + W(B[0]));
  for (const [t, s] of D) { E.sounds.push(Math.abs(seconds(t, v) / s - 1)); E.letters.push(Math.abs(t.length * perLetter / s - 1)); E.words.push(Math.abs(W(t) * perWord / s - 1)); }
  for (const k in E) all[k].push(...E[k]); console.log(`${f.slice(5, -5).padEnd(22)} ${D.length} scripts of about ${Math.round(D.reduce((a, d) => a + d[1], 0) / D.length)} s   sounds ${med(E.sounds)}   letters ${med(E.letters)}   words ${med(E.words)}   (pace ${c.pace.toFixed(2)}, gap ${c.gap.toFixed(2)})`);
}
console.log(`all ${all.sounds.length}`.padEnd(48), `sounds ${med(all.sounds)}   letters ${med(all.letters)}   words ${med(all.words)}`);
