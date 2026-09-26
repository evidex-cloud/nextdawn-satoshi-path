// Droplet Labs · 聪之路 · Satoshi Path —— renderer · UI v4 (Droplet Labs brand language, same as New Finance Path v3)
// Lessons are Markdown files: content/lessons/zh/<id>.md and content/lessons/en/<id>.md (format: AUTHORING.md).
// This file only renders; all course content lives in content/. UI strings use t(zh, en).

import { COURSE } from "./content/manifest.js?v=34";
import { GLOSSARY } from "./content/glossary.js?v=34";
import { typesetAll } from "./math.js?v=2"; // KaTeX, bundled locally (vendor/katex); demos reach it through window.SP.renderMath

const V = "36"; // content version: bump after editing lessons/ or demos/ (busts the browser cache for fetch/import)
const PKEY = "satoshi-path-v1";

const LOGO_H = "assets/logo-horizontal-dark-t.png";
const LOGO_S = "assets/logo-stacked-dark-t.png";
const MARK = "assets/mark-btc.svg";
const LINKS = { site: "https://dropletlabs.xyz/", paths: "https://evidex-cloud.github.io/" };

const app = document.getElementById("app");

/* ---------------- state ---------------- */
function loadState() {
  const base = { done: {}, quiz: {}, goal: null, lang: "zh", brief: false };
  try { return Object.assign(base, JSON.parse(localStorage.getItem(PKEY)) || {}); } catch { return base; }
}
function saveState(s) { try { localStorage.setItem(PKEY, JSON.stringify(s)); } catch { /* private mode */ } }
let state = loadState();
if (!state.quiz) state.quiz = {};
// ?lang=en / ?lang=zh picks the language directly (handy for shared links)
try { const q = new URLSearchParams(location.search).get("lang"); if (q === "en" || q === "zh") { state.lang = q; saveState(state); } } catch { /* */ }

/* ---------------- i18n ---------------- */
const lang = () => (state.lang === "en" ? "en" : "zh");
const t = (zh, en) => (lang() === "en" ? en : zh);
const L = (o, k) => (lang() === "en" && o[k + "En"] != null ? o[k + "En"] : o[k]);
const DIFF = { 1: ["基础", "Basic"], 2: ["进阶", "Intermediate"], 3: ["高级", "Advanced"] };
const diffLabel = (d) => t(DIFF[d][0], DIFF[d][1]);
const stars = (d) => `<span class="stars" title="${diffLabel(d)}" aria-label="${diffLabel(d)}">${[1, 2, 3].map((i) => `<i class="${i <= d ? "" : "off"}"></i>`).join("")}</span>`;

/* ---------------- course helpers ---------------- */
const tierOf = (id) => COURSE.tiers.find((x) => x.id === id);
const allLessons = () => COURSE.stages.flatMap((s) => s.lessons);
const LESSON_INDEX = new Map();
COURSE.stages.forEach((s) => s.lessons.forEach((l, i) => LESSON_INDEX.set(l.id, { lesson: l, stage: s, num: `${s.n}.${i + 1}` })));
const findLesson = (id) => LESSON_INDEX.get(id) || null;
const codeOf = (id) => findLesson(id)?.num || "";
const relevant = (lesson) => !state.goal || (lesson.personas || []).includes(state.goal);
const doneCount = (list) => list.filter((l) => state.done[l.id]).length;
const nextLesson = () => allLessons().find((l) => !state.done[l.id]) || null;
const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return ""; } };

/* ---------------- formulas ---------------- */
function renderMath(root) { typesetAll(root); }
// demos typeset math they inject with window.SP.renderMath(el) (see demos/_viz.js typeset())
window.SP = { renderMath: (el) => renderMath(el), lang: () => lang(), isDark: () => false };

/* ---------------- Markdown ---------------- */
const escHTML = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const escAttr = escHTML;

