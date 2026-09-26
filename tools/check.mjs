// Lesson + demo validator.   node tools/check.mjs [lesson-id …]      (no ids = whole course)
// Every formula is type-checked with the site's own KaTeX (vendor/katex via math.js).
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const { COURSE } = await import(pathToFileURL(path.join(ROOT, "content/manifest.js")).href);
// Formulas are type-checked with the same local KaTeX build the site uses (vendor/katex via math.js).
let texStrict = null;
try { ({ texStrict } = await import(pathToFileURL(path.join(ROOT, "math.js")).href)); } catch (e) { console.log("(KaTeX not loaded: " + e.message + ")"); }
const katex = texStrict ? { renderToString: (tex, o) => texStrict(tex, o.displayMode) } : null;

const lessons = COURSE.stages.flatMap((s) => s.lessons.map((l, i) => ({ ...l, stage: s.n, num: `${s.n}.${i + 1}` })));
const ids = new Set(lessons.map((l) => l.id));
const order = new Map(lessons.map((l, i) => [l.id, i]));
const want = process.argv.slice(2);
const targets = want.length ? lessons.filter((l) => want.includes(l.id)) : lessons;
for (const w of want) if (!ids.has(w)) console.log("unknown lesson id:", w);

function parseLesson(src) {
  src = src.replace(/\r\n?/g, "\n").replace(/^﻿/, "");
  const meta = {};
  const fm = src.match(/^---\n([\s\S]*?)\n---\n/);
  if (fm) { for (const line of fm[1].split("\n")) { const m = line.match(/^(\w+):\s*(.*)$/); if (m) meta[m[1]] = m[2].trim(); } src = src.slice(fm[0].length); }
  const tm = src.match(/^#\s+(.+)$/m);
  const parts = src.split(/^##\s+@(\w+)\s*$/m);
  const sections = {};
  for (let k = 1; k < parts.length; k += 2) sections[parts[k].toLowerCase()] = parts[k + 1].trim();
  return { meta, title: tm ? tm[1].trim() : null, sections, hasFM: !!fm, body: src };
}
const items = (t) => (t || "").split("\n").filter((l) => /^[-*]\s+/.test(l));
function quiz(t) {
  const qs = []; let cur = null;
  for (const raw of (t || "").split("\n")) {
    const l = raw.trim(); let m;
    if ((m = l.match(/^\d+[.)]\s+(.*)$/))) { cur = { q: m[1], opts: 0, correct: 0, explain: false }; qs.push(cur); }
    else if (cur && (m = l.match(/^[-*]\s+\[([ xX])\]\s+/))) { cur.opts++; if (m[1] !== " ") cur.correct++; }
    else if (cur && l.startsWith(">")) cur.explain = true;
  }
  return qs;
}
function mathSegments(text) {
  const out = [];
  // strip code first
  let s = text.replace(/```[\s\S]*?```/g, "").replace(/`[^`\n]+`/g, "");
  s = s.replace(/\$\$([\s\S]+?)\$\$/g, (_, m) => { out.push({ tex: m, display: true }); return " "; });
  s = s.replace(/\\\$/g, "");
  s = s.replace(/\\\((.+?)\\\)/g, (_, m) => { out.push({ tex: m, display: false }); return " "; });
  s = s.replace(/\$(?=\S)((?:[^$\\]|\\.)+?)(?<=\S)\$(?!\d)/g, (_, m) => { out.push({ tex: m, display: false }); return " "; });
  return { out, rest: s };
}

let errors = 0, warnings = 0;
const report = [];
const E = (id, lang, msg) => { errors++; report.push(`  ✗ [${id}/${lang}] ${msg}`); };
const W = (id, lang, msg) => { warnings++; report.push(`  · [${id}/${lang}] ${msg}`); };
const demoChecked = new Set();

async function checkDemo(name, owner) {
  if (demoChecked.has(name)) return;
  demoChecked.add(name);
  const f = path.join(ROOT, "demos", name + ".js");
  if (!fs.existsSync(f)) { E(owner, "demo", `demo file demos/${name}.js is missing`); return; }
  const src = fs.readFileSync(f, "utf8");
  if (!/export\s+default\s+(async\s+)?function/.test(src)) E(owner, "demo", `${name}.js has no "export default function mount(root, lang)"`);
  if (/#[0-9a-fA-F]{3,8}\b(?![^<]*>)/.test(src.replace(/\/\/.*$/gm, "").replace(/&#\d+;/g, "").replace(/#[a-z]+-[\w-]+/gi, "")) && /(fill|stroke|color|background)\s*[:=]\s*["']?#[0-9a-fA-F]{3,8}/.test(src)) E(owner, "demo", `${name}.js hard-codes a hex colour; use CSS variables / classes`);
  if (!src.includes("demo-tip")) W(owner, "demo", `${name}.js has no .demo-tip line`);
  if (!/lang\s*===\s*["']en["']|tr\(lang\)/.test(src)) W(owner, "demo", `${name}.js may not be bilingual (no lang === "en" / tr(lang))`);
  const bad = src.match(/(?<!\\)\\(times|text|frac|dfrac|tfrac|theta|tau|beta|rho|right|bmod|bar|vec|varepsilon|underbrace|overbrace|approx|cdot|sqrt|sum|lfloor|rfloor|log|max|min|mathbb|operatorname|left|infty|alpha|lambda|mu|sigma|pi|pmod|ldots|dots|quad|equiv|le|ge|pm|oplus|mid|Hash|SHA|HASH|xrightarrow|boxed|begin|end)(?![a-zA-Z])/);
  if (bad) E(owner, "demo", `${name}.js has a single-backslash LaTeX command "${bad[0]}" inside JS — write it with a doubled backslash (in JS strings \\t, \\f, \\b become control characters and other backslashes vanish)`);
  if (/\bfetch\(|XMLHttpRequest|WebSocket/.test(src)) E(owner, "demo", `${name}.js makes network requests`);
  try { await import(pathToFileURL(f).href + "?t=" + Date.now()); } catch (e) { E(owner, "demo", `${name}.js fails to import: ${e.message}`); }
}

for (const L of targets) {
  const isLast = order.get(L.id) === lessons.length - 1, isFirst = order.get(L.id) === 0;
  for (const lang of ["zh", "en"]) {
    const file = path.join(ROOT, "content/lessons", lang, L.id + ".md");
    if (!fs.existsSync(file)) { E(L.id, lang, "file missing: " + path.relative(ROOT, file)); continue; }
    const raw = fs.readFileSync(file, "utf8");
    const P = parseLesson(raw), S = P.sections, meta = P.meta;
    if (!P.hasFM) E(L.id, lang, "missing front matter (--- … ---)");
    if (meta.id !== L.id) E(L.id, lang, `front-matter id "${meta.id}" ≠ manifest id`);
    const wantTitle = lang === "en" ? L.titleEn : L.title;
    if (P.title !== wantTitle) E(L.id, lang, `title "${P.title}" ≠ manifest "${wantTitle}"`);
    for (const p of (meta.prereqs || "").split(/[,\s]+/).filter(Boolean)) {
      if (!ids.has(p)) E(L.id, lang, `prereq "${p}" is not a lesson id`);
      else if (order.get(p) >= order.get(L.id)) E(L.id, lang, `prereq "${p}" comes after this lesson`);
    }
    const need = ["hook", "bridge", "intuition", "mechanics", "analogy", "misconceptions", "takeaways", "quiz", "further"];
    if (!isLast) need.push("next");
    for (const s of need) if (!S[s]) E(L.id, lang, `missing section "## @${s}"`);
    const heads = [...(S.mechanics || "").matchAll(/^###\s+(.+)$/gm)];
    if (S.mechanics && (heads.length < 3 || heads.length > 7)) E(L.id, lang, `mechanics should have 3–7 "###" subsections (has ${heads.length})`);
    const mc = items(S.misconceptions).length; if (S.misconceptions && (mc < 4 || mc > 6)) E(L.id, lang, `misconceptions: ${mc} items (want 4–6)`);
    const tk = items(S.takeaways).length; if (S.takeaways && (tk < 3 || tk > 6)) E(L.id, lang, `takeaways: ${tk} items (want 3–6)`);
    const fr = items(S.further); if (S.further && (fr.length < 3 || fr.length > 7)) E(L.id, lang, `further: ${fr.length} items (want 3–7)`);
    if (fr.some((f) => !/\]\(https?:\/\//.test(f))) E(L.id, lang, "every further-reading item needs a [label](https://…) link");
    const qz = quiz(S.quiz);
    if (S.quiz && (qz.length < 4 || qz.length > 6)) E(L.id, lang, `quiz: ${qz.length} questions (want 4–6)`);
    qz.forEach((q, i) => {
      if (q.opts !== 4) E(L.id, lang, `quiz Q${i + 1}: ${q.opts} options (want exactly 4)`);
      if (q.correct !== 1) E(L.id, lang, `quiz Q${i + 1}: ${q.correct} correct answers marked [x] (want 1)`);
      if (!q.explain) E(L.id, lang, `quiz Q${i + 1}: no "> explanation" line`);
      if (/\b(option|选项)\s*[A-D]\b|[（(][A-D][)）]/.test(q.q)) W(L.id, lang, `quiz Q${i + 1}: don't refer to option letters (options are shuffled)`);
    });
    const body = [S.intuition, S.mechanics, S.analogy].join("\n");
    if (lang === "zh") {
      const cjk = (body.match(/[一-鿿]/g) || []).length;
      const min = meta.short === "true" ? 1500 : 2400;
      if (cjk < min) E(L.id, lang, `too short: ${cjk} Chinese characters in intuition+mechanics+analogy (want ≥ ${min})`);
    } else {
      const words = (body.replace(/<[^>]+>/g, " ").match(/[A-Za-z][A-Za-z'’-]*/g) || []).length;
      const min = meta.short === "true" ? 1000 : 1700;
      if (words < min) E(L.id, lang, `too short: ${words} words in intuition+mechanics+analogy (want ≥ ${min})`);
      const cj = raw.match(/[一-鿿]/g);
      if (cj) E(L.id, lang, `English file contains ${cj.length} Chinese characters (e.g. "${cj.slice(0, 6).join("")}")`);
    }
    // links
    const refs = [...raw.matchAll(/\[\[([a-z0-9-]+)(?:\|[^\]]+)?\]\]/g)].map((m) => m[1]);
    for (const r of refs) if (!ids.has(r)) E(L.id, lang, `[[${r}]] is not a lesson id`);
    const uniq = new Set(refs.filter((r) => r !== L.id));
    if (uniq.size < 3) E(L.id, lang, `only ${uniq.size} distinct [[lesson]] links (want ≥ 3)`);
    if (!isFirst && ![...uniq].some((r) => order.get(r) < order.get(L.id))) E(L.id, lang, "no [[link]] back to an earlier lesson");
    if (!isLast && ![...uniq].some((r) => order.get(r) > order.get(L.id))) E(L.id, lang, "no [[link]] forward to a later lesson");
    if (/(阶段|回扣)\s*\d+\.\d+|\bStage\s+\d+\.\d+/.test(raw)) W(L.id, lang, 'plain "Stage X.Y" text found — use [[lesson-id]] links instead');
    if (/右边|右侧|左边的演示|on the right|to the right/i.test(raw)) W(L.id, lang, 'mentions a demo "on the right" — demos appear below/inline');
    // visuals
    const figs = (raw.match(/<figure\b/g) || []).length, inl = (raw.match(/^::demo\[[a-z0-9-]+\]\s*$/gm) || []).length;
    const disp = (raw.match(/\$\$/g) || []).length / 2, tables = (raw.match(/^\|.*\|\s*$\n^\|?\s*:?-{2,}/gm) || []).length;
    if (figs + inl < 1) E(L.id, lang, "no <figure> diagram and no ::demo[…] inline widget (want ≥ 1 visual in the body)");
    if (figs + inl + disp + tables < 3 && meta.short !== "true") W(L.id, lang, `only ${figs + inl + disp + tables} visual elements (figures+inline demos+display formulas+tables); aim for ≥ 3`);
    if (/(fill|stroke|color|background)\s*[:=]\s*["']?#[0-9a-fA-F]{3,8}/.test(raw)) E(L.id, lang, "hard-coded hex colour in an SVG/HTML block — use fx-* classes or CSS variables");
    const ctl = raw.match(/[\x08\x0b\x0c]|\t[a-z]+/);
    if (ctl) E(L.id, lang, `control character in the text (a LaTeX backslash eaten by a script? e.g. \\times → TAB+"imes"): ${JSON.stringify(raw.slice(Math.max(0, ctl.index - 20), ctl.index + 20))}`);
    if (/<script/i.test(raw)) E(L.id, lang, "<script> is not allowed in lessons");
    // math
    const { out: maths, rest } = mathSegments(raw.replace(/^---[\s\S]*?\n---\n/, ""));
    for (const para of rest.split(/\n\s*\n/)) {
      if (/^\s*</.test(para)) continue;
      const n = (para.match(/(?<!\\)\$/g) || []).length;
      if (n % 2) W(L.id, lang, `odd number of "$" in a paragraph (unbalanced math or a literal dollar sign — write money as "USD 100" / "100 美元"): "${para.trim().slice(0, 70)}…"`);
    }
    if (katex) for (const m of maths) {
      try { katex.renderToString(m.tex, { displayMode: m.display, throwOnError: true }); }
      catch (e) { E(L.id, lang, `KaTeX error in "${m.tex.trim().slice(0, 60)}": ${e.message.split("\n")[0]}`); }
    }
    if (L.difficulty >= 2 && maths.filter((m) => m.display).length === 0 && meta.noformula !== "true") W(L.id, lang, "no display formula ($$…$$) — fine only if the topic really has none (set noformula: true)");
    // demos
    for (const d of [...(meta.demo || "").split(/[,\s]+/).filter(Boolean), ...[...raw.matchAll(/^::demo\[([a-z0-9-]+)\]/gm)].map((m) => m[1])]) await checkDemo(d, L.id);
    if (!meta.demo) E(L.id, lang, "front matter has no demo: (every lesson has a main hands-on demo)");
  }
}

console.log(report.join("\n"));
console.log(`\n${targets.length} lesson(s) checked · ${errors} error(s) · ${warnings} warning(s)${katex ? " · formulas type-checked with KaTeX (vendor/katex)" : " · (formulas NOT type-checked — KaTeX failed to load)"}`);
process.exit(errors ? 1 : 0);
