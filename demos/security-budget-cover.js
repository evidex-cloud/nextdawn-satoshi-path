// Inline demo · security-budget-cover — how big must fees get to fill the subsidy's gap?
// Target: keep miner revenue per block worth what it is today (3.147 BTC at today's price), given the subsidy of a
// chosen era and a price multiple m. Needed fees F = max(0, 3.147/m − subsidy). Average rate = F·1e8 / 1,000,000 vB.
import { subsidy } from "./_btc.js";
import { seg, onSeg, slider, tex, typeset, fmt } from "./_viz.js";
import { PAYMENT, PRICE_USD } from "./_cast.js";

const R_TODAY = 3.147;
const ERAS = [[840000, "2024"], [1050000, "2028"], [1260000, "2032"], [1470000, "2036"], [1680000, "2040"]];

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">⛽ ${T("手续费要补多少？", "How much must fees cover?")} <small>${T("目标：每块收入保持今天的美元价值", "goal: keep each block worth what it is today in dollars")}</small></div>
    <div class="demo-block">
      <div class="demo-label">${T("减半周期（补贴）", "Halving era (subsidy)")}</div>
      ${seg("cv-era", ERAS.map(([h, y]) => [String(h), `${y} · ${subsidy(h) / 1e8}`]), "1050000")}
    </div>
    <div class="demo-block">${slider("cv-m", T("届时币价是今天的几倍（假设）", "Price multiple versus today (assumption)"), 0.5, 16, 0.25, 1)}</div>
    <div class="bar2"><span class="lab">${T("补贴", "Subsidy")}</span><span class="track"><span class="fill" id="cv-b1" style="background:var(--orange)"></span></span><span class="val" id="cv-v1"></span></div>
    <div class="bar2"><span class="lab">${T("所需手续费", "Fees needed")}</span><span class="track"><span class="fill" id="cv-b2" style="background:var(--green)"></span></span><span class="val" id="cv-v2"></span></div>
    <div id="cv-out"></div>
    <p class="demo-tip">${T("选 2028、倍数 1：手续费要从今天约 2.2 sat/vB 涨到约 159 sat/vB。把倍数拉到 2：币价翻倍正好抵消这次减半，手续费几乎不用涨。再选 2040，看看需要币价涨多少倍才能不靠手续费。", "Pick 2028 at multiple 1: fees must climb from about 2.2 sat/vB today to about 159 sat/vB. Drag the multiple to 2: a doubled price exactly offsets that halving and fees barely need to rise. Then pick 2040 and see how large a price multiple would be needed to do without fees.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let era = 1050000;
  onSeg(root, "cv-era", (v) => { era = +v; run(); });
  $("#cv-m").addEventListener("input", run);

  function run() {
    const m = +$("#cv-m").value;
    $("#cv-m-v").textContent = `×${m}`;
    const sub = subsidy(era) / 1e8, target = R_TODAY / m, F = Math.max(0, target - sub);
    const rate = (F * 1e8) / 1e6, alice = Math.round(rate * PAYMENT.vsize), usd = (alice / 1e8) * PRICE_USD * m;
    const tot = Math.max(target, sub);
    $("#cv-b1").style.width = `${(100 * Math.min(sub, tot)) / tot}%`;
    $("#cv-b2").style.width = `${(100 * F) / tot}%`;
    $("#cv-v1").textContent = `${sub} BTC`;
    $("#cv-v2").textContent = `${fmt(F)} BTC`;
    const breakEven = R_TODAY / sub;
    $("#cv-out").innerHTML = `<div class="stat-row">
        <div class="stat"><div class="k">${T("每块需要的收入", "Revenue needed per block")}</div><div class="v">${fmt(target)} BTC</div><div class="s">3.147 / ${m}</div></div>
        <div class="stat"><div class="k">${T("平均费率", "Average fee rate")}</div><div class="v acc">${fmt(rate)} sat/vB</div><div class="s">${T("今天约 2.2", "today ≈ 2.2")}</div></div>
        <div class="stat"><div class="k">${T("Alice 的 209 vB 交易", "Alice's 209 vB tx")}</div><div class="v">${alice.toLocaleString("en-US")} ${T("聪", "sat")}</div><div class="s">≈ ${en ? "USD " : ""}${fmt(usd)}${en ? "" : " 美元"} ${T("（示意价 × 倍数）", "(illustrative price × multiple)")}</div></div>
        <div class="stat"><div class="k">${T("不靠手续费所需的币价倍数", "Price multiple to need no fees")}</div><div class="v">×${fmt(breakEven)}</div></div>
      </div>${tex(`\\bar r = \\frac{\\max(0,\\ ${fmt(target)} - ${sub}) \\times 10^8\\ \\text{sat}}{1{,}000{,}000\\ \\text{vB}} \\approx ${fmt(rate)}\\ \\text{sat/vB}`, true)}`;
    typeset($("#cv-out"));
  }
  run();
}