// inline: protect code / math / wiki-links first, then markdown, then restore
function inline(src) {
  if (!src) return "";
  const store = [];
  const keep = (html) => `\u0000${store.push(html) - 1}\u0000`;
  let s = src;
  s = s.replace(/\\\$/g, () => keep("$"));
  s = s.replace(/`([^`]+)`/g, (_, c) => keep(`<code>${escHTML(c)}</code>`));
  s = s.replace(/\\\((.+?)\\\)/g, (_, m) => keep(mathSpan(m, false)));
  // pandoc-style $...$: opening $ not followed by space, closing $ not preceded by space and not followed by a digit
  s = s.replace(/\$(?=\S)((?:[^$\\]|\\.)+?)(?<=\S)\$(?!\d)/g, (_, m) => keep(mathSpan(m, false)));
  s = s.replace(/\[\[([a-z0-9-]+)(?:\|([^\]]+))?\]\]/g, (_, id, text) => keep(xrefLink(id, text)));
  s = escHTML(s);
  // whitelisted inline tags
  s = s.replace(/&lt;(\/?)(sub|sup|kbd|br|mark|small)\s*\/?&gt;/g, "<$1$2>");
  s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (_, alt, url) => `<img src="${url}" alt="${alt}" loading="lazy">`);
  s = s.replace(/\[([^\]]+)\]\(((?:[^()\s]|\([^()\s]*\))+)\)/g, (_, text, url) => // allows one level of (…) in URLs, e.g. Wikipedia
    /^#/.test(url) ? `<a href="${url}">${text}</a>` : `<a href="${url}" target="_blank" rel="noopener">${text}</a>`);
  s = s.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  s = s.replace(/(^|[^*\w])\*(?!\s)(.+?)(?<!\s)\*(?!\*)/g, "$1<em>$2</em>");
  s = s.replace(/\u0000(\d+)\u0000/g, (_, i) => store[+i]);
  // nested restores (e.g. code inside link text)
  s = s.replace(/\u0000(\d+)\u0000/g, (_, i) => store[+i]);
  return s;
}
function mathSpan(tex, display) {
  return display
    ? `<div class="math math-display" data-tex="${escAttr(tex.trim())}">${escHTML(tex.trim())}</div>`
    : `<span class="math math-inline" data-tex="${escAttr(tex.trim())}">${escHTML(tex.trim())}</span>`;
}
function xrefLink(id, text) {
  const hit = findLesson(id);
  if (!hit) return `<span class="xref-missing" title="missing lesson: ${escAttr(id)}">${escHTML(text || id)}</span>`;
  const label = text ? escHTML(text) : escHTML(L(hit.lesson, "title"));
  return `<a class="xref" href="#lesson/${id}" title="${t("阶段", "Stage")} ${hit.num} · ${escAttr(L(hit.lesson, "title"))}"><span class="xref-num">${hit.num}</span>${label}</a>`;
}

const CALLOUTS = {
  key:     ["🔑", "核心结论", "Key idea"],
  example: ["🧮", "算一算", "Worked example"],
  think:   ["🤔", "想一想", "Think first"],
  recall:  ["↩️", "回顾", "Recall"],
  warn:    ["⚠️", "注意", "Watch out"],
  history: ["📜", "历史", "History"],
  deep:    ["🔬", "深挖一层", "Going deeper"],
  fact:    ["📌", "最新现状", "State of play"],
  alice:   ["👩‍💻", "Alice 的这笔交易", "Alice's transaction"],
  formula: ["∑", "公式", "Formula"],
};

const HTML_BLOCK = /^<(figure|svg|div|table|details|aside|p)\b/i;
const LIST_RE = /^(\s*)([-*+]|\d+[.)])\s+(.*)$/;

function md(text) {
  if (!text) return "";
  const lines = text.replace(/\r\n?/g, "\n").split("\n");
  let i = 0, out = "";
  const isBlank = (l) => !l || !l.trim();
  const startsBlock = (l) => /^(#{2,4}\s|```|\$\$|>|\||::demo\[)/.test(l.trim()) || HTML_BLOCK.test(l.trim()) || LIST_RE.test(l);

  while (i < lines.length) {
    const line = lines[i], tl = line.trim();
    if (isBlank(line)) { i++; continue; }

    // fenced code
    if (tl.startsWith("```")) {
      const langTag = tl.slice(3).trim(); const buf = []; i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) buf.push(lines[i++]);
      i++;
      out += `<pre class="code"${langTag ? ` data-lang="${escAttr(langTag)}"` : ""}><code>${escHTML(buf.join("\n"))}</code></pre>`;
      continue;
    }
    // display math
    if (tl.startsWith("$$")) {
      let body = tl.slice(2);
      if (body.trim().endsWith("$$") && body.trim().length >= 2) { body = body.trim().slice(0, -2); i++; }
      else {
        const buf = [body]; i++;
        while (i < lines.length && !lines[i].trim().endsWith("$$")) buf.push(lines[i++]);
        if (i < lines.length) { buf.push(lines[i].trim().slice(0, -2)); i++; }
        body = buf.join("\n");
      }
      out += mathSpan(body, true);
      continue;
    }
    // inline demo directive
    const dm = tl.match(/^::demo\[([a-z0-9-]+)\]$/);
    if (dm) { out += `<div class="inline-demo" data-demo="${dm[1]}"></div>`; i++; continue; }
    // raw HTML block (figure / svg / table / details …) — passed through verbatim until its tag closes
    const hm = tl.match(HTML_BLOCK);
    if (hm) {
      const tag = hm[1].toLowerCase(); const buf = []; let depth = 0;
      const openRe = new RegExp(`<${tag}\\b`, "gi"), closeRe = new RegExp(`</${tag}>`, "gi");
      do {
        const l = lines[i];
        depth += (l.match(openRe) || []).length - (l.match(closeRe) || []).length;
        buf.push(l); i++;
      } while (i < lines.length && depth > 0);
      out += processRawHTML(buf.join("\n"));
      continue;
    }
    // headings
    const h = tl.match(/^(#{2,4})\s+(.*)$/);
    if (h) {
      const lvl = h[1].length, txt = h[2];
      const tag = lvl === 2 ? "h3" : lvl === 3 ? "h4" : "h5";
      const slug = "s-" + slugify(txt);
      out += `<${tag} class="subhead lvl${lvl}" id="${slug}">${inline(txt)}</${tag}>`;
      i++; continue;
    }
    // blockquote / callout
    if (tl.startsWith(">")) {
      const buf = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) buf.push(lines[i++].trim().replace(/^>\s?/, ""));
      const cm = buf[0].match(/^\[!(\w+)\]\s*(.*)$/);
      if (cm && CALLOUTS[cm[1].toLowerCase()]) {
        const type = cm[1].toLowerCase(), [icon, zh, en] = CALLOUTS[type];
        const title = cm[2] ? inline(cm[2]) : t(zh, en);
        const body = buf.slice(1);
        if (type === "think") {
          const sep = body.findIndex((l) => /^-{3,}$/.test(l.trim()));
          const q = sep >= 0 ? body.slice(0, sep) : body, a = sep >= 0 ? body.slice(sep + 1) : [];
          out += `<div class="callout callout-think"><div class="callout-title"><span class="ci">${icon}</span>${title}</div>${md(q.join("\n"))}` +
            (a.length ? `<details class="reveal"><summary>${t("想好了？点开看答案", "Got an answer? Reveal")}</summary><div class="reveal-body">${md(a.join("\n"))}</div></details>` : "") + `</div>`;
        } else {
          out += `<div class="callout callout-${type}"><div class="callout-title"><span class="ci">${icon}</span>${title}</div>${md(body.join("\n"))}</div>`;
        }
      } else out += `<blockquote>${md(buf.join("\n"))}</blockquote>`;
      continue;
    }
    // table
    if (tl.startsWith("|") && i + 1 < lines.length && /^\|?\s*:?-{2,}/.test(lines[i + 1].trim())) {
      const rows = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) rows.push(lines[i++].trim());
      const split = (r) => r.replace(/^\|/, "").replace(/\|$/, "").split(/(?<!\\)\|/).map((c) => c.trim().split(/(\$[^$]*\$)/).map((part, k) => (k % 2 ? part : part.replace(/\\\|/g, "|"))).join(""));
      const head = split(rows[0]), aligns = split(rows[1]).map((c) => (/^:-+:$/.test(c) ? "center" : /-+:$/.test(c) ? "right" : ""));
      const th = head.map((c, k) => `<th${aligns[k] ? ` style="text-align:${aligns[k]}"` : ""}>${inline(c)}</th>`).join("");
      const body = rows.slice(2).map((r) => `<tr>${split(r).map((c, k) => `<td${aligns[k] ? ` style="text-align:${aligns[k]}"` : ""}>${inline(c)}</td>`).join("")}</tr>`).join("");
      out += `<div class="table-wrap"><table><thead><tr>${th}</tr></thead><tbody>${body}</tbody></table></div>`;
      continue;
    }
    // lists
    if (LIST_RE.test(line)) {
      const buf = [];
      while (i < lines.length) {
        const l = lines[i];
        if (isBlank(l)) {
          // a blank line ends the list unless the next line continues it
          if (i + 1 < lines.length && (LIST_RE.test(lines[i + 1]) || /^\s{2,}\S/.test(lines[i + 1]))) { buf.push(""); i++; continue; }
          break;
        }
        if (!LIST_RE.test(l) && !/^\s{2,}\S/.test(l) && buf.length && startsBlock(l)) break;
        buf.push(l); i++;
      }
      out += renderList(buf);
      continue;
    }
    // paragraph
    const buf = [];
    while (i < lines.length && !isBlank(lines[i]) && !(buf.length && startsBlock(lines[i]))) buf.push(lines[i++].trim());
    out += `<p>${inline(buf.join(" "))}</p>`;
  }
  return out;
}
function renderList(lines) {
  // group into items by the minimum indent
  const items = []; let cur = null;
  const baseIndent = Math.min(...lines.filter((l) => LIST_RE.test(l)).map((l) => l.match(/^\s*/)[0].length));
  let ordered = false;
  for (const l of lines) {
    const m = l.match(LIST_RE);
    if (m && m[1].length === baseIndent) {
      if (cur === null) ordered = /\d/.test(m[2]);
      cur = { first: m[3], rest: [] }; items.push(cur);
    } else if (cur) cur.rest.push(l.slice(Math.min(baseIndent + 2, l.match(/^\s*/)[0].length)));
  }
  const tag = ordered ? "ol" : "ul";
  const lis = items.map((it) => {
    const task = it.first.match(/^\[([ xX])\]\s+(.*)$/);
    const head = task ? `<span class="task ${task[1] !== " " ? "on" : ""}">${task[1] !== " " ? "☑" : "☐"}</span> ${inline(task[2])}` : inline(it.first);
    const rest = it.rest.filter((x) => x.trim()).length ? md(it.rest.join("\n")) : "";
    return `<li>${head}${rest}</li>`;
  }).join("");
  return `<${tag}>${lis}</${tag}>`;
}
function processRawHTML(html) {
  // allow $…$ / $$…$$ inside figcaptions & table cells of raw HTML blocks
  return html.replace(/\$\$([\s\S]+?)\$\$/g, (_, m) => mathSpan(m, true))
    .replace(/(<(?:figcaption|td|th|li|p|span|div)[^>]*>)([^<]*)/g, (all, open, txt) =>
      /\$|\[\[|\*\*|`/.test(txt) ? open + inlineKeepText(txt) : all);
}
function inlineKeepText(txt) { return inline(txt.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&")); }
function slugify(s) { return s.toLowerCase().replace(/[`*$\\{}()[\]]/g, "").replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "").slice(0, 60); }

