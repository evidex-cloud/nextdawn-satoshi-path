// Main demo · mining-pools — solo vs pool income over one year for a chosen hashrate.
// Solo: daily block count ~ Poisson(144·s). FPPS: a fixed price per share (≈ smooth). PPLNS: the pool's own
// blocks ~ Poisson(144·S) per day, each split by your share of the pool's hashrate. Seeded, so "re-roll" is reproducible.
import { lineChart, seg, onSeg, slider, tex, typeset, fmt, pct } from "./_viz.js";
import { rng } from "./_btc.js";

const SUBSIDY = 3.125, FEES = 0.022, REWARD = SUBSIDY + FEES; // BTC per block (Sept 2026 averages, facts.md)
const H_NET = 900e18; // ~0.9 ZH/s as of Sept 2026 (facts.md), rounded for teaching

// Knuth Poisson sampler (λ up to a few hundred is fine here)
function poisson(r, lambda) {
  if (lambda > 200) { const z = Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r()); return Math.max(0, Math.round(lambda + Math.sqrt(lambda) * z)); }
  const L = Math.exp(-lambda); let k = 0, p = 1;
  do { k++; p *= r(); } while (p > L);
  return k - 1;
}
const fmtH = (h) => { const u = [[1e18, "EH/s"], [1e15, "PH/s"], [1e12, "TH/s"]]; for (const [v, s] of u) if (h >= v) return `${+(h / v).toPrecision(3)} ${s}`; return `${h} H/s`; };

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">🎰 ${T("单干 vs 矿池：同样的算力，一年的收入曲线", "Solo vs pool: one year of income for the same hashrate")} <small>${T("全网约 900 EH/s，每块 3.125 BTC + 约 0.022 BTC 手续费", "network ≈ 900 EH/s, 3.125 BTC + ≈ 0.022 BTC fees per block")}</small></div>
    <div class="demo-block">
      <div class="demo-label">${T("快速选择", "Presets")}</div>
      ${seg("mp-pre", [["12.5", T("业余小设备约 3 TH/s", "Hobby device ≈ 3 TH/s")], ["14.502", T("一台矿机 318 TH/s", "One machine 318 TH/s")], ["17", T("Carol 的矿场 100 PH/s", "Carol's farm 100 PH/s")], ["19", T("大型矿企 10 EH/s", "Large miner 10 EH/s")]], "17")}
      ${slider("mp-h", T("你的算力（对数刻度）", "Your hashrate (log scale)"), 12, 19.5, 0.001, 17)}
    </div>
    <div class="demo-grid">
      <div class="demo-block">
        <div class="demo-label">${T("矿池规模（占全网）", "Pool size (share of network)")}</div>
        ${seg("mp-pool", [["0.025", "2.5%"], ["0.09", "9%"], ["0.25", "25%"]], "0.09")}
        <div class="demo-label" style="margin-top:10px">${T("结算方式", "Payout scheme")}</div>
        ${seg("mp-sch", [["fpps", "FPPS"], ["pplns", "PPLNS"]], "fpps")}
      </div>
      <div class="demo-block">
        ${slider("mp-fee", T("矿池费率（示例假设）", "Pool fee (assumed for illustration)"), 0, 4, 0.5, 2)}
        <div class="demo-btns" style="margin-top:10px"><button class="demo-btn" id="mp-roll">🎲 ${T("重新掷一次运气", "Re-roll the luck")}</button></div>
      </div>
    </div>
    <div id="mp-chart"></div>
    <div class="stat-row" id="mp-stats"></div>
    <div id="mp-math"></div>
    <p class="demo-tip">${T("先选“Carol 的矿场”，多点几次“重新掷一次运气”：五条单干曲线每次都长得很不一样（有的年份 3 个块，有的 9 个），矿池曲线却几乎不动。再换成“一台矿机”：单干曲线多半一整年都是 0。", "Pick “Carol's farm” and re-roll a few times: the five solo paths look completely different each time (3 blocks one year, 9 the next), while the pool line barely moves. Then switch to “One machine”: most solo paths stay at zero for the whole year.")}</p>
  </div>`;

  const $ = (s) => root.querySelector(s);
  let seed = 11, S = 0.09, scheme = "fpps";
  onSeg(root, "mp-pre", (v) => { $("#mp-h").value = v; run(); });
  onSeg(root, "mp-pool", (v) => { S = +v; run(); });
  onSeg(root, "mp-sch", (v) => { scheme = v; run(); });
  ["#mp-h", "#mp-fee"].forEach((s) => $(s).addEventListener("input", run));
  $("#mp-roll").addEventListener("click", () => { seed += 1; run(); });

  function run() {
    const h = 10 ** +$("#mp-h").value, f = +$("#mp-fee").value / 100;
    const s = Math.min(h / H_NET, 0.49);
    $("#mp-h-v").textContent = fmtH(h);
    $("#mp-fee-v").textContent = `${(+$("#mp-fee").value).toFixed(1)}%`;
    const days = 365, lamDay = 144 * s;
    const expect = lamDay * days * REWARD;
    // five solo paths
    const solo = [];
    for (let k = 0; k < 5; k++) {
      const r = rng(seed * 101 + k * 7919);
      let c = 0; const pts = [[0, 0]];
      for (let d = 1; d <= days; d++) { c += poisson(r, lamDay) * REWARD; pts.push([d, c]); }
      solo.push(pts);
    }
    // pool path
    const r = rng(seed * 31 + 5);
    let c = 0; const pool = [[0, 0]];
    const Sx = Math.max(S, s), myFrac = s / Sx; // a pool is at least as big as you
    for (let d = 1; d <= days; d++) {
      if (scheme === "fpps") c += (1 - f) * lamDay * REWARD;
      else { const nb = poisson(r, 144 * Sx); for (let i = 0; i < nb; i++) c += (1 - f) * (SUBSIDY + FEES * (0.5 + r())) * myFrac; }
      pool.push([d, c]);
    }
    const series = solo.map((p, i) => ({ points: p, cls: 1, label: i === 0 ? T("单干（5 次独立的运气）", "Solo (5 independent runs of luck)") : undefined }));
    series.push({ points: pool, cls: 0, label: scheme === "fpps" ? T("矿池 FPPS（扣费后）", "Pool, FPPS (after fee)") : T("矿池 PPLNS（扣费后）", "Pool, PPLNS (after fee)") });
    series.push({ f: (x) => (x * expect) / days, cls: 2, dashed: true, label: T("期望（不扣费）", "Expected (before fee)") });
    const ymax = Math.max(expect * 1.15, ...solo.map((p) => p[days][1]), pool[days][1]) || 1;
    $("#mp-chart").innerHTML = lineChart({
      series, xmin: 0, xmax: days, ymin: 0, ymax, H: 260, xstep: 60,
      xlabel: T("天数", "day"), ylabel: T("累计收入（BTC）", "cumulative BTC"), xfmt: (v) => String(v), yfmt: (v) => fmt(v),
    });
    const lamYr = lamDay * days;
    const p0 = Math.exp(-lamYr);
    const cvSolo = 1 / Math.sqrt(lamYr);
    const cvPool = scheme === "fpps" ? 0 : 1 / Math.sqrt(144 * Math.max(S, s) * days);
    const soloEnds = solo.map((p) => p[days][1]);
    const wait = 1 / lamDay;
    const waitTxt = wait > 730 ? T(`约 ${fmt(wait / 365)} 年`, `≈ ${fmt(wait / 365)} years`) : wait >= 1 ? T(`约 ${fmt(wait)} 天`, `≈ ${fmt(wait)} days`) : T(`约 ${fmt(wait * 24)} 小时`, `≈ ${fmt(wait * 24)} hours`);
    $("#mp-stats").innerHTML = `
      <div class="stat"><div class="k">${T("你占全网算力", "Your share of hashrate")}</div><div class="v">${s < 1e-4 ? s.toExponential(2) : pct(s, 3)}</div><div class="s">${T("平均出块等待", "average wait per block")} ${waitTxt}</div></div>
      <div class="stat"><div class="k">${T("一年期望收入", "Expected per year")}</div><div class="v acc">${fmt(expect)} BTC</div><div class="s">${fmt(lamYr)} ${T("个块", "blocks")}</div></div>
      <div class="stat"><div class="k">${T("单干：一年颗粒无收的概率", "Solo: chance of zero all year")}</div><div class="v ${p0 > 0.5 ? "neg" : ""}">${p0 < 1e-4 ? "≈ 0" : pct(p0, 1)}</div><div class="s">${T("这 5 次：", "these 5 runs: ")}${soloEnds.map((x) => fmt(x)).join(" / ")} BTC</div></div>
      <div class="stat"><div class="k">${T("一年收入的相对波动 CV", "Year-income swing (CV)")}</div><div class="v">${T("单干", "solo")} ${cvSolo > 10 ? fmt(cvSolo) : pct(cvSolo, 0)}</div><div class="s">${T("矿池", "pool")} ${scheme === "fpps" ? T("≈ 0（矿池扛运气）", "≈ 0 (pool carries luck)") : pct(cvPool, 1)}</div></div>`;
    $("#mp-math").innerHTML = tex(`\\text{CV}_{\\text{${T("单干", "solo")}}} = \\frac{1}{\\sqrt{144 \\times s \\times 365}} = \\frac{1}{\\sqrt{${fmt(lamYr)}}} \\approx ${cvSolo > 10 ? fmt(cvSolo) : cvSolo.toFixed(3)}`, true);
    typeset($("#mp-math"));
  }
  run();
}
