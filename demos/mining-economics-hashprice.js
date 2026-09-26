// Inline demo · mining-economics-hashprice — move the four inputs of the hashprice formula.
// hashprice = (subsidy + fees) · 144 · P / H, shown in BTC per PH/s per day, sats per TH/s per day and USD per PH/s per day.
import { seg, onSeg, slider, tex, typeset, fmt } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">💵 ${T("算力价格公式实验台", "Hashprice formula bench")}</div>
    <div class="demo-block">
      <div class="demo-label">${T("补贴时代", "Subsidy era")}</div>
      ${seg("hp-sub", [["3.125", T("现在：3.125 BTC", "Now: 3.125 BTC")], ["1.5625", T("2028 年减半后：1.5625 BTC", "After the 2028 halving: 1.5625 BTC")]], "3.125")}
    </div>
    <div class="demo-grid-3">
      <div class="demo-block">${slider("hp-f", T("每块手续费（BTC）", "Fees per block (BTC)"), 0, 1, 0.002, 0.022)}</div>
      <div class="demo-block">${slider("hp-h", T("全网算力（EH/s）", "Network hashrate (EH/s)"), 300, 1800, 10, 900)}</div>
      <div class="demo-block">${slider("hp-p", T("币价（示意，美元）", "Price (illustrative, USD)"), 20000, 250000, 5000, 100000)}</div>
    </div>
    <div id="hp-out"></div>
    <div class="stat-row" id="hp-stats"></div>
    <p class="demo-tip">${T("注意哪些量在分子、哪些在分母：币价翻倍，算力价格翻倍；算力翻倍，它减半。把手续费拖到 0.3 BTC 左右，再切到“减半后”：只有手续费大涨，才能把减半砍掉的那一半补回来。", "Notice what sits on top and what sits below: double the price and hashprice doubles; double the hashrate and it halves. Drag fees to about 0.3 BTC, then switch to “after the halving”: only a big rise in fees could refill the half the halving removes.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let sub = 3.125;
  onSeg(root, "hp-sub", (v) => { sub = +v; run(); });
  ["#hp-f", "#hp-h", "#hp-p"].forEach((s) => $(s).addEventListener("input", run));
  function run() {
    const F = +$("#hp-f").value, H = +$("#hp-h").value, P = +$("#hp-p").value;
    $("#hp-f-v").textContent = `${F.toFixed(3)} BTC`;
    $("#hp-h-v").textContent = `${H} EH/s`;
    $("#hp-p-v").textContent = `USD ${P.toLocaleString("en-US")}`;
    const potBTC = (sub + F) * 144;
    const perPH = potBTC / (H * 1000); // BTC per PH/s per day
    const usdPH = perPH * P, satsTH = perPH * 1e8 / 1000;
    const feeShare = F / (sub + F);
    const num = (v) => v.toLocaleString("en-US").replace(/,/g, "{,}");
    $("#hp-out").innerHTML = tex(`\\text{hashprice} = \\frac{(${sub} + ${F.toFixed(3)}) \\times 144 \\times ${num(P)}}{${num(H * 1000)}\\ \\text{PH/s}} \\approx ${usdPH.toFixed(1)}\\ \\text{${T("美元 / PH/s / 天", "USD per PH/s per day")}}`, true);
    typeset($("#hp-out"));
    $("#hp-stats").innerHTML = `
      <div class="stat"><div class="k">${T("全网每天的奖池", "Daily pot, whole network")}</div><div class="v">${fmt(potBTC)} BTC</div></div>
      <div class="stat"><div class="k">${T("每 PH/s 每天", "Per PH/s per day")}</div><div class="v acc">${perPH.toFixed(6)} BTC</div></div>
      <div class="stat"><div class="k">${T("每 TH/s 每天", "Per TH/s per day")}</div><div class="v">${satsTH.toFixed(1)} ${T("聪", "sats")}</div></div>
      <div class="stat"><div class="k">${T("手续费占收入", "Fee share of revenue")}</div><div class="v">${(feeShare * 100).toFixed(1)}%</div></div>`;
  }
  run();
}