/* ---------------- lesson file parser ---------------- */
// ---\nkey: value\n---\n# Title\n> hook\n## @section …
function parseLesson(src) {
  src = src.replace(/\r\n?/g, "\n").replace(/^﻿/, "");
  const meta = {};
  const fm = src.match(/^---\n([\s\S]*?)\n---\n/);
  if (fm) {
    for (const line of fm[1].split("\n")) {
      const m = line.match(/^(\w+):\s*(.*)$/);
      if (m) meta[m[1]] = m[2].trim();
    }
    src = src.slice(fm[0].length);
  }
  const lesson = { meta, sections: {} };
  const tm = src.match(/^#\s+(.+)$/m);
  if (tm) lesson.title = tm[1].trim();
  const parts = src.split(/^##\s+@(\w+)\s*$/m);
  lesson.preamble = parts[0].replace(/^#\s+.+$/m, "").trim();
  for (let k = 1; k < parts.length; k += 2) lesson.sections[parts[k].toLowerCase()] = parts[k + 1].trim();
  lesson.hook = lesson.sections.hook || lesson.preamble.replace(/^>\s?/gm, "").trim();
  return lesson;
}
function parseQuiz(text) {
  const qs = []; let cur = null;
  for (const raw of (text || "").split("\n")) {
    const l = raw.trim();
    if (!l) continue;
    let m;
    if ((m = l.match(/^\d+[.)]\s+(.*)$/))) { cur = { q: m[1], options: [], answer: -1, explain: "" }; qs.push(cur); }
    else if (cur && (m = l.match(/^[-*]\s+\[([ xX])\]\s+(.*)$/))) { if (m[1] !== " ") cur.answer = cur.options.length; cur.options.push(m[2]); }
    else if (cur && l.startsWith(">")) cur.explain += (cur.explain ? " " : "") + l.replace(/^>\s?/, "");
    else if (cur && !cur.options.length) cur.q += " " + l;
  }
  return qs.filter((q) => q.options.length >= 2 && q.answer >= 0);
}
function listItems(text) {
  const items = []; let cur = null;
  for (const raw of (text || "").split("\n")) {
    const m = raw.match(/^[-*]\s+(.*)$/);
    if (m) { cur = m[1]; items.push(cur); }
    else if (raw.trim() && items.length) items[items.length - 1] += " " + raw.trim();
  }
  return items;
}

/* ---------------- glossary cards (decorate DOM after render; lesson text is untouched) ---------------- */
const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function lessonTextNodes(root) {
  const SKIP_TAG = new Set(["CODE", "PRE", "A", "H1", "H2", "H3", "H4", "H5", "BUTTON", "INPUT", "LABEL", "SELECT", "TEXTAREA", "SCRIPT", "STYLE", "SVG", "SUMMARY"]);
  const SKIP_SEL = ".katex,.math,.section-h,.breadcrumb,.lsn-meta,.lsn-tag,.view-switch,.lsn-nav,.demo-mount,.inline-demo,.demo,.quiz,.gloss,.xref,.further,.callout-title,figure,.next-card,.bridge-h";
  const out = [];
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(n) {
      if (!n.nodeValue || !n.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
      let p = n.parentElement;
      while (p && p !== root) { if (SKIP_TAG.has(p.tagName)) return NodeFilter.FILTER_REJECT; p = p.parentElement; }
      if (n.parentElement && n.parentElement.closest(SKIP_SEL)) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    },
  });
  while (w.nextNode()) out.push(w.currentNode);
  return out;
}
function wrapInNode(node, regex, makeEl) {
  const text = node.nodeValue;
  regex.lastIndex = 0;
  let m, last = 0, any = false;
  const frag = document.createDocumentFragment();
  while ((m = regex.exec(text))) {
    const el = makeEl(m);
    if (!el) continue;
    if (m.index > last) frag.appendChild(document.createTextNode(text.slice(last, m.index)));
    frag.appendChild(el);
    last = m.index + m[0].length; any = true;
  }
  if (any) {
    if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
    node.parentNode.replaceChild(frag, node);
  }
}
let glossCache = null;
function glossIndex() {
  const l = lang();
  if (glossCache && glossCache.lang === l) return glossCache;
  const byKey = new Map(), allTerms = [];
  GLOSSARY.forEach((e, idx) => {
    const o = e[l]; if (!o || !o.terms || !o.terms.length) return;
    for (const term of o.terms) {
      const key = l === "en" ? term.toLowerCase() : term;
      if (!byKey.has(key)) byKey.set(key, { idx, title: o.terms[0], def: o.def });
      allTerms.push(term);
    }
  });
  const alt = [...new Set(allTerms)].sort((a, b) => b.length - a.length).map(escRe).join("|");
  const re = alt ? (l === "en" ? new RegExp(`(?<![A-Za-z0-9-])(?:${alt})(?![A-Za-z0-9-])`, "gi") : new RegExp(`(?:${alt})`, "g")) : null;
  glossCache = { lang: l, re, byKey };
  return glossCache;
}
function decorateGlossary(root) {
  const { re, byKey } = glossIndex();
  if (!re) return;
  const l = lang(), used = new Set(); // one card per glossary entry per lesson (first occurrence)
  for (const node of lessonTextNodes(root)) {
    wrapInNode(node, re, (m) => {
      const hit = byKey.get(l === "en" ? m[0].toLowerCase() : m[0]);
      if (!hit || used.has(hit.idx)) return null;
      used.add(hit.idx);
      const span = document.createElement("span");
      span.className = "gloss"; span.tabIndex = 0; span.textContent = m[0];
      const card = document.createElement("span");
      card.className = "gloss-card"; card.setAttribute("role", "note");
      const b = document.createElement("b"); b.textContent = hit.title; card.appendChild(b);
      card.appendChild(document.createTextNode(hit.def));
      span.appendChild(card);
      return span;
    });
  }
}
// keep hover cards inside the reading column (flip to the left edge when they would overflow)
function wireGlossFlip(root) {
  const place = (g) => {
    const card = g.querySelector(".gloss-card");
    if (!card || window.matchMedia("(max-width: 640px)").matches) return; // phones use a bottom sheet
    card.classList.remove("flip");
    const shown = card.getBoundingClientRect().width > 0;
    if (!shown) card.style.display = "block";
    const limit = Math.min(root.getBoundingClientRect().right, window.innerWidth) - 8;
    if (card.getBoundingClientRect().right > limit) card.classList.add("flip");
    if (!shown) card.style.display = "";
  };
  const hit = (e) => { const g = e.target.closest?.(".gloss"); if (g) place(g); };
  root.addEventListener("pointerover", hit);
  root.addEventListener("focusin", hit);
}
// on phones wide diagrams scroll sideways: add a hint above each one
function decorateFigures(root) {
  root.querySelectorAll("figure").forEach((f) => {
    if (f.querySelector(".fig-hint") || f.closest(".demo")) return;
    const p = document.createElement("span");
    p.className = "fig-hint"; p.textContent = t("← 左右滑动查看完整图示 →", "← Swipe to see the whole diagram →");
    f.prepend(p);
  });
}

/* ---------------- shell: floating nav + closing block ---------------- */
const ICON_MENU = `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M2 4h12M2 8h12M2 12h8"/></svg>`;
function ringSVG(pct) {
  const r = 8.5, c = 2 * Math.PI * r;
  return `<svg class="ring" viewBox="0 0 22 22" aria-hidden="true"><circle class="bg" cx="11" cy="11" r="${r}"/><circle class="fg" cx="11" cy="11" r="${r}" stroke-dasharray="${c.toFixed(2)}" stroke-dashoffset="${(c * (1 - pct / 100)).toFixed(2)}" transform="rotate(-90 11 11)"/></svg>`;
}
function renderChrome(view) {
  document.documentElement.lang = lang() === "en" ? "en" : "zh-CN";
  document.title = `${L(COURSE, "title")}${view.title ? " · " + view.title : ""}`;
  const total = allLessons().length, doneN = doneCount(allLessons());
  const pct = total ? Math.round((doneN / total) * 100) : 0;

  let nav = document.getElementById("nav");
  if (!nav) {
    nav = document.createElement("header");
    nav.className = "nav"; nav.id = "nav";
    document.body.prepend(nav);
    const bar = document.createElement("div"); bar.className = "readbar"; bar.id = "readbar";
    document.body.prepend(bar);
  }
  nav.innerHTML = `
    <div class="nav-inner">
      <a class="nav-brand" href="#" aria-label="${t("聪之路 · 路线图", "Satoshi Path · roadmap")}">
        <img class="nav-logo" src="${LOGO_H}" alt="Droplet Labs" width="1422" height="314">
        <span class="nav-sep"></span>
        <span class="nav-course">${t("<b>聪</b>之路", "<b>Satoshi</b> Path")}</span>
      </a>
      <span class="nav-spacer"></span>
      <div class="nav-actions">
        <span class="nav-prog" title="${t("已完成", "Completed")} ${doneN}/${total}">${ringSVG(pct)}<span class="t">${doneN} / ${total}</span></span>
        ${view.kind === "lesson" ? `<button class="nav-btn nav-menu-btn" data-sbtoggle aria-label="${t("课程目录", "Lessons")}">${ICON_MENU}<span class="t">${t("目录", "Lessons")}</span></button>` : ""}
        <button class="nav-btn paper" data-lang aria-label="${t("Switch to English", "切换到中文")}">${t("EN", "中文")}</button>
      </div>
    </div>`;

  let foot = document.getElementById("closing");
  if (!foot) {
    foot = document.createElement("footer");
    foot.className = "closing"; foot.id = "closing";
    document.body.appendChild(foot);
  }
  foot.innerHTML = `
    <div class="closing-inner">
      <div class="closing-top">
        <div>
          <h2>${t("不信任，<em>去验证</em>。", "Don't trust. <em>Verify.</em>")}</h2>
          <p>${t("聪之路是 Droplet Labs 学习路径系列的一门：一笔真实的交易、四把钥匙，从零走到能读懂原始字节、跑自己的节点、亲手签名一笔交易。", "Satoshi Path is part of the Droplet Labs learning paths: one real transaction and four keys, from zero to reading raw bytes, running your own node and signing a transaction yourself.")}</p>
        </div>
        <div class="closing-links">
          <a class="btn btn-line btn-sm" href="${LINKS.paths}" target="_blank" rel="noopener">${t("全部学习路径", "All learning paths")} <span class="arrow">↗</span></a>
          <a class="btn btn-paper btn-sm" href="${LINKS.site}" target="_blank" rel="noopener">Droplet Labs <span class="arrow">↗</span></a>
        </div>
      </div>
      <div class="closing-bottom">
        <img class="footer-logo" src="${LOGO_S}" alt="Droplet Labs" width="1005" height="405">
        <div class="legal">
          <span>© 2026 Droplet Labs</span>
          <span>${t("本课程只讲原理、机制与历史，不构成任何投资建议。教学用助记词是公开的，切勿向其地址转入真实资金。", "Principles, mechanics and history only — nothing here is investment advice. The teaching mnemonics are public; never send real funds to them.")}</span>
        </div>
        <div class="closing-actions">
          <button type="button" data-lang>${t("English", "中文")}</button>
          <a href="#" data-top>${t("回到顶部 ↑", "Back to top ↑")}</a>
        </div>
      </div>
    </div>`;

  document.querySelectorAll("[data-lang]").forEach((b) => b.addEventListener("click", () => {
    state.lang = lang() === "en" ? "zh" : "en"; saveState(state); render({ keepScroll: false });
  }));
  foot.querySelector("[data-top]").addEventListener("click", (e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); });
  nav.querySelector("[data-sbtoggle]")?.addEventListener("click", () => document.body.classList.toggle("sb-open"));
}

