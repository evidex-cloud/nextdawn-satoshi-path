// Main demo · mining-economics — a miner's daily P&L.
// Revenue = h · hashprice · (1 − pool fee), hashprice = (subsidy + fees) · 144 · P / H.
// Cost = h · ε · 24 h · c. Chart: USD per TH/s per day vs electricity price for four efficiency classes,
// with today's and post-halving revenue as horizontal lines (their crossings are the breakeven prices c*).
import { lineChart, seg, onSeg, slider, tex, typeset, fmt } from "./_viz.js";
import { subsidy } from "./_btc.js";

const MACHINES = {
  hydro: { th: 580, eff: 9.5, zh: "S23 Hydro · 580 TH/s · 9.5 J/TH", en: "S23 Hydro · 580 TH/s · 9.5 J/TH" },
  s23: { th: 318, eff: 11, zh: "S23 · 318 TH/s · 11 J/TH", en: "S23 · 318 TH/s · 11 J/TH" },
  xp: { th: 270, eff: 13.5, zh: "S21 XP · 270 TH/s · 13.5 J/TH", en: "S21 XP · 270 TH/s · 13.5 J/TH" },
  old: { th: 100, eff: 30, zh: "老款（示意）· 100 TH/s · 30 J/TH", en: "Older (illustrative) · 100 TH/s · 30 J/TH" },
};
const usd = (v, d = 2) => (v < 0 ? "−" : "") + "USD " + Math.abs(v).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">🧮 ${T("矿工损益表", "A miner's profit and loss")} <small>${T("币价、电价、机器价格均为示意，不构成投资建议", "price, power and hardware costs are illustrative — not investment advice")}</small></div>
    <div class="demo-block">
      <div class="demo-label">${T("机型（规格表数据）", "Machine (spec-sheet numbers)")}</div>
      ${seg("me-m", Object.entries(MACHINES).map(([k, m]) => [k, en ? m.en : m.zh]), "s23")}
    </div>
    <div class="demo-grid">
      <div class="demo-block">
        ${slider("me-n", T("台数", "Number of machines"), 1, 1000, 1, 300)}
        ${slider("me-c", T("电价（美元/度）", "Electricity (USD per kWh)"), 0.01, 0.20, 0.005, 0.05)}
        ${slider("me-p", T("比特币价格（示意，美元）", "Bitcoin price (illustrative, USD)"), 20000, 250000, 5000, 100000)}
      </div>
      <div class="demo-block">
        ${slider("me-h", T("全网算力（EH/s）", "Network hashrate (EH/s)"), 400, 1600, 10, 900)}
        ${slider("me-f", T("每块平均手续费（BTC）", "Average fees per block (BTC)"), 0, 0.5, 0.002, 0.022)}
        ${slider("me-pf", T("矿池费率", "Pool fee"), 0, 4, 0.5, 2)}
        ${slider("me-cap", T("机器价格（美元/TH/s，假设）", "Hardware cost (USD per TH/s, assumed)"), 5, 30, 1, 15)}
      </div>
    </div>
    <label class="demo-check"><input type="checkbox" id="me-halve"> ${T("快进到 2028 年减半之后（补贴 1.5625 BTC）", "Fast-forward past the 2028 halving (subsidy 1.5625 BTC)")}</label>
    <div class="stat-row" id="me-stats"></div>
    <div id="me-calc"></div>
    <div id="me-chart"></div>
    <p class="demo-tip">${T("默认是 Carol 的 300 台 S23。先把电价拖到 0.15 美元：毛利归零。再勾上“减半之后”：图里的收入线掉一半，老款 30 J/TH 那条成本线与它的交点（盈亏平衡电价）从约 0.056 退到 0.028 美元。最后把币价拖到 200,000，看看为什么牛市里连老机器都会重新开机。", "The default is Carol's 300 S23s. Drag electricity to USD 0.15: the margin is gone. Then tick “past the halving”: the revenue line drops by half, and the old 30 J/TH machine's breakeven (where its cost line crosses revenue) slides from about USD 0.056 to 0.028. Finally drag the price to 200,000 to see why even old machines switch back on in a bull market.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let mk = "s23";
  onSeg(root, "me-m", (v) => { mk = v; run(); });
  ["#me-n", "#me-c", "#me-p", "#me-h", "#me-f", "#me-pf", "#me-cap", "#me-halve"].forEach((s) => $(s).addEventListener("input", run));
  $("#me-halve").addEventListener("change", run);

  function run() {
    const m = MACHINES[mk], n = +$("#me-n").value, c = +$("#me-c").value, P = +$("#me-p").value;
    const H = +$("#me-h").value * 1e6, F = +$("#me-f").value, pf = +$("#me-pf").value / 100, cap = +$("#me-cap").value;
    const halved = $("#me-halve").checked;
    const sub = subsidy(halved ? 1050000 : 968645) / 1e8;
    $("#me-n-v").textContent = n;
    $("#me-c-v").textContent = usd(c, 3);
    $("#me-p-v").textContent = usd(P, 0);
    $("#me-h-v").textContent = `${$("#me-h").value} EH/s`;
    $("#me-f-v").textContent = `${F.toFixed(3)} BTC`;
    $("#me-pf-v").textContent = `${(+$("#me-pf").value).toFixed(1)}%`;
    $("#me-cap-v").textContent = usd(cap, 0);
    // hashprice per TH/s per day
    const hpBTC = ((sub + F) * 144) / H, hpUSD = hpBTC * P;
    const hpNet = hpUSD * (1 - pf);
    const th = m.th * n;
    const rev = th * hpNet;
    const kWhDay = (th * m.eff * 24) / 1000;
    const power = kWhDay * c, margin = rev - power;
    const cStar = hpNet / ((24 * m.eff) / 1000);
    const costPerBTC = (((m.eff * 24) / 1000) * c) / (hpBTC * (1 - pf));
    const capex = th * cap, payback = margin > 0 ? capex / margin : Infinity;
    $("#me-stats").innerHTML = `
      <div class="stat"><div class="k">${T("每天收入（扣矿池费）", "Revenue per day (after pool fee)")}</div><div class="v">${usd(rev)}</div><div class="s">${fmt(th * hpBTC * (1 - pf) * 1e8)} ${T("聪", "sats")}</div></div>
      <div class="stat"><div class="k">${T("每天电费", "Electricity per day")}</div><div class="v">${usd(power)}</div><div class="s">${fmt(kWhDay)} kWh · ${fmt((th * m.eff) / 1000)} kW</div></div>
      <div class="stat"><div class="k">${T("每天毛利", "Gross margin per day")}</div><div class="v ${margin >= 0 ? "pos" : "neg"}">${usd(margin)}</div><div class="s">${T("未计散热、场地、维修", "before cooling, rent, repairs")}</div></div>
      <div class="stat"><div class="k">${T("盈亏平衡电价 c*", "Breakeven power price c*")}</div><div class="v acc">${usd(cStar, 3)}</div><div class="s">${T("每度", "per kWh")}</div></div>
      <div class="stat"><div class="k">${T("挖 1 BTC 的电费", "Electricity per BTC mined")}</div><div class="v">${usd(costPerBTC, 0)}</div><div class="s">${costPerBTC < P ? T("低于币价", "below the price") : T("高于币价：亏", "above the price: losing")}</div></div>
      <div class="stat"><div class="k">${T("回本时间（算力价格不变时）", "Payback (if hashprice stayed flat)")}</div><div class="v">${isFinite(payback) ? `${fmt(payback)} ${T("天", "days")}` : T("回不了本", "never")}</div><div class="s">${T("机器投入", "hardware")} ${usd(capex, 0)}</div></div>`;
    $("#me-calc").innerHTML = tex(`\\text{hashprice} = \\frac{(${sub} + ${F.toFixed(3)}) \\times 144 \\times ${P.toLocaleString("en-US").replace(/,/g, "{,}")}}{${(H / 1e6).toLocaleString("en-US").replace(/,/g, "{,}")} \\times 10^{6}\\ \\text{TH/s}} \\approx ${hpUSD.toFixed(4)}\\ \\text{${T("美元 / TH/s / 天", "USD/TH/day")}}, \\quad c^* = \\frac{${hpNet.toFixed(4)}}{24 \\times ${m.eff}/1000} \\approx ${cStar.toFixed(3)}`, true);
    typeset($("#me-calc"));
    // chart: per TH/s per day, USD
    const subOther = subsidy(halved ? 968645 : 1050000) / 1e8;
    const hpOther = (((subOther + F) * 144) / H) * P * (1 - pf);
    const series = [
      { f: () => hpNet, cls: 2, label: halved ? T("收入：减半后", "revenue: after halving") : T("收入：今天", "revenue: today") },
      { f: () => hpOther, cls: 2, dashed: true, label: halved ? T("收入：减半前（对照）", "revenue: before halving (compare)") : T("收入：减半后（对照）", "revenue: after halving (compare)") },
      ...Object.entries(MACHINES).map(([k, mm], i) => ({ f: (x) => (x * mm.eff * 24) / 1000, cls: k === mk ? 0 : [1, 3, 4, 5][i], dashed: k !== mk, label: `${T("电费", "power")} ${mm.eff} J/TH` })),
    ];
    $("#me-chart").innerHTML = lineChart({
      series, xmin: 0, xmax: 0.2, ymin: 0, ymax: Math.max(0.08, hpNet * 1.4, hpOther * 1.2), H: 260,
      markers: [{ x: c, label: T("你的电价", "your power price") }],
      xlabel: T("电价（美元/度）", "electricity price (USD per kWh)"), ylabel: T("美元 / TH/s / 天", "USD per TH/s per day"),
      xfmt: (v) => v.toFixed(2), yfmt: (v) => v.toFixed(3),
    });
  }
  run();
}
