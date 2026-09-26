// Inline demo · mempool-rbf — would Bitcoin Core (31.x, cluster mempool) accept Alice's replacement?
// Checks the main replacement rules with real numbers: (1) pay at least the fees of everything evicted,
// (2) pay for your own relay at the incremental feerate (0.1 sat/vB), (3) don't evict too much (≤ 100),
// (4) the mempool's feerate diagram must get strictly better. Also shows pinning and how TRUC caps it.
import { lineChart, seg, onSeg, slider, fmt } from "./_viz.js";
import { PAYMENT } from "./_cast.js";

const INC = 0.1; // incremental relay feerate, sat/vB (Core default since 29.1)

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">🔁 ${T("RBF 检查器：这笔替换会被接受吗？", "RBF checker: will the replacement be accepted?")} <small>${T("原交易：Alice 的 209 vB、1,045 sat（5 sat/vB）", "original: Alice's 209 vB, 1,045 sat (5 sat/vB)")}</small></div>
    <div class="demo-block">${slider("mr-r", T("替换交易的费率（sat/vB，大小仍是 209 vB）", "Replacement feerate (sat/vB, still 209 vB)"), 1, 40, 0.5, 8)}</div>
    <div class="demo-block"><div class="demo-label">${T("原交易后面已经挂着的子交易", "Children already hanging off the original")}</div>
      ${seg("mr-d", [["none", T("没有", "None")], ["small", T("Bob 的小子交易 110 vB @ 2", "Bob's small child 110 vB @ 2")], ["pin", T("钉子：50,000 vB @ 1", "A pin: 50,000 vB @ 1")]], "none")}</div>
    <label class="demo-check"><input type="checkbox" id="mr-truc"> ${T("原交易是 TRUC（v3）交易：未确认的子交易最多 1,000 vB", "The original is a TRUC (v3) transaction: an unconfirmed child may be at most 1,000 vB")}</label>
    <div class="demo-out" id="mr-out"></div>
    <div id="mr-chart"></div>
    <p class="demo-tip">${T("先选“钉子”：一个 5 万 vB 的低费率子交易让替换至少要付 5 万多聪——Alice 被“钉住”了。再勾上 TRUC：子交易被限制在 1,000 vB，钉子的威力缩小到几十分之一。", "Pick “A pin”: a 50,000 vB low-feerate child forces any replacement to pay over 50,000 sats — Alice is pinned. Now tick TRUC: the child is capped at 1,000 vB and the pin loses almost all of its bite.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let desc = "none";
  onSeg(root, "mr-d", (v) => { desc = v; run(); });

  // feerate diagram from chunks (already in chunk order): cumulative [vsize, fee] points
  const diagram = (chunks) => { const pts = [[0, 0]]; let v = 0, f = 0; for (const c of chunks) { v += c.v; f += c.f; pts.push([v, f]); } return pts; };
  const at = (pts, x) => { for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0); } return pts[pts.length - 1][1]; };

  function run() {
    const r = +$("#mr-r").value, truc = $("#mr-truc").checked;
    $("#mr-r-v").textContent = r.toFixed(1);
    const A = { v: PAYMENT.vsize, f: PAYMENT.fee };
    let child = desc === "small" ? { v: 110, f: 220 } : desc === "pin" ? { v: 50000, f: 50000 } : null;
    let capped = false;
    if (child && truc && child.v > 1000) { child = { v: 1000, f: 1000 }; capped = true; }
    const oldChunks = child ? (child.f / child.v > A.f / A.v ? [{ v: A.v + child.v, f: A.f + child.f }] : [A, child]) : [A];
    const Fold = A.f + (child ? child.f : 0);
    const vNew = PAYMENT.vsize, Fnew = Math.round(r * vNew);
    const oldD = diagram(oldChunks), newD = diagram([{ v: vNew, f: Fnew }]);
    const xs = [...new Set([...oldD, ...newD].map((p) => p[0]))];
    const ge = xs.every((x) => at(newD, x) >= at(oldD, x) - 1e-9), gt = xs.some((x) => at(newD, x) > at(oldD, x) + 1e-9);
    const rules = [
      [Fnew >= Fold, T(`① 总手续费不少于被挤掉的全部交易：${Fnew.toLocaleString("en-US")} ≥ ${Fold.toLocaleString("en-US")}`, `① Pays at least the total fee of everything it evicts: ${Fnew.toLocaleString("en-US")} ≥ ${Fold.toLocaleString("en-US")}`)],
      [Fnew - Fold >= INC * vNew, T(`② 多付的部分够付自己的转发费：${(Fnew - Fold).toLocaleString("en-US")} ≥ 0.1 × ${vNew} = ${(INC * vNew).toFixed(1)}`, `② The extra fee pays for its own relay: ${(Fnew - Fold).toLocaleString("en-US")} ≥ 0.1 × ${vNew} = ${(INC * vNew).toFixed(1)}`)],
      [true, T(`③ 挤掉的交易不超过 100 笔：这里是 ${child ? 2 : 1} 笔`, `③ Evicts no more than 100 transactions: here ${child ? 2 : 1}`)],
      [ge && gt, T("④ 交易池的费率图严格变好（新曲线处处不低、某处更高）", "④ The mempool feerate diagram strictly improves (never lower, somewhere higher)")],
    ];
    const ok = rules.every((x) => x[0]);
    const need = Math.max(Fold + INC * vNew, Fold + 1) / vNew;
    const change = PAYMENT.change - (Fnew - PAYMENT.fee);
    $("#mr-out").innerHTML = rules.map(([p, t]) => `<div><span class="tag ${p ? "ok" : "bad"}">${p ? "✓" : "✗"}</span> ${t}</div>`).join("")
      + `<div style="margin-top:8px"><span class="pill ${ok ? "ok" : "bad"}">${ok ? T("替换被接受，原交易（及其子交易）被挤出交易池", "Replacement accepted: the original (and its children) leave the mempool") : T("替换被拒绝，原交易留在交易池", "Replacement rejected: the original stays")}</span></div>
      <div class="demo-meta">${T(`至少需要约 ${need.toFixed(2)} sat/vB（${Math.ceil(need * vNew).toLocaleString("en-US")} sat）。`, `Needs at least ≈ ${need.toFixed(2)} sat/vB (${Math.ceil(need * vNew).toLocaleString("en-US")} sat).`)}
      ${ok ? T(`Alice 的找零从 23,955 降到 ${change.toLocaleString("en-US")} sat：多付的手续费从找零里扣。`, `Alice's change drops from 23,955 to ${change.toLocaleString("en-US")} sat: the extra fee comes out of Alice's change.`) : ""}
      ${capped ? T("TRUC 规则把钉子交易限制在 1,000 vB 以内。", "The TRUC rules cap the pinning child at 1,000 vB.") : ""}
      ${desc === "pin" && !capped ? T("这就是“钉住”：对手用一个又大又便宜的子交易，让你的加速贵得离谱。", "This is pinning: a big, cheap child makes your fee bump absurdly expensive.") : ""}</div>`;
    const xmax = Math.max(oldD[oldD.length - 1][0], newD[newD.length - 1][0]) * 1.08;
    const ext = (d) => [...d, [xmax, d[d.length - 1][1]]];
    $("#mr-chart").innerHTML = lineChart({
      series: [
        { points: ext(oldD), cls: 1, label: T("替换前：原交易所在的簇", "Before: the original's cluster"), dots: true },
        { points: ext(newD), cls: ok ? 2 : 3, label: T("替换后", "After replacement"), dots: true },
      ],
      xmin: 0, xmax, ymin: 0, H: 210, xlabel: T("累计大小（vB）", "cumulative size (vB)"), ylabel: T("累计手续费（sat）", "cumulative fee (sat)"), yfmt: (v) => fmt(v), xfmt: (v) => fmt(v),
    });
  }
  $("#mr-r").addEventListener("input", run);
  ["change", "click"].forEach((ev) => $("#mr-truc").addEventListener(ev, run));
  run();
}
