// Inline demo · send-receive-fee — fee = rate × vsize, with vsize estimated from input/output counts and script type
// (per-input / per-output vbyte rules of thumb from _btc.js VSIZE). The amount slider deliberately changes nothing.
import { VSIZE } from "./_btc.js";
import { slider, seg, onSeg, tex, typeset } from "./_viz.js";
import { PRICE_USD } from "./_cast.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">🧮 ${T("手续费 = 费率 × 体积", "Fee = rate × size")}</div>
    <div class="demo-block"><div class="demo-label">${T("地址类型", "Address type")}</div>${seg("sf-t", [["P2WPKH", "P2WPKH (bc1q)"], ["P2TR", "P2TR (bc1p)"], ["P2PKH", T("P2PKH（老式 1…）", "P2PKH (legacy 1…)")]], "P2WPKH")}</div>
    <div class="demo-grid">
      <div class="demo-block">${slider("sf-in", T("输入个数（花掉几枚币）", "Inputs (coins spent)"), 1, 10, 1, 2)}</div>
      <div class="demo-block">${slider("sf-out", T("输出个数（含找零）", "Outputs (incl. change)"), 1, 5, 1, 2)}</div>
      <div class="demo-block">${slider("sf-r", T("费率（聪/vB）", "Fee rate (sat/vB)"), 1, 100, 1, 5)}</div>
      <div class="demo-block">${slider("sf-a", T("付款金额（聪）", "Amount paid (sats)"), 10000, 10000000, 10000, 100000)}</div>
    </div>
    <div id="sf-out-box"></div>
    <p class="demo-tip">${T("默认设置就是 Alice 的交易：2 个输入、2 个输出、5 聪/vB，手续费 1,045 聪。拖动“付款金额”，手续费纹丝不动；把输入从 2 加到 10，手续费翻了几倍。再切到老式 P2PKH，看同样的交易贵了多少。", "The defaults are Alice's transaction: 2 inputs, 2 outputs, 5 sat/vB, fee 1,045 sats. Drag “Amount paid” and the fee doesn't budge; raise inputs from 2 to 10 and it multiplies. Switch to legacy P2PKH to see how much more the same transaction costs.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let type = "P2WPKH";
  function run() {
    const ins = +$("#sf-in").value, outs = +$("#sf-out").value, r = +$("#sf-r").value, amt = +$("#sf-a").value;
    $("#sf-in-v").textContent = ins; $("#sf-out-v").textContent = outs; $("#sf-r-v").textContent = r;
    $("#sf-a-v").textContent = amt.toLocaleString("en-US");
    const oh = VSIZE.overhead[type], vi = VSIZE.input[type], vo = VSIZE.output[type];
    const raw = oh + ins * vi + outs * vo, v = Math.ceil(raw), fee = r * v;
    const n = (x) => String(x).replace(/\B(?=(\d{3})+(?!\d))/g, "{,}");
    $("#sf-out-box").innerHTML =
      tex(`v \\approx ${oh} + ${ins} \\times ${vi} + ${outs} \\times ${vo} = ${raw} \\Rightarrow ${v}\\ \\text{vB}`, true) +
      tex(`\\text{fee} = r \\times v = ${r} \\times ${v} = ${n(fee)}\\ \\text{${T("聪", "sats")}}`, true) +
      `<div class="stat-row">
        <div class="stat"><div class="k">${T("手续费", "Fee")}</div><div class="v acc">${fee.toLocaleString("en-US")} ${T("聪", "sats")}</div><div class="s">≈ ${en ? "USD " : ""}${(Math.round(fee * PRICE_USD / 1e6) / 100).toFixed(2)}${en ? "" : " 美元"} ${T("（示意价格）", "(illustrative)")}</div></div>
        <div class="stat"><div class="k">${T("占付款金额", "Share of the amount")}</div><div class="v">${(100 * fee / amt).toFixed(fee / amt < 0.001 ? 3 : 2)}%</div><div class="s">${T("金额变，手续费不变", "the amount changes, the fee doesn't")}</div></div>
        <div class="stat"><div class="k">${T("每多一个输入", "Each extra input")}</div><div class="v">+${Math.round(vi * r).toLocaleString("en-US")}</div><div class="s">${T("聪", "sats")}</div></div>
      </div>`;
    typeset($("#sf-out-box"));
  }
  root.querySelectorAll("input").forEach((el) => el.addEventListener("input", run));
  onSeg(root, "sf-t", (v) => { type = v; run(); });
  run();
}
