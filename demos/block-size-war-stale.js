// Inline demo · block-size-war-stale — why slow block propagation favours big miners.
// Simplified model (an upper bound): a block is lost if anyone else finds a competing block during the
// propagation delay τ. A miner never races against itself, so a pool with share α only fears the other (1 − α):
//   P_stale(α) = 1 − e^{−(1−α)τ/600},   revenue per hash relative to a tiny miner = e^{ατ/600}.
import { lineChart, slider, tex, typeset } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">🏁 ${T("传播越慢，大矿池越占便宜", "Slow propagation favours big pools")} <small>${T("简化模型：碰上竞争区块就算输", "simplified: any competing block counts as a loss")}</small></div>
    <div class="demo-grid">
      <div class="demo-block">${slider("bss-tau", T("区块传播到大部分矿工所需时间 τ", "Time for a block to reach most miners, τ"), 0, 120, 1, 30)}</div>
      <div class="demo-block">${slider("bss-a", T("大矿池份额 α", "Big pool's share α"), 1, 45, 1, 30)}</div>
    </div>
    <div class="stat-row" id="bss-stats"></div>
    <div id="bss-tex"></div>
    <div id="bss-chart"></div>
    <p class="demo-tip">${T("把 τ 从 2 秒拉到 80 秒（大约是 2013 年时 1 MB 区块的传播时间），看两条曲线怎样分开：大矿池自己的区块不会和自己竞争，所以每单位算力赚得更多，小矿工被一点点挤出去。", "Drag τ from 2 s to 80 s (roughly how long a 1 MB block took to spread in 2013) and watch the curves separate: a big pool never races against itself, so it earns more per unit of hashrate and small miners are slowly squeezed out.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  ["#bss-tau", "#bss-a"].forEach((s) => $(s).addEventListener("input", run));

  function run() {
    const tau = +$("#bss-tau").value, a = +$("#bss-a").value / 100;
    $("#bss-tau-v").textContent = `${tau} s`;
    $("#bss-a-v").textContent = `${Math.round(a * 100)}%`;
    const pSmall = 1 - Math.exp(-tau / 600), pBig = 1 - Math.exp(-(1 - a) * tau / 600), edge = Math.exp((a * tau) / 600) - 1;
    $("#bss-stats").innerHTML = `
      <div class="stat"><div class="k">${T("小矿工孤块率", "Small miner's stale rate")}</div><div class="v neg">${(pSmall * 100).toFixed(2)}%</div></div>
      <div class="stat"><div class="k">${T("大矿池孤块率", "Big pool's stale rate")}</div><div class="v">${(pBig * 100).toFixed(2)}%</div></div>
      <div class="stat"><div class="k">${T("大矿池每单位算力多赚", "Big pool's extra revenue per hash")}</div><div class="v acc">+${(edge * 100).toFixed(2)}%</div><div class="s">${T("矿业利润率常常只有几个百分点", "mining margins are often only a few percent")}</div></div>`;
    $("#bss-tex").innerHTML = tex(`\\frac{1 - P_{\\text{stale}}(\\alpha)}{1 - P_{\\text{stale}}(0)} = e^{\\alpha\\tau/600} = e^{${a.toFixed(2)} \\times ${tau}/600} \\approx ${(1 + edge).toFixed(4)}`, true);
    typeset($("#bss-tex"));
    $("#bss-chart").innerHTML = lineChart({
      series: [
        { f: (t) => 100 * (1 - Math.exp(-t / 600)), cls: 2, label: T("小矿工（α ≈ 0）", "small miner (α ≈ 0)") },
        { f: (t) => 100 * (1 - Math.exp(-(1 - a) * t / 600)), cls: 0, label: T(`大矿池（α = ${Math.round(a * 100)}%）`, `big pool (α = ${Math.round(a * 100)}%)`) },
      ],
      xmin: 0, xmax: 120, ymin: 0, H: 210, markers: [{ x: tau, label: `τ = ${tau} s` }],
      xlabel: T("传播延迟 τ（秒）", "propagation delay τ (s)"), ylabel: T("孤块率（%）", "stale rate (%)"), yfmt: (v) => v.toFixed(0) + "%",
    });
  }
  run();
}
