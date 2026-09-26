// Inline demo · segwit-weight — weight = 3 × base + total, and what the 4,000,000 WU limit means in bytes.
// If a share w of a transaction's bytes is witness, its weight is (4 − 3w) × total bytes, so a full block holds
// 4 MB / (4 − 3w) of raw data. Alice's real transaction (154 base, 371 total bytes) is the anchor.
import { lineChart, slider, seg, onSeg, tex, typeset } from "./_viz.js";
import { ALICE_TX, PAYMENT } from "./_cast.js";
import { VSIZE } from "./_btc.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const wAlice = (ALICE_TX.total - ALICE_TX.base) / ALICE_TX.total;
  const legacyV = VSIZE.overhead.P2PKH + 2 * VSIZE.input.P2PKH + 2 * VSIZE.output.P2PKH; // the same payment built with 1… addresses
  root.innerHTML = `<div class="demo">
    <div class="demo-head">⚖️ ${T("重量单位：见证字节打一折", "Weight units: witness bytes at a discount")}</div>
    <div class="demo-block">
      <div class="demo-label">${T("同一笔付款（2 进 2 出）", "The same payment (2 inputs, 2 outputs)")}</div>
      ${seg("sww-kind", [["sw", T("Alice 的真实 SegWit 交易", "Alice's real SegWit tx")], ["legacy", T("假如用传统 1… 地址", "if built with legacy 1… addresses")]], "sw")}
    </div>
    <div id="sww-tx"></div>
    <div class="demo-block">${slider("sww-w", T("一个区块里见证数据所占的比例 w", "Share of witness bytes in a block, w"), 0, 95, 1, Math.round(wAlice * 100))}</div>
    <div id="sww-cap"></div>
    <div id="sww-chart"></div>
    <p class="demo-tip">${T("拖动 w：w = 0 时一个区块最多 1 MB，和 SegWit 之前一样；w 越大，同样 400 万重量单位装下的原始字节越多，理论极限接近 4 MB。Alice 的交易 w ≈ 58%，这样的交易填满一个区块约 1.8 MB。", "Drag w: at w = 0 a block holds at most 1 MB, exactly as before SegWit; the larger w, the more raw bytes fit in the same 4 million weight units, up to a theoretical ~4 MB. Alice's transaction has w ≈ 58%; a block full of such transactions is about 1.8 MB.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let kind = "sw";
  onSeg(root, "sww-kind", (v) => { kind = v; tx(); });
  $("#sww-w").addEventListener("input", cap);

  function tx() {
    const base = kind === "sw" ? ALICE_TX.base : legacyV, total = kind === "sw" ? ALICE_TX.total : legacyV;
    const weight = 3 * base + total, vsize = Math.ceil(weight / 4), fee = vsize * PAYMENT.feerate;
    $("#sww-tx").innerHTML = tex(`\\text{weight} = 3 \\times ${base} + ${total} = ${weight}\\ \\text{WU} \\;\\Rightarrow\\; \\text{vsize} = \\lceil ${weight}/4 \\rceil = ${vsize}\\ \\text{vB} \\;\\Rightarrow\\; ${PAYMENT.feerate} \\times ${vsize} = ${fee.toLocaleString("en-US")}\\ \\text{sat}`, true) +
      `<div class="demo-meta">${kind === "sw"
        ? T(`真实字节：${ALICE_TX.base} 字节基础数据 + ${ALICE_TX.total - ALICE_TX.base} 字节见证（两个签名和两个公钥）。`, `Real bytes: ${ALICE_TX.base} base bytes + ${ALICE_TX.total - ALICE_TX.base} witness bytes (two signatures and two public keys).`)
        : T(`估算：签名和公钥都留在 scriptSig 里，全部按基础字节计，约 ${legacyV} 字节。同样 5 聪/vB，要多付 ${((legacyV - ALICE_TX.vsize) * PAYMENT.feerate).toLocaleString("en-US")} 聪。`, `Estimate: signatures and keys stay in the scriptSig and all count as base bytes, about ${legacyV} bytes. At the same 5 sat/vB that costs ${((legacyV - ALICE_TX.vsize) * PAYMENT.feerate).toLocaleString("en-US")} sats more.`)}</div>`;
    typeset($("#sww-tx"));
  }
  function cap() {
    const w = +$("#sww-w").value / 100;
    $("#sww-w-v").textContent = `${Math.round(w * 100)}%`;
    const mb = 4 / (4 - 3 * w);
    $("#sww-cap").innerHTML = tex(`\\text{${en ? "max block bytes" : "区块最大字节数"}} = \\frac{4{,}000{,}000\\ \\text{WU}}{4 - 3w} = \\frac{4\\ \\text{MB}}{4 - 3 \\times ${w.toFixed(2)}} \\approx ${mb.toFixed(2)}\\ \\text{MB}`, true);
    typeset($("#sww-cap"));
    $("#sww-chart").innerHTML = lineChart({
      series: [{ f: (x) => 4 / (4 - 3 * x / 100), cls: 0, label: T("区块能装下的原始字节（MB）", "raw bytes a block can hold (MB)") }],
      xmin: 0, xmax: 95, ymin: 0, ymax: 4, H: 200,
      markers: [{ x: w * 100, label: `${mb.toFixed(2)} MB` }, { x: wAlice * 100, label: "Alice" }],
      xlabel: T("见证比例 w（%）", "witness share w (%)"), xfmt: (v) => v + "%",
    });
  }
  tx(); cap();
}
