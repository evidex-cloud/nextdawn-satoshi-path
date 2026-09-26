// _viz.js — tiny shared UI + chart helpers for demos. All colours come from CSS classes in styles.css
// (.chart .s0–.s5 strokes, .f0–.f5 fills, .grid/.axis/.lbl-axis/.marker), so demos work in light and dark mode.

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
export const tr = (lang) => (zh, en) => (lang === "en" ? en : zh);

// compact number formatting: 1234 → "1.23k", 2.5e9 → "2.5B"; keeps small numbers readable
export function fmt(v, digits = 3) {
  if (!isFinite(v)) return String(v);
  const a = Math.abs(v);
  if (a === 0) return "0";
  if (a >= 1e15) return v.toExponential(2).replace("e+", "e");
  const units = [[1e12, "T"], [1e9, "B"], [1e6, "M"], [1e3, "k"]];
  for (const [u, s] of units) if (a >= u) return +(v / u).toPrecision(digits) + s;
  if (a >= 1) return String(+v.toPrecision(Math.max(digits, Math.ceil(Math.log10(a + 1)))));
  if (a >= 1e-4) return String(+v.toPrecision(digits));
  return v.toExponential(2);
}
// number → LaTeX, e.g. 9.54e-7 → "9.54 \times 10^{-7}" (use inside tex())
export function texNum(v, digits = 3) {
  if (!isFinite(v)) return String(v);
  const a = Math.abs(v);
  if (a !== 0 && (a < 1e-3 || a >= 1e6)) { const [m, e] = v.toExponential(digits - 1).split("e"); return `${+m} \\times 10^{${+e}}`; }
  return String(+v.toPrecision(digits));
}
export const pct = (v, d = 1) => (v * 100).toFixed(d) + "%";
export const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
export const niceNum = (n) => Number(n).toLocaleString("en-US");

function ticks(lo, hi, n = 5) {
  const span = hi - lo || 1, step0 = span / n, mag = 10 ** Math.floor(Math.log10(step0));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => span / s <= n + 0.5) || step0;
  const out = [];
  for (let v = Math.ceil(lo / step) * step; v <= hi + step * 1e-9; v += step) out.push(+v.toPrecision(12));
  return out;
}

/**
 * Line/scatter chart.
 * o = {
 *   series: [{ points:[[x,y],…] | f:(x)=>y, cls:0-5, label, dashed, area:boolean, dots:boolean }],
 *   xmin, xmax, ymin, ymax (optional; auto), logY:boolean, W, H, xlabel, ylabel,
 *   xfmt, yfmt (functions), xstep (fixed x tick step), markers:[{x, label}], hlines:[{y, label}], samples
 * } → HTML string (<div class="chart">…</div>)
 */