/* ---------------- routing ---------------- */
let cleanup = [];
const onCleanup = (fn) => cleanup.push(fn);
let renderToken = 0;
async function render(opts = {}) {
  cleanup.forEach((fn) => { try { fn(); } catch { /* */ } }); cleanup = [];
  document.body.classList.remove("sb-open");
  const hash = location.hash.replace(/^#/, "");
  const token = ++renderToken;
  if (hash.startsWith("lesson/")) await renderLesson(hash.slice(7), token);
  else renderRoadmap(hash);
  if (!opts.keepScroll && !(hash && !hash.startsWith("lesson/"))) window.scrollTo(0, 0);
}
window.addEventListener("hashchange", () => render());

/* ---------------- home / roadmap ---------------- */
const STEPS = [["我们走到哪了", "Where we are"], ["直觉", "Intuition"], ["深入原理", "Deep dive"], ["动手玩", "Try it"], ["类比", "Analogy"], ["常见误解", "Misconceptions"], ["要点", "Takeaways"], ["自测", "Quiz"]];
const PRINCIPLES = [
  [["一条故事线", "One storyline"], ["全程跟着 Alice 付给 Bob 的 10 万聪（一笔真实、已签名的交易），每一课解锁它的一层。", "Follow Alice's 100,000-sat payment to Bob — a real, fully signed transaction — as every lesson unlocks one more layer of it."]],
  [["看得懂的公式", "Readable formulas"], ["所有公式都排版成真正的数学式，逐项解释，并代入真实数字算一遍。", "Every formula is typeset as real math, explained symbol by symbol, and worked through with real numbers."]],
  [["真算的演示", "Demos that compute"], ["浏览器里跑经官方测试向量验证的 SHA-256、secp256k1、Schnorr、BIP32/39 与交易签名。", "SHA-256, secp256k1, Schnorr, BIP32/39 and transaction signing run in your browser, verified against official test vectors."]],
  [["本地优先 · 非投资建议", "Local-first · not advice"], ["进度只存在你自己的浏览器；课程只讲原理、机制与历史。", "Progress stays in your own browser; the course teaches principles, mechanics and history only."]],
];
const KEY_WHERE = [["阶段 1 · 3 · 7 · 8", "Stages 1 · 3 · 7 · 8"], ["阶段 2 · 5 · 10", "Stages 2 · 5 · 10"], ["阶段 2 · 6 · 11", "Stages 2 · 6 · 11"], ["阶段 2 · 5 · 10", "Stages 2 · 5 · 10"]];

function renderRoadmap(anchor) {
  renderChrome({ kind: "home" });
  const ls = allLessons(), total = ls.length, doneN = doneCount(ls);
  const pct = total ? Math.round((doneN / total) * 100) : 0;
  const next = nextLesson();
  const demoCount = 167;
  const tiers = COURSE.tiers.map((tr) => {
    const tl = COURSE.stages.filter((s) => s.tier === tr.id).flatMap((s) => s.lessons);
    return { ...tr, total: tl.length, done: doneCount(tl) };
  });
  const cta = next
    ? `<a class="btn btn-ink" href="#lesson/${next.id}"><span class="btn-text"><small>${doneN ? t("继续学习", "Continue") : t("从这里开始", "Start here")} · ${codeOf(next.id)}</small>${escHTML(L(next, "title"))}</span><span class="arrow">→</span></a>`
    : `<a class="btn btn-ink" href="#lesson/${ls[0].id}">${t("重温第一课", "Revisit lesson 0.1")} <span class="arrow">→</span></a>`;

  let html = `
    <section class="hero">
      <div class="hero-copy">
        <span class="chip-label">Droplet Labs · ${t("学习路径", "Learning Path")}</span>
        <h1>${t("聪之<em>路</em>", "Satoshi <em>Path</em>")}</h1>
        <p class="hero-lede">${escHTML(L(COURSE, "subtitle"))}</p>
        <ul class="hero-facts">
          <li><b>${COURSE.stages.length}</b>${t("个阶段", "stages")}</li>
          <li><b>${total}</b>${t("节课", "lessons")}</li>
          <li><b>${demoCount}</b>${t("个交互演示", "live demos")}</li>
          <li><b>2</b>${t("种语言", "languages")}</li>
        </ul>
        <div class="hero-cta">${cta}<a class="btn btn-line" href="#roadmap">${t("浏览路线图", "Browse the roadmap")} <span class="arrow">↓</span></a></div>
      </div>
      <aside class="panel prog-panel" aria-label="${t("学习进度", "Progress")}">
        <img class="mark" src="${MARK}" alt="" aria-hidden="true">
        <div class="label">${t("你的进度", "Your progress")}</div>
        <div class="prog-top" style="margin-top:14px"><div><div class="prog-big">${pct}<small>%</small></div><div class="prog-sub">${t(`已完成 ${doneN} / ${total} 节`, `${doneN} of ${total} lessons completed`)}</div></div></div>
        <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
        <div class="tier-meter" title="${t("四个层的完成度", "Completion by tier")}">${tiers.map((tr) => `<i style="--c:${tr.color}" title="${escHTML(L(tr, "label"))} · ${tr.done}/${tr.total}"><b style="width:${tr.total ? (tr.done / tr.total) * 100 : 0}%"></b></i>`).join("")}</div>
        ${next ? `<div class="next-up"><div class="label">${t("下一课", "Up next")}</div><a href="#lesson/${next.id}"><span class="code">${codeOf(next.id)}</span>${escHTML(L(next, "title"))}</a></div>` : ""}
        <div class="goals" role="group" aria-label="${t("学习目标", "Learning goal")}">
          <div class="label">${t("按目标突出课程", "Highlight lessons for")}</div>
          <div class="goal-row">${COURSE.goals.map((g) => `<button class="goal-chip" data-goal="${g.id}" aria-pressed="${state.goal === g.id}">${escHTML(L(g, "label"))}</button>`).join("")}</div>
        </div>
      </aside>
    </section>`;

  if (total > 0 && doneN === total) html += `<div class="done-banner">${t(`🎉 恭喜！你已走完整条「聪之路」——全部 ${total} 节。`, `🎉 Congratulations — you've completed the entire Satoshi Path, all ${total} lessons.`)}</div>`;

  html += `
    <section class="sec">
      <div class="sec-grid">
        <div class="sec-head"><span class="label"><span class="dot"></span>${t("贯穿全课的主线", "The spine")}</span><h2>${t("一个问题，四把钥匙", "One problem, four keys")}</h2><p>${inline(L(COURSE, "thesis"))}</p></div>
        <div class="ideas">${COURSE.threads.map((th, i) => `<article class="idea"><div class="idea-n">${"①②③④"[i]}</div><h3>${escHTML(L(th, "title").replace(/^[①②③④]\s*/, ""))}</h3><p>${escHTML(L(th, "text"))}</p><div class="where">${t(KEY_WHERE[i][0], KEY_WHERE[i][1])}</div></article>`).join("")}</div>
      </div>
    </section>
    <section class="sec">
      <div class="sec-grid">
        <div class="sec-head"><span class="label"><span class="dot"></span>${t("每节课怎么学", "How a lesson works")}</span><h2>${t("固定八步，从直觉到深处", "Eight steps, from intuition to depth")}</h2><p>${t("零基础只读直觉就能懂；想深入的人展开“深入原理”，公式、字节与源码都在那里。", "Beginners can read the intuition alone; the deep dive holds the formulas, bytes and source for everyone who wants more.")}</p></div>
        <div>
          <ol class="steps">${STEPS.map((s) => `<li>${t(s[0], s[1])}</li>`).join("")}</ol>
          <div class="principles">${PRINCIPLES.map(([h, p]) => `<div><h4>${t(h[0], h[1])}</h4><p>${t(p[0], p[1])}</p></div>`).join("")}</div>
        </div>
      </div>
    </section>
    <section class="sec" id="roadmap">
      <div class="sec-head" style="margin-bottom:18px"><span class="label"><span class="dot"></span>${t("路线图", "Roadmap")}</span><h2>${t(`从零到专家的 ${COURSE.stages.length} 个阶段`, `${COURSE.stages.length} stages from zero to expert`)}</h2></div>
      <nav class="tier-nav" aria-label="${t("按层跳转", "Jump to tier")}">${tiers.map((tr, i) => `<a href="#tier-${tr.id}" data-tier="${tr.id}" style="--c:${tr.color}"><i></i>${i + 1} · ${escHTML(L(tr, "label"))}</a>`).join("")}</nav>`;
  for (const tr of tiers) {
    const stages = COURSE.stages.filter((s) => s.tier === tr.id);
    html += `
      <section class="tier" id="tier-${tr.id}">
        <div class="tier-grid">
          <div class="tier-side" style="--c:${tr.color}">
            <span class="label"><i></i>${t("第", "Tier ")}${COURSE.tiers.indexOf(COURSE.tiers.find((x) => x.id === tr.id)) + 1}${t(" 层", "")}</span>
            <h2>${escHTML(L(tr, "label"))}</h2>
            <p class="tb">${escHTML(L(tr, "blurb") || "")}</p>
            <div class="tp">${tr.done} / ${tr.total} ${t("节已完成", "done")}<div class="bar"><b style="width:${tr.total ? (tr.done / tr.total) * 100 : 0}%"></b></div></div>
          </div>
          <div class="stages-list">${stages.map((s) => stageHTML(s, tr.color)).join("")}</div>
        </div>
      </section>`;
  }
  app.innerHTML = `<div class="home">${html}</div>`;
  renderMath(app);

  app.querySelectorAll("[data-goal]").forEach((btn) => btn.addEventListener("click", () => {
    state.goal = state.goal === btn.dataset.goal ? null : btn.dataset.goal; saveState(state);
    const y = window.scrollY; renderRoadmap(); window.scrollTo(0, y);
  }));
  app.querySelectorAll("[data-open]").forEach((el) => el.addEventListener("click", () => { location.hash = `lesson/${el.dataset.open}`; }));
  app.querySelectorAll('a[href^="#tier-"], a[href="#roadmap"]').forEach((a) => a.addEventListener("click", (e) => {
    e.preventDefault(); document.querySelector(a.getAttribute("href"))?.scrollIntoView({ behavior: "smooth", block: "start" });
  }));
  const links = [...app.querySelectorAll(".tier-nav a")];
  const io = new IntersectionObserver((ents) => {
    ents.forEach((en) => { if (en.isIntersecting) links.forEach((l) => l.classList.toggle("on", l.dataset.tier === en.target.id.slice(5))); });
  }, { rootMargin: "-45% 0px -50% 0px" });
  app.querySelectorAll(".tier").forEach((s) => io.observe(s));
  onCleanup(() => io.disconnect());
  setReadbar(null);
  if (anchor) document.getElementById(anchor)?.scrollIntoView({ block: "start" });
}

function stageHTML(s, color) {
  const d = doneCount(s.lessons), stageDone = s.lessons.length > 0 && d === s.lessons.length;
  const chips = s.lessons.map((l, i) => {
    const done = state.done[l.id], rec = state.goal && relevant(l), dim = state.goal && !relevant(l);
    return `<button class="chip ${dim ? "dim" : ""} ${rec ? "rec" : ""}" data-open="${l.id}">
        <span class="chip-mark ${done ? "done" : ""}">${done ? "✓" : ""}</span>
        <span class="chip-code">${s.n}.${i + 1}</span>
        <span class="chip-title">${escHTML(L(l, "title"))}${rec ? ` <span class="rec-badge">${t("推荐", "Pick")}</span>` : ""}</span>
        ${stars(l.difficulty)}
        <span class="chip-arrow">→</span>
      </button>`;
  }).join("");
  return `
    <article class="stage ${stageDone ? "done" : ""}">
      <div class="stage-top">
        <div class="stage-num" style="background:${color}">${stageDone ? "✓" : s.n}</div>
        <div class="stage-body">
          <div class="stage-title">${escHTML(L(s, "title"))}<span class="stage-count">${d}/${s.lessons.length}</span>${stageDone ? `<span class="stage-done-badge">${t("已完成", "Done")}</span>` : ""}</div>
          <p class="stage-blurb">${escHTML(L(s, "blurb"))}</p>
          ${s.question ? `<p class="stage-q">${escHTML(L(s, "question"))}</p>` : ""}
        </div>
      </div>
      <div class="chips">${chips}</div>
    </article>`;
}

/* ---------------- sidebar (lesson list) ---------------- */
function sidebarHTML(currentId, currentStage) {
  const total = allLessons().length, doneN = doneCount(allLessons());
  let html = `<aside class="sidebar" id="sidebar" aria-label="${t("课程目录", "Lessons")}">
    <div class="sb-head">
      <button class="sb-home" data-back>← ${t("路线图", "Roadmap")}</button>
      <span class="sb-progress">${doneN}/${total}</span>
      <button class="sb-close" data-sbclose aria-label="${t("关闭", "Close")}">✕</button>
    </div>`;
  for (const s of COURSE.stages) {
    const color = tierOf(s.tier).color;
    html += `<details class="sb-stage"${s === currentStage ? " open" : ""}>
      <summary><span class="n" style="background:${color}">${s.n}</span><span class="t">${escHTML(L(s, "title"))}</span><span class="c">${doneCount(s.lessons)}/${s.lessons.length}</span></summary>
      <div class="sb-list">${s.lessons.map((l, i) => {
        const dim = state.goal && !relevant(l);
        return `<a class="sb-lesson${l.id === currentId ? " active" : ""}${dim ? " dim" : ""}" href="#lesson/${l.id}"><span class="sb-check">${state.done[l.id] ? "✓" : ""}</span><span class="cd">${s.n}.${i + 1}</span><span class="sb-t">${escHTML(L(l, "title"))}</span></a>`;
      }).join("")}</div>
    </details>`;
  }
  return html + `</aside>`;
}

/* ---------------- reading progress bar ---------------- */
function setReadbar(el) {
  const bar = document.getElementById("readbar");
  if (!bar) return;
  if (!el) { bar.style.width = "0"; return; }
  const upd = () => {
    const r = el.getBoundingClientRect(), h = r.height - window.innerHeight * 0.6;
    bar.style.width = `${Math.max(0, Math.min(1, -r.top / (h > 0 ? h : 1))) * 100}%`;
  };
  upd();
  window.addEventListener("scroll", upd, { passive: true });
  window.addEventListener("resize", upd);
  onCleanup(() => { window.removeEventListener("scroll", upd); window.removeEventListener("resize", upd); bar.style.width = "0"; });
}

/* ---------------- lesson page ---------------- */
const lessonCache = new Map();
async function fetchLesson(id) {
  const key = lang() + "/" + id;
  if (lessonCache.has(key)) return lessonCache.get(key);
  let fellBack = false;
  let res = await fetch(`./content/lessons/${lang()}/${id}.md?v=${V}`);
  if (!res.ok && lang() === "en") { res = await fetch(`./content/lessons/zh/${id}.md?v=${V}`); fellBack = true; }
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = { ...parseLesson(await res.text()), fellBack };
  lessonCache.set(key, data);
  return data;
}
function readingMinutes(text) {
  const cjk = (text.match(/[一-鿿]/g) || []).length;
  const words = (text.replace(/[一-鿿]/g, " ").replace(/<[^>]+>/g, " ").match(/[A-Za-z0-9]+/g) || []).length;
  return Math.max(3, Math.round(cjk / 380 + words / 230));
}
// "[Label](https://…) — note" → a reading card
function furtherCard(item) {
  const m = item.match(/^\s*\[([^\]]+)\]\(((?:[^()\s]|\([^()\s]*\))+)\)\s*(?:[—–-]+\s*)?(.*)$/);
  if (!m) return `<li>${inline(item)}</li>`;
  const [, label, url, note] = m;
  return `<li><a class="fr" href="${url}" target="_blank" rel="noopener"><span>${inline(label)}${note ? `<small>${inline(note)}</small>` : ""}<span class="host">${escHTML(host(url))}</span></span><span class="ext">↗</span></a></li>`;
}

