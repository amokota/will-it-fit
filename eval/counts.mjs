// stdin: {lang, texts} -> counts per text, for the fitting script
import { readFileSync } from "node:fs"; import { counts, NAMES, spoken } from "../site/core.js"; const { lang, texts, say } = JSON.parse(readFileSync(0, "utf8")); console.log(JSON.stringify(say ? texts.map(t => spoken(t, lang)) : texts.map(t => { const c = counts(t, lang); return NAMES.map(n => c[n]); })));