export function lineChart(o) {
  const W = o.W || 600, H = o.H || 280, mL = 54, mR = 16, mT = 18, mB = o.xlabel ? 40 : 28;
  const N = o.samples || 160;
  const series = o.series.map((s) => {
    let pts = s.points;
    if (!pts && s.f) { pts = []; for (let i = 0; i <= N; i++) { const x = o.xmin + (o.xmax - o.xmin) * (i / N); pts.push([x, s.f(x)]); } }
    return { ...s, pts: pts.filter(([x, y]) => isFinite(x) && isFinite(y) && (!o.logY || y > 0)) };
  });
  const xs = series.flatMap((s) => s.pts.map((p) => p[0])), ys = series.flatMap((s) => s.pts.map((p) => p[1]));
  let xmin = o.xmin ?? Math.min(...xs), xmax = o.xmax ?? Math.max(...xs);
  let ymin = o.ymin ?? Math.min(...ys), ymax = o.ymax ?? Math.max(...ys);
  if (xmin === xmax) xmax = xmin + 1;
  if (o.logY) { ymin = Math.log10(Math.max(ymin, 1e-300)); ymax = Math.log10(ymax); }
  if (ymin === ymax) { ymin -= 1; ymax += 1; }
  if (o.ymin == null && !o.logY) { const pad = (ymax - ymin) * 0.08; ymax += pad; if (ymin !== 0) ymin -= pad; }
  const X = (x) => mL + ((x - xmin) / (xmax - xmin)) * (W - mL - mR);
  const Y = (y) => { const v = o.logY ? Math.log10(y) : y; return H - mB - ((v - ymin) / (ymax - ymin)) * (H - mT - mB); };
  const xf = o.xfmt || ((v) => fmt(v)), yf = o.yfmt || ((v) => fmt(v));
  let g = "";
  for (const t of (o.xstep ? Array.from({ length: Math.floor((xmax - xmin) / o.xstep) + 1 }, (_, i) => xmin + i * o.xstep) : ticks(xmin, xmax, o.xticks || 6))) g += `<line class="grid" x1="${X(t)}" y1="${mT}" x2="${X(t)}" y2="${H - mB}"/><text class="lbl-axis" x="${X(t)}" y="${H - mB + 15}" text-anchor="middle">${esc(xf(t))}</text>`;
  const yt = o.logY ? Array.from({ length: Math.floor(ymax) - Math.ceil(ymin) + 1 }, (_, i) => 10 ** (Math.ceil(ymin) + i)) : ticks(ymin, ymax, 5);
  const ystep = o.logY ? Math.max(1, Math.ceil(yt.length / 6)) : 1;
  yt.forEach((t, i) => { if (i % ystep) return; g += `<line class="grid" x1="${mL}" y1="${Y(t)}" x2="${W - mR}" y2="${Y(t)}"/><text class="lbl-axis" x="${mL - 6}" y="${Y(t) + 4}" text-anchor="end">${esc(yf(t))}</text>`; });
  g += `<line class="axis" x1="${mL}" y1="${H - mB}" x2="${W - mR}" y2="${H - mB}"/><line class="axis" x1="${mL}" y1="${mT}" x2="${mL}" y2="${H - mB}"/>`;
  if (!o.logY && ymin < 0 && ymax > 0) g += `<line class="zero" x1="${mL}" y1="${Y(0)}" x2="${W - mR}" y2="${Y(0)}"/>`;
  for (const h of o.hlines || []) g += `<line class="marker" x1="${mL}" y1="${Y(h.y)}" x2="${W - mR}" y2="${Y(h.y)}"/>${h.label ? `<text class="lbl" x="${W - mR - 4}" y="${Y(h.y) - 5}" text-anchor="end">${esc(h.label)}</text>` : ""}`;
  for (const m of o.markers || []) g += `<line class="marker" x1="${X(m.x)}" y1="${mT}" x2="${X(m.x)}" y2="${H - mB}"/>${m.label ? `<text class="lbl" x="${X(m.x) + 4}" y="${mT + 11}">${esc(m.label)}</text>` : ""}`;
  const clip = "clip" + Math.random().toString(36).slice(2, 9);
  g += `<clipPath id="${clip}"><rect x="${mL}" y="${mT - 4}" width="${W - mL - mR}" height="${H - mT - mB + 8}"/></clipPath><g clip-path="url(#${clip})">`;
  for (const s of series) {
    if (!s.pts.length) continue;
    const d = s.pts.map(([x, y]) => `${X(x).toFixed(1)},${Y(y).toFixed(1)}`).join(" ");
    const c = s.cls ?? 0;
    if (s.area) { const base = !o.logY && ymin < 0 && ymax > 0 ? Y(0) : H - mB; g += `<polygon class="area${c % 2}" points="${X(s.pts[0][0])},${base} ${d} ${X(s.pts[s.pts.length - 1][0])},${base}"/>`; }
    if (!s.dotsOnly) g += `<polyline class="s${c}" points="${d}"${s.dashed ? ' stroke-dasharray="6 4"' : ""}/>`;
    if (s.dots || s.dotsOnly) g += s.pts.map(([x, y]) => `<circle class="f${c}" cx="${X(x).toFixed(1)}" cy="${Y(y).toFixed(1)}" r="${s.r || 3}"/>`).join("");
  }
  g += `</g>`;
  if (o.xlabel) g += `<text class="lbl-axis" x="${(mL + W - mR) / 2}" y="${H - 6}" text-anchor="middle">${esc(o.xlabel)}</text>`;
  if (o.ylabel) g += `<text class="lbl-axis" x="12" y="${(mT + H - mB) / 2}" text-anchor="middle" transform="rotate(-90 12 ${(mT + H - mB) / 2})">${esc(o.ylabel)}</text>`;
  const legend = series.filter((s) => s.label).map((s) => `<span><i class="c${s.cls ?? 0}"></i>${esc(s.label)}</span>`).join("");
  return `<div class="chart"><svg viewBox="0 0 ${W} ${H}" role="img">${g}</svg>${legend ? `<div class="chart-legend">${legend}</div>` : ""}</div>`;
}