async function renderLesson(id, token) {
  const hit = findLesson(id);
  if (!hit) { location.hash = ""; return; }
  let data;
  try { data = await fetchLesson(id); } catch (e) {
    renderChrome({ kind: "lesson" });
    app.innerHTML = `<button class="btn btn-line btn-sm" data-back>← ${t("返回路线图", "Back to roadmap")}</button><div class="demo-warn" style="margin-top:16px">${t("课程加载失败", "Failed to load lesson")}：${escHTML(String(e))}</div>`;
    app.querySelector("[data-back]").addEventListener("click", () => { location.hash = ""; });
    return;
  }
  if (token !== renderToken) return;
  const S = data.sections, meta = data.meta;
  const title = L(hit.lesson, "title");
  renderChrome({ kind: "lesson", title });
  const tier = tierOf(hit.stage.tier);
  const seq = allLessons(), si = seq.findIndex((l) => l.id === id);
  const prevL = seq[si - 1], nextL = seq[si + 1];
  const done = !!state.done[id];
  const prereqs = (meta.prereqs || "").split(/[,\s]+/).filter(Boolean);
  const quiz = parseQuiz(S.quiz);
  const miscon = listItems(S.misconceptions), takeaways = listItems(S.takeaways), further = listItems(S.further);
  const inlined = new Set([...[S.intuition, S.mechanics, S.analogy].join("\n").matchAll(/^::demo\[([a-z0-9-]+)\]/gm)].map((m) => m[1]));
  const demos = (meta.demo || "").split(/[,\s]+/).filter((d) => d && !inlined.has(d)); // a main demo already placed inline is not mounted twice

  // numbered sections (anchors feed the on-this-page list)
  const secs = [];
  const add = (key, zh, en, body, extra = "") => { if (body) secs.push({ key, label: t(zh, en), body, extra }); };
  add("intuition", "直觉", "Intuition", S.intuition ? md(S.intuition) : "");
  add("mechanics", "深入原理", "How it really works", S.mechanics ? md(S.mechanics) : "", " deep");
  add("demo", "动手玩一玩", "Try it yourself", demos.map((d) => `<div class="demo-mount" data-demo="${d}"></div>`).join(""));
  add("analogy", "类比", "Analogy", S.analogy ? md(S.analogy) : "");
  add("miscon", "常见误解", "Common misconceptions", miscon.length ? `<ul class="miscon">${miscon.map((m) => `<li>${inline(m)}</li>`).join("")}</ul>` : "");
  add("takeaways", "本节要点", "Key takeaways", takeaways.length ? `<ol>${takeaways.map((m) => `<li>${inline(m)}</li>`).join("")}</ol>` : "", " takeaways");
  add("quiz", "自测", "Quick quiz", quiz.length ? `<div class="quiz" id="quiz"></div>` : "");
  add("further", "延伸阅读", "Further reading", further.length ? `<ul class="further">${further.map(furtherCard).join("")}</ul>` : "");
  const secHTML = secs.map((s, i) => `
    <section class="section${s.extra}" id="sec-${s.key}"${s.key === "mechanics" ? " data-mech" : ""}>
      <h2 class="section-h"><span class="no">${String(i + 1).padStart(2, "0")}</span>${s.label}</h2>
      ${s.body}
    </section>`).join("");

  app.innerHTML = `
    <div class="lesson-layout">
      ${sidebarHTML(id, hit.stage)}
      <article class="lesson-main">
        <nav class="breadcrumb" aria-label="${t("位置", "Location")}"><a data-back>${t("路线图", "Roadmap")}</a><span class="sep">/</span><span class="tierdot" style="background:${tier.color}"></span><span>${escHTML(L(tier, "label"))}</span><span class="sep">/</span><span>${t("阶段", "Stage")} ${hit.stage.n} · ${escHTML(L(hit.stage, "title"))}</span></nav>
        <h1 class="lsn-title">${escHTML(title)}</h1>
        <div class="lsn-meta">
          <span class="meta-pill">${t("第 ", "Lesson ")}${hit.num}${t(" 课", "")}</span>
          <span class="meta-pill">${stars(hit.lesson.difficulty)}${diffLabel(hit.lesson.difficulty)}</span>
          <span class="meta-pill">≈ ${readingMinutes(Object.values(S).join("\n"))} ${t("分钟阅读", "min read")}</span>
          ${done ? `<span class="meta-pill" style="color:var(--green)">✓ ${t("已完成", "Completed")}</span>` : ""}
        </div>
        ${data.fellBack ? `<div class="fallback-note">(English version of this lesson is being written; showing Chinese for now.)</div>` : ""}
        ${prereqs.length ? `<div class="lsn-tag">${t("前置：", "Builds on: ")}${prereqs.map((p) => xrefLink(p)).join(" ")}</div>` : ""}
        <div class="oneliner">${inline(data.hook.replace(/\n/g, " "))}</div>
        ${S.bridge ? `<div class="bridge"><div class="bridge-h label"><span class="dot"></span>${t("我们走到哪了", "Where we are")}</div>${md(S.bridge)}</div>` : ""}
        ${S.mechanics ? `<div class="view-switch"><div class="seg" role="group" aria-label="${t("阅读深度", "Reading depth")}"><button data-depth="full" class="${state.brief ? "" : "on"}">${t("完整版", "Full lesson")}</button><button data-depth="brief" class="${state.brief ? "on" : ""}">${t("只看直觉版", "Intuition only")}</button></div></div>` : ""}
        ${secHTML}
        ${nextL ? `<a class="next-card" href="#lesson/${nextL.id}"><div class="next-k">${t("下一课", "Up next")} · ${codeOf(nextL.id)}</div><div class="next-t">${escHTML(L(nextL, "title"))} →</div>${S.next ? `<div class="next-why">${inline(S.next.replace(/\n/g, " "))}</div>` : ""}</a>` : ""}
        <button class="complete ${done ? "done" : ""}" id="complete">${done ? t("✓ 已完成本节", "✓ Completed") : t("标记为已完成", "Mark as complete")}</button>
        <div class="lsn-nav">
          ${prevL ? `<a class="navbtn" href="#lesson/${prevL.id}">← ${t("上一课", "Previous")} · ${codeOf(prevL.id)}<span>${escHTML(L(prevL, "title"))}</span></a>` : "<span></span>"}
          ${nextL ? `<a class="navbtn navbtn-next" href="#lesson/${nextL.id}">${t("下一课", "Next")} · ${codeOf(nextL.id)} →<span>${escHTML(L(nextL, "title"))}</span></a>` : "<span></span>"}
        </div>
        <div class="kbd-hint">${t("键盘", "Keyboard")}：<kbd>←</kbd> <kbd>→</kbd> ${t("切换上一课 / 下一课", "previous / next lesson")}</div>
      </article>
      <nav class="toc" aria-label="${t("本页目录", "On this page")}"></nav>
    </div>
    <div class="scrim" data-sbclose></div>`;

  app.querySelectorAll("[data-back]").forEach((b) => b.addEventListener("click", () => { location.hash = ""; }));
  app.querySelectorAll("[data-sbclose]").forEach((b) => b.addEventListener("click", () => document.body.classList.remove("sb-open")));
  app.querySelectorAll(".sb-lesson").forEach((a) => a.addEventListener("click", () => document.body.classList.remove("sb-open")));
  const active = app.querySelector(".sb-lesson.active");
  if (active) { const sb = app.querySelector(".sidebar"); sb.scrollTop = active.offsetTop - sb.clientHeight / 3; }

  const main = app.querySelector(".lesson-main");
  renderMath(main);
  try { decorateGlossary(main); wireGlossFlip(main); decorateFigures(main); } catch (e) { console.warn(e); }

  // reading depth
  const mech = app.querySelector("[data-mech]");
  const applyDepth = () => { if (mech) mech.hidden = !!state.brief; buildToc(); };
  app.querySelectorAll("[data-depth]").forEach((b) => b.addEventListener("click", () => {
    state.brief = b.dataset.depth === "brief"; saveState(state);
    app.querySelectorAll("[data-depth]").forEach((x) => x.classList.toggle("on", x === b));
    applyDepth();
  }));

  // on this page + scroll spy
  function buildToc() {
    const toc = app.querySelector(".toc");
    if (!toc) return;
    const items = [];
    secs.forEach((s) => {
      if (s.key === "mechanics" && state.brief) return;
      items.push(`<li><a href="#sec-${s.key}" data-sec="sec-${s.key}">${s.label}</a></li>`);
      if (s.key === "mechanics") main.querySelectorAll("#sec-mechanics .subhead.lvl3").forEach((h) => {
        const c = h.cloneNode(true); c.querySelectorAll(".gloss-card").forEach((x) => x.remove());
        const full = c.textContent.trim();
        items.push(`<li class="sub"><a href="#${h.id}" data-sec="${h.id}">${escHTML(full.length > 44 ? full.slice(0, 42) + "…" : full)}</a></li>`);
      });
    });
    toc.innerHTML = `<div class="label">${t("本页目录", "On this page")}</div><ol>${items.join("")}</ol>
      <div class="toc-actions"><button data-totop>↑ ${t("回到顶部", "Back to top")}</button></div>`;
    toc.querySelectorAll("a[data-sec]").forEach((a) => a.addEventListener("click", (e) => {
      e.preventDefault(); document.getElementById(a.dataset.sec)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }));
    toc.querySelector("[data-totop]").addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  }
  applyDepth();
  const spy = new IntersectionObserver((ents) => {
    ents.forEach((en) => { if (en.isIntersecting) app.querySelectorAll(".toc a").forEach((a) => a.classList.toggle("on", a.dataset.sec === en.target.id)); });
  }, { rootMargin: "-18% 0px -72% 0px" });
  main.querySelectorAll(".section, #sec-mechanics .subhead.lvl3").forEach((el) => spy.observe(el));
  onCleanup(() => spy.disconnect());
  setReadbar(main);

  // demos: main + inline
  for (const el of app.querySelectorAll(".demo-mount[data-demo], .inline-demo[data-demo]")) mountDemo(el, el.dataset.demo);
  if (quiz.length) renderQuiz(app.querySelector("#quiz"), quiz, id);

  // keyboard ← / →
  const onKey = (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const tag = (e.target.tagName || "").toLowerCase();
    if (["input", "textarea", "select"].includes(tag) || e.target.isContentEditable) return;
    if (e.key === "ArrowLeft" && prevL) location.hash = `lesson/${prevL.id}`;
    if (e.key === "ArrowRight" && nextL) location.hash = `lesson/${nextL.id}`;
    if (e.key === "Escape") document.body.classList.remove("sb-open");
  };
  document.addEventListener("keydown", onKey);
  onCleanup(() => document.removeEventListener("keydown", onKey));

  // complete
  const btn = app.querySelector("#complete");
  btn.addEventListener("click", () => {
    state.done[id] = !state.done[id]; saveState(state);
    btn.classList.toggle("done", !!state.done[id]);
    btn.textContent = state.done[id] ? t("✓ 已完成本节", "✓ Completed") : t("标记为已完成", "Mark as complete");
    const y = window.scrollY; renderChrome({ kind: "lesson", title }); window.scrollTo(0, y);
    const sbc = app.querySelector(".sb-lesson.active .sb-check"); if (sbc) sbc.textContent = state.done[id] ? "✓" : "";
    if (state.done[id]) app.querySelector(".next-card")?.classList.add("pulse");
    if (state.done[id] && allLessons().every((l) => state.done[l.id])) {
      btn.insertAdjacentHTML("afterend", `<div class="done-banner" style="margin-top:14px">${t("🎉 你已走完整条「聪之路」！回到路线图，看看你点亮的全程。", "🎉 You've finished the entire Satoshi Path! Head back to the roadmap to see your whole journey lit up.")}</div>`);
    }
  });
}

