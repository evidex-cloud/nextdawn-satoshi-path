// Inline demo · merkle-trees-proof — how big is an inclusion proof?
// Slide the number of transactions n (log scale). Proof = 32·⌈log₂ n⌉ bytes; handing over every txid = 32·n bytes.
import { lineChart, tex, typeset, fmt } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">📦 ${T("默克尔证明有多大？", "How big is a Merkle proof?")}</div>
    <div class="demo-block"><label class="demo-label" for="mp-e">${T("区块里的交易笔数 n", "Transactions in the block, n")}: <b id="mp-e-v"></b></label><input class="demo-slider" id="mp-e" type="range" min="0" max="7" step="0.01" value="3.484"></div>
    <div class="stat-row" id="mp-stats"></div>
    <div id="mp-f"></div>
    <div id="mp-chart"></div>
    <p class="demo-tip">${T("看什么：n 每乘以 10，证明只多 3 到 4 个哈希；而“交出全部 txid”那条线一路陡升。默认值 3,050 笔正是 2024 年减半区块 840,000 的交易数。", "What to notice: every time n grows tenfold, the proof gains only 3 or 4 hashes, while the “hand over every txid” line keeps climbing steeply. The default, 3,050 transactions, is the count of block 840,000, the 2024 halving block.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const proofB = (n) => 32 * Math.ceil(Math.log2(Math.max(1, n)));
  function run() {
    const e = +$("#mp-e").value, n = Math.max(1, Math.round(10 ** e));
    $("#mp-e-v").textContent = n.toLocaleString("en-US");
    const h = Math.ceil(Math.log2(n)), pb = proofB(n), all = 32 * n;
    $("#mp-stats").innerHTML = `
      <div class="stat"><div class="k">${T("兄弟哈希个数", "Sibling hashes")}</div><div class="v acc">${h}</div></div>
      <div class="stat"><div class="k">${T("证明大小", "Proof size")}</div><div class="v">${pb.toLocaleString("en-US")} B</div></div>
      <div class="stat"><div class="k">${T("交出全部 txid", "Every txid instead")}</div><div class="v">${fmt(all)} B</div></div>
      <div class="stat"><div class="k">${T("省下的倍数", "Times smaller")}</div><div class="v pos">${pb ? fmt(all / pb) + "×" : "—"}</div></div>`;
    $("#mp-f").innerHTML = `<div class="demo-out demo-out-sm">${tex(`32 \\times \\lceil \\log_2 ${n.toLocaleString("en-US").replace(/,/g, "{,}")} \\rceil = 32 \\times \\lceil ${Math.log2(n).toFixed(2)} \\rceil = ${pb}\\ \\text{bytes}`, true)}</div>`;
    typeset($("#mp-f"));
    $("#mp-chart").innerHTML = lineChart({
      series: [
        { f: (x) => proofB(10 ** x), cls: 0, label: T("默克尔证明 32⌈log₂ n⌉", "Merkle proof 32⌈log₂ n⌉") },
        { f: (x) => 32 * 10 ** x, cls: 1, label: T("全部 txid 32n", "All txids 32n"), dashed: true },
      ],
      xmin: 0, xmax: 7, logY: true, ymin: 10, H: 230, samples: 300,
      markers: [{ x: e, label: "n" }],
      xlabel: T("交易笔数 n（对数刻度）", "transactions n (log scale)"), xfmt: (x) => fmt(10 ** x), yfmt: (v) => fmt(v) + "B",
    });
  }
  $("#mp-e").addEventListener("input", run);
  run();
}
