// Inline demo · bitcoin-world-vol — volatility and drawdowns on seeded random price paths (a statistics toy, not a forecast).
// Daily log-returns r ~ Normal(ln(1+μ)/365, σ_day²) for 4 years. Shows σ_yr = σ_day·√365 (theory vs realized),
// the drawdown DD_t = 1 − P_t / max_{s≤t} P_s, and how often 200 such paths suffer a ≥ 50% drawdown.
import { rng } from "./_btc.js";
import { lineChart, slider, tex, typeset, fmt, pct } from "./_viz.js";

const DAYS = 4 * 365 + 1;

export function path(sigma, mu, seed) {
  const r = rng(seed), m = Math.log(1 + mu) / 365, P = [100], rets = [];
  let peak = 100, maxDD = 0;
  const dd = [0];
  for (let d = 1; d < DAYS; d++) {
    const z = Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
    const lr = m + sigma * z;
    rets.push(lr);
    const p = P[d - 1] * Math.exp(lr);
    P.push(p);
    peak = Math.max(peak, p);
    const x = 1 - p / peak;
    dd.push(x); maxDD = Math.max(maxDD, x);
  }
  const mean = rets.reduce((a, b) => a + b, 0) / rets.length;
  const sd = Math.sqrt(rets.reduce((a, b) => a + (b - mean) ** 2, 0) / (rets.length - 1));
  return { P, dd, maxDD, realized: sd * Math.sqrt(365), final: P[P.length - 1] / 100 };
}

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">🎢 ${T("波动率与回撤实验室", "Volatility and drawdown lab")} <small>${T("随机游走的 4 年价格路径，仅作统计演示", "4-year random-walk price paths, a statistics toy only")}</small></div>
    <div class="demo-grid">
      <div class="demo-block">${slider("bv-s", T("每日波动 σ日", "Daily volatility σ_day"), 0.5, 6, 0.1, 3)}</div>
      <div class="demo-block">${slider("bv-m", T("中位年趋势（假设）", "Median yearly trend (assumption)"), -50, 50, 1, 0)}</div>
    </div>
    <div class="demo-btns"><button class="demo-btn" id="bv-new">🎲 ${T("换一条路径", "New path")}</button><span class="demo-meta" id="bv-seed"></span></div>
    <div id="bv-f"></div>
    <div class="stat-row" id="bv-stats"></div>
    <div id="bv-c1"></div>
    <div id="bv-c2"></div>
    <p class="demo-tip">${T("把趋势设为 0、日波动设为 3%：价格没有任何“方向”，可 200 条路径里大多数都经历过 50% 以上的回撤。把日波动降到 1%，看看回撤怎样缩小。这只是统计玩具，不是价格预测。", "Set the trend to 0 and daily volatility to 3%: the price has no “direction” at all, yet most of the 200 paths suffer a drawdown of 50% or more. Lower daily volatility to 1% and watch drawdowns shrink. It's a statistics toy, not a price forecast.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let seed = 21;
  $("#bv-new").addEventListener("click", () => { seed++; run(); });
  ["#bv-s", "#bv-m"].forEach((s) => $(s).addEventListener("input", run));

  function run() {
    const s = +$("#bv-s").value / 100, mu = +$("#bv-m").value / 100;
    $("#bv-s-v").textContent = `${(s * 100).toFixed(1)}%`;
    $("#bv-m-v").textContent = `${mu >= 0 ? "+" : ""}${Math.round(mu * 100)}%`;
    $("#bv-seed").textContent = T(`路径编号 ${seed}`, `path #${seed}`);
    const one = path(s, mu, seed);
    let big = 0; const dds = [];
    for (let k = 0; k < 200; k++) { const p = path(s, mu, 1000 + k); dds.push(p.maxDD); if (p.maxDD >= 0.5) big++; }
    dds.sort((a, b) => a - b);
    $("#bv-f").innerHTML = tex(`\\sigma_{\\text{yr}} = \\sigma_{\\text{day}}\\sqrt{365} = ${(s * 100).toFixed(1)}\\% \\times 19.1 \\approx ${(s * Math.sqrt(365) * 100).toFixed(0)}\\%`, true);
    typeset($("#bv-f"));
    $("#bv-stats").innerHTML = `
      <div class="stat"><div class="k">${T("这条路径的实测年化波动", "Realized annual vol (this path)")}</div><div class="v">${pct(one.realized, 0)}</div><div class="s">${T("理论", "theory")} ${pct(s * Math.sqrt(365), 0)}</div></div>
      <div class="stat"><div class="k">${T("这条路径的最大回撤", "Max drawdown (this path)")}</div><div class="v neg">${pct(one.maxDD, 0)}</div><div class="s">${T("回本需涨", "gain to recover")} ${pct(one.maxDD / (1 - one.maxDD), 0)}</div></div>
      <div class="stat"><div class="k">${T("4 年后 / 起点", "After 4 years / start")}</div><div class="v">×${fmt(one.final)}</div></div>
      <div class="stat"><div class="k">${T("200 条路径中回撤 ≥ 50%", "Of 200 paths, drawdown ≥ 50%")}</div><div class="v acc">${pct(big / 200, 0)}</div><div class="s">${T("最大回撤中位数", "median max drawdown")} ${pct(dds[100], 0)}</div></div>`;
    const step = 5;
    $("#bv-c1").innerHTML = lineChart({
      series: [{ points: one.P.filter((_, i) => i % step === 0).map((p, i) => [(i * step) / 365, p]), cls: 0, label: T("价格（起点 = 100，对数刻度）", "Price (start = 100, log scale)") }],
      xmin: 0, xmax: 4, logY: true, H: 200, xstep: 1, xfmt: (v) => T(`${v} 年`, `yr ${v}`), yfmt: (v) => fmt(v),
    });
    $("#bv-c2").innerHTML = lineChart({
      series: [{ points: one.dd.filter((_, i) => i % step === 0).map((d, i) => [(i * step) / 365, 100 * d]), cls: 3, area: true, label: T("回撤 DD（%，越高越深）", "Drawdown DD (%, higher = deeper)") }],
      xmin: 0, xmax: 4, ymin: 0, ymax: 100, H: 170, xstep: 1, xfmt: (v) => T(`${v} 年`, `yr ${v}`), yfmt: (v) => `${Math.round(v)}%`,
    });
  }
  run();
}