async function mountDemo(el, name) {
  el.classList.add("demo-host");
  try {
    const mod = await import(`./demos/${name}.js?v=${V}`);
    await mod.default(el, lang());
    renderMath(el);
  } catch (e) {
    el.innerHTML = `<div class="demo-warn">${t("演示加载失败", "Demo failed to load")}（${escHTML(name)}）：${escHTML(String(e && e.message || e))}</div>`;
    console.error(e);
  }
}

// deterministic shuffle so answer positions vary but stay stable across visits
function seededOrder(n, seedStr) {
  let h = 2166136261;
  for (const c of seedStr) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const idx = [...Array(n).keys()];
  for (let i = n - 1; i > 0; i--) { h = Math.imul(h ^ (h >>> 13), 1274126177); const j = (h >>> 0) % (i + 1); [idx[i], idx[j]] = [idx[j], idx[i]]; }
  return idx;
}
function renderQuiz(root, quiz, id) {
  const answered = new Map();
  root.innerHTML = quiz.map((q, qi) => {
    const order = seededOrder(q.options.length, id + ":" + qi);
    return `<div class="quiz-q">
      <div class="quiz-stem"><span class="qn">${qi + 1}</span><span>${inline(q.q)}</span></div>
      <div class="quiz-opts">${order.map((oi, k) => `<button class="quiz-opt" data-q="${qi}" data-o="${oi}"><span class="ql">${"ABCDEF"[k]}</span><span>${inline(q.options[oi])}</span></button>`).join("")}</div>
      <div class="quiz-explain" hidden data-explain="${qi}"></div>
    </div>`;
  }).join("") + `<div class="quiz-score" hidden></div>`;
  renderMath(root);
  root.querySelectorAll(".quiz-opt").forEach((btn) => btn.addEventListener("click", () => {
    const qi = +btn.dataset.q, oi = +btn.dataset.o, q = quiz[qi];
    if (answered.has(qi)) return;
    answered.set(qi, oi === q.answer);
    root.querySelectorAll(`.quiz-opt[data-q="${qi}"]`).forEach((b) => { b.disabled = true; if (+b.dataset.o === q.answer) b.classList.add("correct"); });
    if (oi !== q.answer) btn.classList.add("wrong");
    const ex = root.querySelector(`[data-explain="${qi}"]`);
    ex.innerHTML = `<b>${oi === q.answer ? t("✓ 答对了。", "✓ Correct.") : t("✗ 再想想。", "✗ Not quite.")}</b> ${inline(q.explain || "")}`;
    ex.hidden = false; renderMath(ex);
    if (answered.size === quiz.length) {
      const score = [...answered.values()].filter(Boolean).length;
      state.quiz[id] = Math.max(state.quiz[id] || 0, score); saveState(state);
      const sc = root.querySelector(".quiz-score");
      sc.hidden = false;
      sc.innerHTML = score === quiz.length
        ? t(`🎉 全对（${score}/${quiz.length}）！可以放心进入下一课。`, `🎉 Perfect (${score}/${quiz.length})! You're ready for the next lesson.`)
        : t(`得分 ${score}/${quiz.length}。看看解析，必要时回到上面对应的小节再读一遍。`, `Score ${score}/${quiz.length}. Read the explanations and revisit the matching section above if needed.`);
    }
  }));
}

/* ---------------- boot ---------------- */
render();