/** Bar chart / histogram. o = { bars:[{label, value, cls}], W, H, yfmt, ylabel, highlight:index } */
export function barChart(o) {
  const W = o.W || 600, H = o.H || 240, mL = 50, mR = 10, mT = 14, mB = 34;
  const n = o.bars.length, max = o.ymax ?? Math.max(...o.bars.map((b) => b.value), 1e-12);
  const bw = (W - mL - mR) / n, Y = (v) => H - mB - (v / max) * (H - mT - mB), yf = o.yfmt || ((v) => fmt(v));
  let g = "";
  for (const t of ticks(0, max, 4)) g += `<line class="grid" x1="${mL}" y1="${Y(t)}" x2="${W - mR}" y2="${Y(t)}"/><text class="lbl-axis" x="${mL - 6}" y="${Y(t) + 4}" text-anchor="end">${esc(yf(t))}</text>`;
  const every = Math.max(1, Math.ceil(n / 14));
  o.bars.forEach((b, i) => {
    const x = mL + i * bw + bw * 0.12, h = Math.max(0, H - mB - Y(b.value));
    g += `<rect class="f${b.cls ?? (i === o.highlight ? 0 : 1)}" x="${x.toFixed(1)}" y="${Y(b.value).toFixed(1)}" width="${(bw * 0.76).toFixed(1)}" height="${h.toFixed(1)}" rx="2"><title>${esc(b.label)}: ${esc(yf(b.value))}</title></rect>`;
    if (i % every === 0) g += `<text class="lbl-axis" x="${(x + bw * 0.38).toFixed(1)}" y="${H - mB + 14}" text-anchor="middle">${esc(b.label)}</text>`;
  });
  g += `<line class="axis" x1="${mL}" y1="${H - mB}" x2="${W - mR}" y2="${H - mB}"/>`;
  if (o.xlabel) g += `<text class="lbl-axis" x="${(mL + W - mR) / 2}" y="${H - 4}" text-anchor="middle">${esc(o.xlabel)}</text>`;
  return `<div class="chart"><svg viewBox="0 0 ${W} ${H}" role="img">${g}</svg></div>`;
}

/** Segmented control: returns HTML; wire with onSeg(root, name, cb) */
export const seg = (name, options, active) =>
  `<div class="demo-seg" data-seg="${name}">${options.map(([v, label]) => `<button type="button" data-v="${esc(v)}" class="${v === active ? "on" : ""}">${label}</button>`).join("")}</div>`;
export function onSeg(root, name, cb) {
  const box = root.querySelector(`[data-seg="${name}"]`);
  box.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    box.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b));
    cb(b.dataset.v);
  });
}
/** Slider row: returns HTML with a live <b> value; read with root.querySelector('#id') */
export const slider = (id, label, min, max, step, value) =>
  `<label class="demo-label" for="${id}">${label}: <b id="${id}-v"></b></label><input class="demo-slider" id="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${value}">`;
/** Typeset math placed inside a demo (after you set innerHTML containing $…$ spans made by tex()) */
export const tex = (s, display = false) => display
  ? `<div class="math math-display" data-tex="${esc(s)}">${esc(s)}</div>`
  : `<span class="math math-inline" data-tex="${esc(s)}">${esc(s)}</span>`;
export const typeset = (el) => (window.SP && window.SP.renderMath ? window.SP.renderMath(el) : null);
/** Hex view with coloured, hoverable fields: fields = [{hex, name, cls:0-5}] */
export const hexView = (fields) =>
  `<div class="hexview">${fields.map((f, i) => `<span class="hx c${f.cls ?? i % 6}" data-i="${i}" title="${esc(f.name)}">${f.hex}</span>`).join("")}</div>`;
