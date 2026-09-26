// Inline demo · mining-attacks-snipe — when does re-mining a fat block beat mining on top of it?
// Simplified model (no γ, give up on failure): snipe wins with prob. α² and earns B_fat + B̄;
// honest mining earns 2α·B̄ over the same two blocks.  Snipe pays ⇔ B_fat > B̄ (2/α − 1).
import { lineChart, seg, onSeg, slider, tex, typeset, fmt } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const PRE = {
    today: { a: 25, b: 3.15, f: 3.2 },
    halving: { a: 25, b: 12.5, f: 40.8 },
    future: { a: 25, b: 1.0, f: 9.0 },
  };
  root.innerHTML = `<div class="demo">
    <div class="demo-head">🎯 ${T("费用狙击计算器", "Fee-sniping calculator")} <small>${T("重挖肥块 vs 接着往下挖", "re-mine the fat block vs build on it")}</small></div>
    <div class="demo-block">${seg("fs-pre", [["today", T("2026 年平常日", "Ordinary day, 2026")], ["halving", T("减半日 · 区块 840,000", "Halving day · block 840,000")], ["future", T("手续费主导的未来（示意）", "Fee-dominated future (illustrative)")]], "halving")}</div>
    <div class="demo-grid-3">
      <div class="demo-block">${slider("fs-a", T("狙击者算力份额 α", "Sniper's hashrate share α"), 5, 49, 1, 25)}</div>
      <div class="demo-block">${slider("fs-b", T("普通区块收入 B̄（BTC）", "Ordinary block reward B̄ (BTC)"), 0.2, 20, 0.05, 12.5)}</div>
      <div class="demo-block">${slider("fs-f", T("肥块收入 B_fat（BTC）", "Fat block reward B_fat (BTC)"), 0.2, 120, 0.1, 40.8)}</div>
    </div>
    <div id="fs-out"></div>
    <div id="fs-chart"></div>
    <p class="demo-tip">${T("“减半日”那天区块 840,000 很肥，但当天的普通区块也很肥，门槛高达约 87 BTC。切到“手续费主导的未来”：补贴只剩零头时，一个比普通块肥 9 倍的区块就足以让 25% 的矿池动心。", "On halving day block 840,000 was fat, but so was every ordinary block that day, so the threshold was about 87 BTC. Switch to the “fee-dominated future”: once the subsidy is small change, a block 9× fatter than usual is enough to tempt a 25% pool.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  onSeg(root, "fs-pre", (v) => { const p = PRE[v]; $("#fs-a").value = p.a; $("#fs-b").value = p.b; $("#fs-f").value = p.f; run(); });
  ["#fs-a", "#fs-b", "#fs-f"].forEach((s) => $(s).addEventListener("input", run));

  function run() {
    const a = +$("#fs-a").value / 100, b = +$("#fs-b").value, f = +$("#fs-f").value;
    $("#fs-a-v").textContent = `${Math.round(a * 100)}%`;
    $("#fs-b-v").textContent = `${b} BTC`;
    $("#fs-f-v").textContent = `${f} BTC`;
    const snipe = a * a * (f + b), honest = 2 * a * b, thr = b * (2 / a - 1), pays = snipe > honest;
    $("#fs-out").innerHTML = `<div class="stat-row">
        <div class="stat"><div class="k">${T("狙击期望 α²(B_fat + B̄)", "Snipe E = α²(B_fat + B̄)")}</div><div class="v">${fmt(snipe)} BTC</div></div>
        <div class="stat"><div class="k">${T("诚实期望 2αB̄", "Honest E = 2αB̄")}</div><div class="v">${fmt(honest)} BTC</div></div>
        <div class="stat"><div class="k">${T("门槛 B̄(2/α − 1)", "Threshold B̄(2/α − 1)")}</div><div class="v acc">${fmt(thr)} BTC</div></div>
        <div class="stat"><div class="k">${T("结论", "Verdict")}</div><div class="v ${pays ? "neg" : "pos"}">${pays ? T("狙击划算", "sniping pays") : T("接着挖划算", "build on it")}</div></div>
      </div>${tex(`B_{\\text{fat}} = ${f} \\;${pays ? ">" : "\\le"}\\; \\bar B\\left(\\frac{2}{\\alpha}-1\\right) = ${b} \\times \\left(\\frac{2}{${a.toFixed(2)}} - 1\\right) = ${fmt(thr)}\\ \\text{BTC}`, true)}`;
    typeset($("#fs-out"));
    $("#fs-chart").innerHTML = lineChart({
      series: [{ f: (x) => b * (2 / x - 1), cls: 0, label: T("门槛：肥块至少要值多少", "Threshold: how fat the block must be") }],
      hlines: [{ y: f, label: T(`当前肥块 ${f} BTC`, `this fat block ${f} BTC`) }],
      markers: [{ x: a, label: `α = ${Math.round(a * 100)}%` }],
      xmin: 0.05, xmax: 0.5, ymin: 0, ymax: Math.max(f * 1.6, thr * 1.2, 5), H: 220,
      xfmt: (v) => `${Math.round(v * 100)}%`, yfmt: (v) => fmt(v),
      xlabel: T("狙击者算力份额 α（肥块在曲线上方 → 狙击划算）", "sniper's share α (fat block above the curve → sniping pays)"),
    });
  }
  run();
}
