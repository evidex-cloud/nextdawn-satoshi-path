// Inline demo · tx-journey-wait — how long until 1 (or z) confirmations?
// Blocks arrive as a Poisson process with a 10-minute mean: P(no block in t) = e^{-t/10};
// P(at least z blocks in t) = 1 − Σ_{k<z} λ^k e^{−λ}/k!, λ = t/10. Assumes the transaction is in the very next block.
import { poissonPmf } from "./_btc.js";
import { lineChart, slider, tex, typeset } from "./_viz.js";

const atLeast = (z, t) => { const lam = t / 10; let c = 0; for (let k = 0; k < z; k++) c += poissonPmf(k, lam); return Math.max(0, 1 - c); };

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">⏱️ ${T("等几分钟，能拿到几个确认？", "How many confirmations after t minutes?")} <small>${T("假设交易进入下一个区块", "assuming the transaction makes the next block")}</small></div>
    <div class="demo-grid">
      <div class="demo-block">${slider("tw-t", T("已经等了 t 分钟", "Minutes waited, t"), 1, 150, 1, 30)}</div>
      <div class="demo-block">${slider("tw-z", T("想要的确认数 z", "Confirmations wanted, z"), 1, 6, 1, 1)}</div>
    </div>
    <div class="kv" id="tw-kv"></div>
    <div id="tw-chart"></div>
    <p class="demo-tip">${T("把 z 设为 1、t 拉到 30：大约每 20 次付款里就有 1 次，等了半小时还没有第一个确认——这完全正常。再把 z 设为 6、t 设为 60：“一小时六个确认”只有约 55% 的把握。", "Set z = 1 and t = 30: about 1 payment in 20 still has no confirmation after half an hour — perfectly normal. Then set z = 6 and t = 60: “six confirmations in an hour” happens only about 55% of the time.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  function run() {
    const t = +$("#tw-t").value, z = +$("#tw-z").value;
    $("#tw-t-v").textContent = t + T(" 分钟", " min"); $("#tw-z-v").textContent = z;
    const p0 = Math.exp(-t / 10), pz = atLeast(z, t);
    $("#tw-kv").innerHTML = `
      <span class="k">${T("一个块都还没来", "Still no block at all")}</span><span class="v">${tex(`e^{-${t}/10} = ${(p0 * 100).toPrecision(3)}\\%`)}</span>
      <span class="k">${T(`已有至少 ${z} 个确认`, `At least ${z} confirmation(s)`)}</span><span class="v hl">${tex(`1 - \\sum_{k=0}^{${z - 1}} \\frac{\\lambda^k e^{-\\lambda}}{k!} = ${(pz * 100).toPrecision(3)}\\%,\\ \\lambda = ${(t / 10).toFixed(1)}`)}</span>
      <span class="k">${T(`${z} 个确认的平均等待`, `Average wait for ${z}`)}</span><span class="v">${z * 10} ${T("分钟", "min")}</span>`;
    $("#tw-chart").innerHTML = lineChart({
      series: [
        { f: (x) => atLeast(1, x), cls: 1, label: T("≥ 1 个确认", "≥ 1 confirmation") },
        { f: (x) => atLeast(z, x), cls: 0, label: T(`≥ ${z} 个确认`, `≥ ${z} confirmations`) },
        { f: (x) => Math.exp(-x / 10), cls: 3, dashed: true, label: T("还没有任何区块", "no block yet") },
      ],
      xmin: 0, xmax: 150, ymin: 0, ymax: 1, H: 230, markers: [{ x: t, label: `t = ${t}` }],
      xlabel: T("等待时间（分钟）", "minutes waited"), yfmt: (v) => Math.round(v * 100) + "%", xfmt: (v) => String(v),
    });
    typeset($("#tw-kv"));
  }
  $("#tw-t").addEventListener("input", run); $("#tw-z").addEventListener("input", run);
  run();
}
