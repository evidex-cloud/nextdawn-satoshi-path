// Inline demo · l2-spectrum-trust — the two faces of an m-of-n federation, and how 1-of-N compares.
// P(theft) = Σ_{k≥m} C(n,k) q^k (1−q)^{n−k};  P(freeze) = Σ_{k≥n−m+1} C(n,k) u^k (1−u)^{n−k};  1-of-N theft = q^n.
// Members are assumed independent — the strongest (and most fragile) assumption; the lesson says so.
import { lineChart, seg, onSeg, slider, tex, typeset, texNum } from "./_viz.js";

const C = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i; return r; };
const tail = (n, from, p) => { let s = 0; for (let k = Math.max(0, from); k <= n; k++) s += C(n, k) * p ** k * (1 - p) ** (n - k); return s; };
const PRESETS = { liquid: [15, 11], fedi: [4, 3], two: [3, 2], one: [1, 1] };

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">🏛️ ${T("联邦的两面：难偷，也容易卡住", "Two faces of a federation: hard to rob, easy to jam")}</div>
    <div class="demo-block">${seg("pre", [["liquid", T("Liquid 11-of-15", "Liquid 11-of-15")], ["fedi", T("Fedimint 例：3-of-4", "Fedimint e.g. 3-of-4")], ["two", "2-of-3"], ["one", T("单一托管方", "single custodian")]], "liquid")}</div>
    <div class="demo-grid">
      <div class="demo-block">${slider("lt-n", T("成员数 n", "Members n"), 1, 21, 1, 15)}</div>
      <div class="demo-block">${slider("lt-m", T("所需签名 m", "Signatures needed m"), 1, 21, 1, 11)}</div>
      <div class="demo-block">${slider("lt-q", T("每人作恶/被攻破的概率 q", "Chance each member is malicious/compromised, q"), 0, 50, 1, 10)}</div>
      <div class="demo-block">${slider("lt-u", T("每人拒绝/离线的概率 u", "Chance each member refuses/is offline, u"), 0, 50, 1, 10)}</div>
    </div>
    <div id="lt-tex"></div>
    <div class="stat-row" id="lt-stats"></div>
    <div id="lt-chart"></div>
    <p class="demo-tip">${T("固定 n = 15，把 m 从 1 拖到 15：红线（失窃）一路降到几乎为零，蓝线（冻结）却一路升高。没有一个门槛能同时让两者都最小，这就是联邦设计的取舍。再把 q 调到 30%：成员“彼此独立”的假设一旦不成立（同一辖区、同一软件漏洞），实际风险会比图上高得多。", "Keep n = 15 and drag m from 1 to 15: the red line (theft) falls to nearly zero while the blue line (freeze) climbs. No threshold minimizes both; that's the federation trade-off. Then raise q to 30%: if the “independent members” assumption fails (same jurisdiction, same software bug), real risk is far higher than the chart shows.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  onSeg(root, "pre", (v) => { const [n, m] = PRESETS[v]; $("#lt-n").value = n; $("#lt-m").value = m; run(); });
  ["#lt-n", "#lt-m", "#lt-q", "#lt-u"].forEach((s) => $(s).addEventListener("input", run));

  function run() {
    const n = +$("#lt-n").value;
    let m = +$("#lt-m").value;
    if (m > n) { m = n; $("#lt-m").value = n; }
    const q = +$("#lt-q").value / 100, u = +$("#lt-u").value / 100;
    $("#lt-n-v").textContent = n; $("#lt-m-v").textContent = m;
    $("#lt-q-v").textContent = `${Math.round(q * 100)}%`; $("#lt-u-v").textContent = `${Math.round(u * 100)}%`;
    const theft = tail(n, m, q), freeze = tail(n, n - m + 1, u), oneOfN = q ** n;
    const fmtP = (p) => (p === 0 ? "0" : p < 1e-3 ? p.toExponential(1) : `${(p * 100).toFixed(p < 0.1 ? 2 : 1)}%`);
    $("#lt-tex").innerHTML = tex(`P(\\text{${en ? "theft" : "失窃"}}) = \\sum_{k=${m}}^{${n}} \\binom{${n}}{k} ${q.toFixed(2)}^k\\,${(1 - q).toFixed(2)}^{${n}-k} \\approx ${texNum(theft)}`, true)
      + tex(`P(\\text{${en ? "freeze" : "冻结"}}) = \\sum_{k=${n - m + 1}}^{${n}} \\binom{${n}}{k} ${u.toFixed(2)}^k\\,${(1 - u).toFixed(2)}^{${n}-k} \\approx ${texNum(freeze)}`, true);
    typeset($("#lt-tex"));
    $("#lt-stats").innerHTML = `
      <div class="stat"><div class="k">${T(`失窃：≥ ${m} 人合谋`, `Theft: ≥ ${m} collude`)}</div><div class="v neg">${fmtP(theft)}</div></div>
      <div class="stat"><div class="k">${T(`冻结：≥ ${n - m + 1} 人不签`, `Freeze: ≥ ${n - m + 1} don't sign`)}</div><div class="v acc">${fmtP(freeze)}</div></div>
      <div class="stat"><div class="k">${T(`对比 1-of-${n}：全体作恶才失窃`, `Compare 1-of-${n}: theft only if all cheat`)}</div><div class="v pos">${fmtP(oneOfN)}</div><div class="s">q<sup>n</sup></div></div>
      <div class="stat"><div class="k">${T("对比单一托管方", "Compare a single custodian")}</div><div class="v">${fmtP(q)} / ${fmtP(u)}</div><div class="s">${T("失窃 / 冻结", "theft / freeze")}</div></div>`;
    const pts = (f) => Array.from({ length: n }, (_, i) => [i + 1, Math.max(f(i + 1), 1e-15)]);
    $("#lt-chart").innerHTML = lineChart({
      series: [
        { points: pts((mm) => tail(n, mm, q)), cls: 3, label: T("失窃概率", "P(theft)"), dots: true },
        { points: pts((mm) => tail(n, n - mm + 1, u)), cls: 1, label: T("冻结概率", "P(freeze)"), dots: true },
      ],
      xmin: 1, xmax: Math.max(n, 2), logY: true, ymin: 1e-15, ymax: 1, H: 230, markers: [{ x: m, label: `m = ${m}` }],
      xlabel: T(`门槛 m（n = ${n}），纵轴对数刻度`, `threshold m (n = ${n}), log-scale y`), xfmt: (v) => String(Math.round(v)), yfmt: (v) => (v >= 0.01 ? `${Math.round(v * 100)}%` : v.toExponential(0)),
    });
  }
  run();
}
