// math.js — one shared formula typesetter for the whole course (KaTeX 0.16.11, bundled locally in vendor/katex — works offline).
// Used by app.js (lessons), by demos through window.SP.renderMath / _viz.js typeset(), and by tools/check.mjs, so what readers see
// and what the validator checks are rendered by the same code.
// Lesson syntax (AUTHORING.md §1.2): inline $…$ or \(…\); display $$…$$ on its own lines. Macros below are available everywhere.
import katex from "./vendor/katex/katex.mjs";

export const MACROS = {
  "\\SHA": "\\operatorname{SHA256}",
  "\\HASH": "\\operatorname{SHA256d}",
  "\\RIPEMD": "\\operatorname{RIPEMD160}",
  "\\HASHONE": "\\operatorname{HASH160}",
  "\\Hash": "\\operatorname{H}",
  "\\bytes": "\\operatorname{bytes}",
  "\\sats": "\\,\\text{sat}",
  "\\vB": "\\,\\text{vB}",
  "\\BTC": "\\,\\text{BTC}",
};
const OPTS = { throwOnError: false, strict: "ignore", trust: false, output: "html" };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// LaTeX → HTML. Never throws: on a parse error the source is shown in red so the page never breaks.
export function tex(src, display = false) {
  try { return katex.renderToString(String(src), { ...OPTS, displayMode: display, macros: { ...MACROS } }); }
  catch { return `<code class="tex-err">${esc(src)}</code>`; }
}
// Strict parse used by the validator: throws on any KaTeX error.
export function texStrict(src, display = false) {
  return katex.renderToString(String(src), { ...OPTS, throwOnError: true, displayMode: display, macros: { ...MACROS } });
}
// Typeset every <… class="math" data-tex="…"> placeholder inside root (synchronous).
export function typesetAll(root) {
  if (!root || !root.querySelectorAll) return;
  for (const el of root.querySelectorAll(".math[data-tex]")) {
    const src = el.getAttribute("data-tex");
    el.removeAttribute("data-tex");
    el.setAttribute("data-src", src); // keep the LaTeX source (debugging, copy/paste)
    const html = tex(src, el.classList.contains("math-display"));
    if (html.startsWith('<code class="tex-err"')) el.classList.add("math-fallback");
    el.innerHTML = html;
  }
}
