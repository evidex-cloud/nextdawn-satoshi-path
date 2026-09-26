// Inline demo · mempool-chunks — cluster mempool in miniature (Bitcoin Core 31.0).
// A cluster is a group of connected unconfirmed transactions. Core orders ("linearizes") each cluster, then groups the
// order into chunks: walk the order, and merge the newest chunk into the previous one while it has a higher feerate.
// Chunks are what get mined first (highest chunk feerate) and evicted first (lowest). Here we compare the arrival order
// with the best linearization, found by trying every order that respects parent-before-child.
import { lineChart, seg, onSeg, slider, fmt } from "./_viz.js";

const PRESETS = {
  cpfp: [{ id: "P", v: 200, f: 200 }, { id: "C", v: 100, f: 2000, parents: ["P"] }],
  siblings: [{ id: "P", v: 300, f: 0 }, { id: "B", v: 100, f: 1000, parents: ["P"] }, { id: "C", v: 100, f: 1000, parents: ["P"] }],
  mixed: [{ id: "P", v: 200, f: 400 }, { id: "C2", v: 250, f: 500, parents: ["P"] }, { id: "C1", v: 150, f: 3000, parents: ["P"] }, { id: "G", v: 100, f: 2500, parents: ["C2"] }],
};

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">🧩 ${T("簇、线性化与分块", "Clusters, linearization and chunks")} <small>${T("簇交易池的核心想法", "the core idea of cluster mempool")}</small></div>
    <div class="demo-block"><div class="demo-label">${T("选一个簇", "Pick a cluster")}</div>
      ${seg("mc-p", [["cpfp", T("父 + 子（CPFP）", "Parent + child (CPFP)")], ["siblings", T("0 费父 + 两个子", "0-fee parent + two children")], ["mixed", T("四笔交易", "Four transactions")]], "mixed")}</div>
    <div class="demo-block">${slider("mc-f", T("最后到达的那笔交易的手续费（sat）", "Fee of the last-arriving transaction (sat)"), 0, 6000, 50, 2500)}</div>
    <div class="demo-out" id="mc-out"></div>
    <div id="mc-chart"></div>
    <p class="demo-tip">${T("在“四笔交易”里，按到达顺序分块会把四笔捆成一块；最优线性化先拿出 {P, C1} 这块高费率的，再是 {C2, G}。把 G 的手续费调低，看它和 C2 一起沉到最后一块——那一块就是交易池满时最先被挤掉的。", "In “Four transactions”, chunking the arrival order bundles all four together; the best linearization first peels off the high-feerate chunk {P, C1}, then {C2, G}. Lower G's fee and watch it sink with C2 into the last chunk — the first one evicted when the mempool is full.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let preset = "mixed";
  onSeg(root, "mc-p", (v) => { preset = v; const last = PRESETS[v][PRESETS[v].length - 1]; $("#mc-f").value = last.f; run(); });
  $("#mc-f").addEventListener("input", run);

  const chunk = (order) => {
    const cs = [];
    for (const t of order) {
      cs.push({ ids: [t.id], v: t.v, f: t.f });
      while (cs.length > 1 && cs[cs.length - 1].f * cs[cs.length - 2].v > cs[cs.length - 2].f * cs[cs.length - 1].v) {
        const b = cs.pop(), a = cs.pop();
        cs.push({ ids: [...a.ids, ...b.ids], v: a.v + b.v, f: a.f + b.f });
      }
    }
    return cs;
  };
  const diagram = (cs) => { const p = [[0, 0]]; let v = 0, f = 0; cs.forEach((c) => { v += c.v; f += c.f; p.push([v, f]); }); return p; };
  const area = (p) => { let a = 0; for (let i = 1; i < p.length; i++) a += ((p[i][1] + p[i - 1][1]) / 2) * (p[i][0] - p[i - 1][0]); return a; };
  function orders(txs) {
    const out = [];
    const rec = (done, rest) => {
      if (!rest.length) { out.push(done); return; }
      rest.forEach((t, k) => { if ((t.parents || []).every((p) => done.some((d) => d.id === p))) rec([...done, t], rest.filter((_, j) => j !== k)); });
    };
    rec([], txs);
    return out;
  }

  function show(cs) {
    return cs.map((c) => `<span class="tag hl" style="margin:2px">{${c.ids.join(", ")}} · ${(c.f / c.v).toFixed(2)} sat/vB</span>`).join(" → ");
  }
  function run() {
    const txs = PRESETS[preset].map((t) => ({ ...t }));
    txs[txs.length - 1].f = +$("#mc-f").value;
    $("#mc-f-v").textContent = `${txs[txs.length - 1].id} = ${(+$("#mc-f").value).toLocaleString("en-US")}`;
    const arrival = chunk(txs);
    let best = null, bestA = -1, bestOrder = null;
    for (const o of orders(txs)) { const cs = chunk(o); const a = area(diagram(cs)); if (a > bestA + 1e-9) { bestA = a; best = cs; bestOrder = o; } }
    const list = txs.map((t) => `${t.id}: ${t.v} vB, ${t.f.toLocaleString("en-US")} sat (${(t.f / t.v).toFixed(1)} sat/vB)${t.parents ? ` ← ${t.parents.join(", ")}` : ""}`).join("<br>");
    $("#mc-out").innerHTML = `<b>${T("簇里的交易（← 表示父交易）", "Transactions in the cluster (← marks parents)")}</b><br><span style="font-family:var(--mono);font-size:12px">${list}</span>
      <br><br><b>${T("按到达顺序", "Arrival order")}</b> ${txs.map((t) => t.id).join(" · ")}<br>${show(arrival)}
      <br><br><b>${T("最优线性化", "Best linearization")}</b> ${bestOrder.map((t) => t.id).join(" · ")}<br>${show(best)}
      <div class="demo-meta">${T(`打包时先取费率最高的块（${(best[0].f / best[0].v).toFixed(2)} sat/vB）；交易池满了先扔费率最低的块（${(best[best.length - 1].f / best[best.length - 1].v).toFixed(2)} sat/vB）。`, `Block building takes the highest chunk first (${(best[0].f / best[0].v).toFixed(2)} sat/vB); a full mempool evicts the lowest chunk first (${(best[best.length - 1].f / best[best.length - 1].v).toFixed(2)} sat/vB).`)}</div>`;
    $("#mc-chart").innerHTML = lineChart({
      series: [
        { points: diagram(arrival), cls: 1, label: T("按到达顺序分块", "Chunks of the arrival order"), dots: true, dashed: true },
        { points: diagram(best), cls: 0, label: T("最优线性化的费率图", "Feerate diagram of the best linearization"), dots: true },
      ],
      xmin: 0, ymin: 0, H: 210, xlabel: T("累计大小（vB）", "cumulative size (vB)"), ylabel: T("累计手续费（sat）", "cumulative fee (sat)"), yfmt: (v) => fmt(v), xfmt: (v) => fmt(v),
    });
  }
  run();
}
