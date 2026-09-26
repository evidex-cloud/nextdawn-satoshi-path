// Inline demo · elliptic-curves-real — chord-and-tangent addition on the real curve y² = x³ + 7.
// Move P and Q along the curve (x slider + upper/lower branch); the demo draws the line, the third crossing,
// the reflection and R = P + Q, and prints λ, x₃, y₃ with a check that R really lies on the curve.
import { seg, onSeg, tex, typeset } from "./_viz.js";

const XMIN = Math.cbrt(-7); // ≈ −1.913, where the curve crosses the x-axis
const X0 = -2.6, X1 = 4.4, Y0 = -9.6, Y1 = 9.6, W = 560, H = 420, M = 20;
const px = (x) => M + ((x - X0) / (X1 - X0)) * (W - 2 * M);
const py = (y) => H - M - ((y - Y0) / (Y1 - Y0)) * (H - 2 * M);
const yOf = (x) => Math.sqrt(Math.max(0, x ** 3 + 7));

const CURVE = (() => {
  const pts = [];
  for (let i = 0; i <= 90; i++) { const t = i / 90, x = XMIN + (X1 - XMIN) * t * t; const y = yOf(x); if (y <= Y1) pts.push([x, y]); }
  const up = pts.map(([x, y]) => `${px(x).toFixed(1)},${py(y).toFixed(1)}`), lo = pts.map(([x, y]) => `${px(x).toFixed(1)},${py(-y).toFixed(1)}`).reverse();
  return "M" + lo.join(" L") + " L" + up.slice(1).join(" L");
})();

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const f = (v) => (Math.abs(v) < 5e-4 ? "0" : v.toFixed(3));
  root.innerHTML = `<div class="demo">
    <div class="demo-head">📐 ${T("实数曲线上的点加法", "Point addition on the real curve")} <small>y² = x³ + 7</small></div>
    <div class="demo-block">${seg("ecr", [["add", "P + Q"], ["dbl", T("2P（切线）", "2P (tangent)")]], "add")}</div>
    <div class="demo-grid">
      <div class="demo-block">${`<label class="demo-label" for="er-xp">P ${T("的 x", "x")}: <b id="er-xp-v"></b></label><input class="demo-slider" id="er-xp" type="range" min="${XMIN.toFixed(3)}" max="3.5" step="0.01" value="0">`}
        ${seg("erps", [["1", T("上半支", "upper")], ["-1", T("下半支", "lower")]], "1")}</div>
      <div class="demo-block" id="er-qbox">${`<label class="demo-label" for="er-xq">Q ${T("的 x", "x")}: <b id="er-xq-v"></b></label><input class="demo-slider" id="er-xq" type="range" min="${XMIN.toFixed(3)}" max="3.5" step="0.01" value="2">`}
        ${seg("erqs", [["1", T("上半支", "upper")], ["-1", T("下半支", "lower")]], "1")}</div>
    </div>
    <div class="chart" id="er-svg"></div>
    <div id="er-out"></div>
    <p class="demo-tip">${T("试试：把 Q 挪到和 P 同一个 x、换到另一半支，直线变成竖直，结果是无穷远点 O。再切到 2P，把 P 放在 x = 0 的上半支：切线是水平的，2P 恰好等于 −P，所以 3P = O。", "Try it: slide Q to the same x as P on the other branch — the line turns vertical and the result is the point at infinity O. Then switch to 2P with P at x = 0 on the upper branch: the tangent is horizontal and 2P equals −P, so 3P = O.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let mode = "add", sp = 1, sq = 1;

  function run() {
    const xp = Math.max(+$("#er-xp").value, XMIN), xq = Math.max(+$("#er-xq").value, XMIN);
    $("#er-xp-v").textContent = xp.toFixed(2); $("#er-xq-v").textContent = xq.toFixed(2);
    $("#er-qbox").style.opacity = mode === "dbl" ? ".4" : "1";
    const P = [xp, sp * yOf(xp)], Q = mode === "dbl" ? P : [xq, sq * yOf(xq)];
    let g = `<line x1="${M}" y1="${py(0)}" x2="${W - M}" y2="${py(0)}" class="fx-axis"/><line x1="${px(0)}" y1="${M}" x2="${px(0)}" y2="${H - M}" class="fx-axis"/>`;
    g += `<path d="${CURVE}" class="fx-line-blue"/>`;
    let out;
    const samePt = Math.abs(P[0] - Q[0]) < 1e-9 && Math.abs(P[1] - Q[1]) < 1e-9;
    const vertical = (Math.abs(P[0] - Q[0]) < 1e-9 && !samePt) || (samePt && Math.abs(P[1]) < 1e-9);
    if (vertical) {
      g += `<line x1="${px(P[0])}" y1="${M}" x2="${px(P[0])}" y2="${H - M}" class="fx-line-hl fx-dash"/>`;
      out = `${tex(`P + ${mode === "dbl" ? "P" : "Q"} = O`, true)}<div class="demo-meta">${T("直线是竖直的，不会再碰到曲线：结果是无穷远点 O。", "The line is vertical and never meets the curve again: the result is the point at infinity O.")}</div>`;
    } else {
      const lam = samePt ? (3 * P[0] ** 2) / (2 * P[1]) : (Q[1] - P[1]) / (Q[0] - P[0]);
      const x3 = lam * lam - P[0] - Q[0], y3 = lam * (P[0] - x3) - P[1];
      const line = (x) => P[1] + lam * (x - P[0]);
      // clip the line to the plot box (the chart's SVG has overflow: visible)
      let xa = X0, xb = X1;
      if (Math.abs(lam) > 1e-12) {
        const xs = [(Y0 - P[1]) / lam + P[0], (Y1 - P[1]) / lam + P[0]].sort((a, b) => a - b);
        xa = Math.max(X0, xs[0]); xb = Math.min(X1, xs[1]);
      }
      g += `<line x1="${px(xa).toFixed(1)}" y1="${py(line(xa)).toFixed(1)}" x2="${px(xb).toFixed(1)}" y2="${py(line(xb)).toFixed(1)}" class="fx-line-hl"/>`;
      const inView = x3 <= X1 && Math.abs(y3) <= Y1;
      if (inView) {
        g += `<line x1="${px(x3)}" y1="${py(-y3)}" x2="${px(x3)}" y2="${py(y3)}" class="fx-line fx-dash"/>`;
        g += `<circle cx="${px(x3)}" cy="${py(-y3)}" r="6" class="fx-box2"/><circle cx="${px(x3)}" cy="${py(y3)}" r="7" class="fx-fill-orange"/><text x="${px(x3) + 10}" y="${py(y3) + 16}" class="fx-t-hl">R = ${mode === "dbl" ? "2P" : "P + Q"}</text>`;
      }
      out = `${tex(`\\lambda = ${samePt ? `\\frac{3x_1^2}{2y_1} = \\frac{3 \\times (${f(P[0])})^2}{2 \\times (${f(P[1])})}` : `\\frac{y_2 - y_1}{x_2 - x_1} = \\frac{${f(Q[1])} - (${f(P[1])})}{${f(Q[0])} - (${f(P[0])})}`} = ${f(lam)}`, true)}
        ${tex(`x_3 = \\lambda^2 - x_1 - x_2 = ${f(x3)}, \\qquad y_3 = \\lambda(x_1 - x_3) - y_1 = ${f(y3)}`, true)}
        <div class="demo-meta">${T(`验算：y₃² = ${f(y3 * y3)}，x₃³ + 7 = ${f(x3 ** 3 + 7)}，R 在曲线上。`, `Check: y₃² = ${f(y3 * y3)} and x₃³ + 7 = ${f(x3 ** 3 + 7)}, so R is on the curve.`)}${inView ? "" : T(" （R 落在画面之外。）", " (R lies outside the picture.)")}</div>`;
    }
    g += `<circle cx="${px(P[0])}" cy="${py(P[1])}" r="6" class="fx-fill-ink"/><text x="${px(P[0]) - 16}" y="${py(P[1]) - 10}" class="fx-t-b">P</text>`;
    if (mode === "add") g += `<circle cx="${px(Q[0])}" cy="${py(Q[1])}" r="6" class="fx-fill-ink"/><text x="${px(Q[0]) + 8}" y="${py(Q[1]) - 10}" class="fx-t-b">Q</text>`;
    $("#er-svg").innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="real curve" style="max-width:560px;margin:0 auto;display:block">${g}</svg>`;
    $("#er-out").innerHTML = `<div class="demo-out">${out}</div>`;
    typeset($("#er-out"));
  }
  onSeg(root, "ecr", (v) => { mode = v; run(); });
  onSeg(root, "erps", (v) => { sp = +v; run(); });
  onSeg(root, "erqs", (v) => { sq = +v; run(); });
  ["#er-xp", "#er-xq"].forEach((s) => $(s).addEventListener("input", run));
  run();
}
