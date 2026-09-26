// Inline demo · mining-economics-energy — power = hashrate × fleet efficiency.
// Shows GW, TWh per year, energy per block, and the scale against world electricity (order of 30,000 TWh/yr).
import { slider, tex, typeset, fmt } from "./_viz.js";

const WORLD_TWH = 30000; // order of magnitude of world electricity use per year

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">⚡ ${T("全网耗电估算器", "Network power estimator")} <small>${T("功率 = 算力 × 机群平均能效", "power = hashrate × fleet-average efficiency")}</small></div>
    <div class="demo-grid">
      <div class="demo-block">${slider("en-h", T("全网算力（EH/s）", "Network hashrate (EH/s)"), 300, 1800, 10, 900)}</div>
      <div class="demo-block">${slider("en-e", T("机群平均能效（J/TH）", "Fleet-average efficiency (J/TH)"), 9.5, 40, 0.5, 20)}</div>
    </div>
    <div id="en-out"></div>
    <div class="stat-row" id="en-stats"></div>
    <p class="demo-tip">${T("把能效拖到 9.5（假设全换成最新水冷机）得到的是下限；真实机群更老，所以真实值在它之上。再把算力拖高：能耗和算力同比例增长，而算力又跟着矿工收入走。", "Drag efficiency down to 9.5 (as if every machine were the newest water-cooled model): that is a floor, because the real fleet is older. Then raise the hashrate: power grows in proportion, and hashrate itself follows miner revenue.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  ["#en-h", "#en-e"].forEach((s) => $(s).addEventListener("input", run));
  function run() {
    const H = +$("#en-h").value, e = +$("#en-e").value;
    $("#en-h-v").textContent = `${H} EH/s`;
    $("#en-e-v").textContent = `${e} J/TH`;
    const watts = H * 1e6 * e; // TH/s × W per TH/s
    const GW = watts / 1e9, TWh = GW * 8.76, GWhBlock = (watts * 600) / 3.6e12;
    $("#en-out").innerHTML = tex(`${H} \\times 10^{6}\\ \\text{TH/s} \\times ${e}\\ \\text{W per TH/s} \\approx ${GW.toFixed(1)}\\ \\text{GW} \\;\\Rightarrow\\; ${GW.toFixed(1)} \\times 8{,}760\\ \\text{h} \\approx ${fmt(TWh)}\\ \\text{TWh/yr}`, true);
    typeset($("#en-out"));
    $("#en-stats").innerHTML = `
      <div class="stat"><div class="k">${T("持续功率", "Continuous power")}</div><div class="v acc">${GW.toFixed(1)} GW</div></div>
      <div class="stat"><div class="k">${T("一年用电", "Energy per year")}</div><div class="v">${fmt(TWh)} TWh</div></div>
      <div class="stat"><div class="k">${T("每个区块", "Per block (600 s)")}</div><div class="v">${GWhBlock.toFixed(2)} GWh</div></div>
      <div class="stat"><div class="k">${T("约占全球用电", "Share of world electricity")}</div><div class="v">${((TWh / WORLD_TWH) * 100).toFixed(2)}%</div><div class="s">${T("按全球约 30,000 TWh/年的量级", "vs an order-of-magnitude 30,000 TWh/yr")}</div></div>`;
  }
  run();
}
