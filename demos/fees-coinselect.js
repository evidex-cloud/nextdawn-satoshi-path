// Inline demo · fees-coinselect — coin selection strategies scored with the waste metric.
// A hypothetical fuller version of Alice's wallet (the two real coins plus four more). All inputs and outputs are P2WPKH:
// input 68 vB, output 31 vB, overhead 10.5 vB. For every candidate input set we compute fee, change and
//   waste = Σ (r − r_LT)·68  +  (change ? r·31 + r_LT·68 : excess)
// then compare Largest-first, Smallest-first, Single Random Draw, Branch-and-Bound (changeless) and the overall minimum.
import { rng } from "./_btc.js";
import { tex, typeset } from "./_viz.js";

const COINS = [80000, 45000, 30000, 12000, 6500, 2100];
const VIN = 68, VOUT = 31, OVH = 10.5, DUST = 294;

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">🪙 ${T("选币：用“浪费值”给方案打分", "Coin selection, scored by “waste”")} <small>${T("假设 Alice 的钱包里还有 4 枚币", "suppose Alice's wallet held four more coins")}</small></div>
    <div class="demo-grid-3">
      <div class="demo-block"><label class="demo-label" for="cs-amt">${T("付款金额", "Payment")}: <b id="cs-amt-v"></b></label><input class="demo-slider" id="cs-amt" type="range" min="5000" max="170000" step="500" value="100000"></div>
      <div class="demo-block"><label class="demo-label" for="cs-r">${T("当前费率 r", "Fee rate now, r")}: <b id="cs-r-v"></b></label><input class="demo-slider" id="cs-r" type="range" min="1" max="60" step="1" value="5"></div>
      <div class="demo-block"><label class="demo-label" for="cs-lt">${T("长期费率 r_LT", "Long-term rate r_LT")}: <b id="cs-lt-v"></b></label><input class="demo-slider" id="cs-lt" type="range" min="1" max="30" step="1" value="10"></div>
    </div>
    <div class="coins" id="cs-coins"></div>
    <div style="overflow-x:auto"><table class="sc" id="cs-tab" style="font-size:13px"></table></div>
    <div class="demo-btns"><button class="demo-btn" id="cs-srd">🎲 ${T("重抽随机选币", "Re-roll the random draw")}</button></div>
    <div id="cs-f"></div>
    <p class="demo-tip">${T("把当前费率拖到 1、再拖到 40，看“浪费值”最低的方案怎么换：费率低时多花几枚小币反而划算（顺便合并），费率高时越少输入越好。付款金额调到 125,000 附近，Branch-and-Bound 会找到“不找零”的精确组合。", "Drag the fee rate to 1 and then to 40 and watch the lowest-waste plan change: when fees are low, spending extra small coins pays off (a free consolidation); when fees are high, fewer inputs win. Set the payment near 125,000 and Branch-and-Bound finds an exact, changeless combination.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let seed = 1;
  const fmtN = (n) => Number(n).toLocaleString("en-US");

  function evalSet(idx, amt, r, lt) {
    const n = idx.length, V = idx.reduce((a, i) => a + COINS[i], 0);
    const feeC = Math.ceil(r * Math.ceil(OVH + n * VIN + 2 * VOUT)), feeN = Math.ceil(r * Math.ceil(OVH + n * VIN + VOUT));
    const inWaste = n * (r - lt) * VIN;
    if (V - amt - feeC >= DUST) { const change = V - amt - feeC; return { idx, n, V, fee: feeC, change, excess: 0, waste: inWaste + r * VOUT + lt * VIN }; }
    if (V - amt - feeN >= 0) { const excess = V - amt - feeN; return { idx, n, V, fee: feeN + excess, change: 0, excess, waste: inWaste + excess }; }
    return null;
  }
  function greedy(order, amt, r, lt) {
    const pick = [];
    for (const i of order) { pick.push(i); const e = evalSet(pick.slice(), amt, r, lt); if (e) return e; }
    return null;
  }
  function all(amt, r, lt) {
    const out = [];
    for (let m = 1; m < 1 << COINS.length; m++) { const idx = COINS.map((_, i) => i).filter((i) => (m >> i) & 1); const e = evalSet(idx, amt, r, lt); if (e) out.push(e); }
    return out;
  }
  function render() {
    const amt = +$("#cs-amt").value, r = +$("#cs-r").value, lt = +$("#cs-lt").value;
    $("#cs-amt-v").textContent = fmtN(amt) + T(" 聪", " sat");
    $("#cs-r-v").textContent = r + " sat/vB";
    $("#cs-lt-v").textContent = lt + " sat/vB";
    const byVal = COINS.map((_, i) => i);
    const R = rng(seed), shuffled = byVal.slice().sort(() => R() - 0.5);
    const cands = all(amt, r, lt);
    // Branch-and-Bound looks only for changeless sets whose excess stays below the cost of making change
    const costOfChange = r * VOUT + lt * VIN;
    const bnb = cands.filter((c) => !c.change && c.excess <= costOfChange).sort((a, b) => a.waste - b.waste)[0] || null;
    const best = cands.slice().sort((a, b) => a.waste - b.waste)[0] || null;
    const rows = [
      [T("最大优先", "Largest first"), greedy(byVal.slice().sort((a, b) => COINS[b] - COINS[a]), amt, r, lt)],
      [T("最小优先", "Smallest first"), greedy(byVal.slice().sort((a, b) => COINS[a] - COINS[b]), amt, r, lt)],
      [T("单次随机抽取（SRD）", "Single Random Draw"), greedy(shuffled, amt, r, lt)],
      ["Branch-and-Bound", bnb],
      [T("穷举：浪费值最低", "Exhaustive: lowest waste"), best],
    ];
    const minW = Math.min(...rows.filter(([, e]) => e).map(([, e]) => e.waste));
    $("#cs-tab").innerHTML = `<thead><tr><th style="text-align:left">${T("策略", "Strategy")}</th><th>${T("用哪些币", "Coins used")}</th><th>${T("手续费", "Fee")}</th><th>${T("找零", "Change")}</th><th>${T("浪费值", "Waste")}</th></tr></thead><tbody>` +
      rows.map(([name, e]) => e
        ? `<tr${e.waste === minW ? ' style="background:var(--green-soft)"' : ""}><td style="text-align:left">${name}</td><td>${e.idx.map((i) => fmtN(COINS[i] / 1000) + "k").join(" + ")}</td><td>${fmtN(e.fee)}</td><td>${e.change ? fmtN(e.change) : T("无", "none")}</td><td><b>${fmtN(Math.round(e.waste))}</b></td></tr>`
        : `<tr><td style="text-align:left">${name}</td><td colspan="4" style="color:var(--muted)">${cands.length ? T("没找到（不找零的精确组合不存在）", "none found (no exact changeless set)") : T("余额不够", "not enough funds")}</td></tr>`).join("") + "</tbody>";
    const show = best || null;
    $("#cs-coins").innerHTML = COINS.map((c, i) => `<span class="coin${show && show.idx.includes(i) ? " sel" : ""}" style="cursor:default">${fmtN(c)}${i < 2 ? " ★" : ""}</span>`).join("") + `<span class="demo-meta">★ ${T("= Alice 的两枚真币；高亮 = 浪费值最低的方案", "= Alice's two real coins; highlighted = lowest-waste plan")}</span>`;
    $("#cs-f").innerHTML = show ? tex(`\\text{waste} = \\underbrace{${show.n} \\times (${r} - ${lt}) \\times 68}_{${en ? "\\text{inputs: now vs later}" :"\\text{输入：现在花 vs 以后花}"}} + \\underbrace{${show.change ? `${r} \\times 31 + ${lt} \\times 68` : fmtN(show.excess).replace(/,/g, "{,}")}}_{${show.change ? (en ? "\\text{cost of change}" : "\\text{找零的成本}") : (en ? "\\text{excess to miner}" : "\\text{多给矿工的}")}} = ${fmtN(Math.round(show.waste)).replace(/,/g, "{,}")}`, true) : "";
    typeset($("#cs-f"));
  }
  ["#cs-amt", "#cs-r", "#cs-lt"].forEach((s) => $(s).addEventListener("input", render));
  $("#cs-srd").addEventListener("click", () => { seed++; render(); });
  render();
}
