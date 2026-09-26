// Inline demo · fifty-one-cost — what it takes to hold a share q of Bitcoin's hashrate.
// h_A = q/(1−q) · H_honest; machines, hardware bill, power draw, electricity and forgone honest revenue for a chosen
// duration, and the double-spend value needed to justify one attempt against z = 6 confirmations.
import { attackerSuccess } from "./_btc.js";
import { slider, tex, typeset, fmt } from "./_viz.js";

const MACHINE_TH = 318, MACHINE_EFF = 11; // an S23-class machine (facts.md)
const usd = (v) => "USD " + fmt(v);

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">💸 ${T("攻击成本计算器", "Attack cost calculator")} <small>${T("硬件和电价为假设值", "hardware and power prices are assumptions")}</small></div>
    <div class="demo-grid">
      <div class="demo-block">
        ${slider("ac-q", T("攻击者想占的算力份额 q", "Attacker's target share q"), 10, 70, 1, 51)}
        ${slider("ac-h", T("诚实算力（EH/s）", "Honest hashrate (EH/s)"), 300, 1600, 10, 900)}
        ${slider("ac-t", T("秘密挖矿时长（小时）", "Hours of secret mining"), 1, 72, 1, 6)}
      </div>
      <div class="demo-block">
        ${slider("ac-cap", T("硬件价格（美元/TH/s）", "Hardware (USD per TH/s)"), 5, 30, 1, 15)}
        ${slider("ac-c", T("电价（美元/度）", "Electricity (USD per kWh)"), 0.02, 0.15, 0.005, 0.05)}
        ${slider("ac-hp", T("算力价格（美元/PH/s/天）", "Hashprice (USD per PH/s per day)"), 10, 80, 1, 40)}
      </div>
    </div>
    <div id="ac-f"></div>
    <div class="stat-row" id="ac-stats"></div>
    <p class="demo-tip">${T("把 q 从 51% 降到 30%：需要的算力降到约 386 EH/s，但对 6 个确认的成功率也跌到约 13%，要让一次尝试划算，被双花的金额得高出好几倍。硬件账单才是真正的门槛：这些机器必须先造出来。", "Lower q from 51% to 30%: the hashrate needed drops to about 386 EH/s, but the success rate against 6 confirmations falls to about 13%, so the double-spend has to be several times larger to be worth one try. The hardware bill is the real barrier: those machines would have to be built first.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  ["#ac-q", "#ac-h", "#ac-t", "#ac-cap", "#ac-c", "#ac-hp"].forEach((s) => $(s).addEventListener("input", run));
  function run() {
    const q = +$("#ac-q").value / 100, H = +$("#ac-h").value, hrs = +$("#ac-t").value;
    const cap = +$("#ac-cap").value, c = +$("#ac-c").value, hp = +$("#ac-hp").value;
    $("#ac-q-v").textContent = `${Math.round(q * 100)}%`;
    $("#ac-h-v").textContent = `${H} EH/s`;
    $("#ac-t-v").textContent = `${hrs} ${T("小时", "h")}`;
    $("#ac-cap-v").textContent = `USD ${cap}`;
    $("#ac-c-v").textContent = `USD ${c.toFixed(3)}`;
    $("#ac-hp-v").textContent = `USD ${hp}`;
    const hA = (q / (1 - q)) * H;                 // EH/s
    const th = hA * 1e6;                          // TH/s
    const machines = th / MACHINE_TH, capex = th * cap;
    const GW = (th * MACHINE_EFF) / 1e9;
    const power = GW * 1e6 * hrs * c;            // kWh = GW·1e6·h
    const forgone = hA * 1000 * hp * (hrs / 24);  // PH/s × USD/PH/day × days
    const P6 = attackerSuccess(q, 6);
    const breakEven = (power + forgone) / P6;
    $("#ac-f").innerHTML = tex(`h_A = \\frac{q}{1-q} \\times H_{\\text{${T("诚实", "honest")}}} = \\frac{${q.toFixed(2)}}{${(1 - q).toFixed(2)}} \\times ${H}\\ \\text{EH/s} \\approx ${hA.toFixed(0)}\\ \\text{EH/s}`, true);
    typeset($("#ac-f"));
    $("#ac-stats").innerHTML = `
      <div class="stat"><div class="k">${T(`矿机数量（${MACHINE_TH} TH/s 级）`, `Machines (${MACHINE_TH} TH/s class)`)}</div><div class="v">${fmt(machines)}</div></div>
      <div class="stat"><div class="k">${T("硬件账单", "Hardware bill")}</div><div class="v neg">${usd(capex)}</div></div>
      <div class="stat"><div class="k">${T("功率", "Power draw")}</div><div class="v">${GW.toFixed(1)} GW</div></div>
      <div class="stat"><div class="k">${T(`${hrs} 小时电费 + 放弃的诚实收入`, `${hrs} h of power + forgone honest income`)}</div><div class="v">${usd(power + forgone)}</div><div class="s">${usd(power)} + ${usd(forgone)}</div></div>
      <div class="stat"><div class="k">${T("对 6 个确认的成功率", "Success vs 6 confirmations")}</div><div class="v acc">${P6 >= 1 ? "100%" : (P6 * 100).toFixed(P6 < 0.01 ? 3 : 1) + "%"}</div></div>
      <div class="stat"><div class="k">${T("一次尝试要划算，至少得双花", "Double-spend needed to break even on running costs")}</div><div class="v">${usd(breakEven)}</div><div class="s">${T("还没算硬件", "hardware not included")}</div></div>`;
  }
  run();
}
