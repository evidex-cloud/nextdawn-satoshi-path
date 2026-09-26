// Main demo · mempool — build the next block from a small mempool, three ways:
//   ① naive greedy by each transaction's own feerate (a child can't go in without its parent),
//   ② package-aware greedy by ancestor-package feerate (what Bitcoin Core's block assembler does, in spirit),
//   ③ the true optimum of the knapsack (brute force over every dependency-closed subset).
// Block space is scaled down so a handful of transactions fills it. Alice's 209 vB, 5 sat/vB payment is real.
import { slider, tex, typeset, fmt } from "./_viz.js";
import { PAYMENT } from "./_cast.js";

const BASE = [
  { id: "t1", v: 150, f: 9000 }, { id: "t2", v: 250, f: 11250 }, { id: "BIG", v: 600, f: 18000 },
  { id: "t3", v: 400, f: 14000 }, { id: "t4", v: 140, f: 3920 },
  { id: "t6", v: 200, f: 4400 }, { id: "P", v: 300, f: 0, grp: "pkg" }, { id: "C", v: 150, f: 12000, parent: "P", grp: "pkg" },
  { id: "A", v: PAYMENT.vsize, f: PAYMENT.fee, grp: "alice" },
  { id: "t7", v: 180, f: 3240 }, { id: "t8", v: 500, f: 8000 }, { id: "t9", v: 120, f: 1440 },
  { id: "t10", v: 260, f: 2600 }, { id: "t11", v: 150, f: 1200 }, { id: "t12", v: 400, f: 1200 },
];
const COLOR = { alice: "var(--orange)", bob: "var(--green)", pkg: "var(--purple)", none: "var(--blue-soft)" };

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const NAME = { A: T("Alice→Bob", "Alice→Bob"), K: T("Bob 的子交易", "Bob's child"), P: T("0 费父", "0-fee parent"), C: T("子", "child"), BIG: T("大额合并", "big consolidation") };

  root.innerHTML = `<div class="demo">
    <div class="demo-head">🧱 ${T("区块模板构建器", "Block template builder")} <small>${T("区块空间按比例缩小，十几笔交易就能装满", "block space scaled down so a dozen transactions fill it")}</small></div>
    <div class="demo-grid">
      <div class="demo-block">${slider("mp-cap", T("区块容量（vB，缩小版）", "Block capacity (vB, scaled)"), 1000, 3600, 50, 2600)}</div>
      <div class="demo-block">
        <label class="demo-check"><input type="checkbox" id="mp-cpfp"> ${T("Bob 花掉收到的币，挂一个高费率子交易（CPFP）", "Bob spends the new coin with a high-fee child (CPFP)")}</label>
        ${slider("mp-kr", T("子交易费率（sat/vB）", "Child feerate (sat/vB)"), 10, 100, 0.5, 48.5)}
      </div>
    </div>
    <div id="mp-blocks"></div>
    <div id="mp-f"></div>
    <div class="demo-label" style="margin-top:12px">${T("交易池（按自身费率排序）· N = 朴素贪心　G = 打包感知贪心　O = 最优", "Mempool (sorted by own feerate) · N = naive greedy · G = package-aware greedy · O = optimal")}</div>
    <div id="mp-list"></div>
    <p class="demo-tip">${T("先看 Alice 的交易：5 sat/vB，三种方法都装不下它。勾上 CPFP：朴素贪心仍然漏掉（它不认“父子打包”），打包感知的贪心把两笔一起装进去。再拖动容量：最优解和贪心的差距只在区块“边角”出现，而且很小。", "Start with Alice's transaction: at 5 sat/vB none of the methods fits it in. Tick CPFP: the naive greedy still leaves it out (it doesn't understand parent+child packages), while the package-aware greedy takes both. Then drag the capacity: the optimum beats the greedy only at the block's leftover edge, and only by a little.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  function pool() {
    const txs = BASE.map((t) => ({ ...t, grp: t.grp || "none" }));
    if ($("#mp-cpfp").checked) { const r = +$("#mp-kr").value; txs.push({ id: "K", v: 110, f: Math.round(r * 110), parent: "A", grp: "bob" }); }
    txs.forEach((t, i) => { t.i = i; t.r = t.f / t.v; });
    txs.forEach((t) => { t.pi = t.parent ? txs.findIndex((x) => x.id === t.parent) : -1; });
    return txs;
  }
  const ancestors = (txs, t, inc) => { const out = [t]; let p = t.pi; while (p >= 0 && !inc.has(p)) { out.push(txs[p]); p = txs[p].pi; } return out; };

  function naive(txs, cap) {
    const inc = new Set(); let used = 0;
    [...txs].sort((a, b) => b.r - a.r).forEach((t) => { if ((t.pi < 0 || inc.has(t.pi)) && used + t.v <= cap) { inc.add(t.i); used += t.v; } });
    return inc;
  }
  function greedy(txs, cap) {
    const inc = new Set(), failed = new Set(); let used = 0;
    for (;;) {
      let best = null, bestR = -1;
      for (const t of txs) {
        if (inc.has(t.i) || failed.has(t.i)) continue;
        const pk = ancestors(txs, t, inc), v = pk.reduce((a, x) => a + x.v, 0), f = pk.reduce((a, x) => a + x.f, 0);
        if (f / v > bestR) { bestR = f / v; best = { t, pk, v }; }
      }
      if (!best) break;
      if (used + best.v <= cap) { best.pk.forEach((x) => inc.add(x.i)); used += best.v; } else failed.add(best.t.i);
    }
    return inc;
  }
  function optimal(txs, cap) {
    const n = txs.length, pm = txs.map((t) => (t.pi >= 0 ? 1 << t.pi : 0));
    let bestF = -1, bestM = 0;
    for (let m = 0; m < 1 << n; m++) {
      let v = 0, f = 0, ok = true;
      for (let i = 0; i < n && ok; i++) if (m & (1 << i)) { if ((m & pm[i]) !== pm[i]) ok = false; v += txs[i].v; f += txs[i].f; if (v > cap) ok = false; }
      if (ok && f > bestF) { bestF = f; bestM = m; }
    }
    const inc = new Set();
    for (let i = 0; i < n; i++) if (bestM & (1 << i)) inc.add(i);
    return inc;
  }

  function bar(txs, inc, cap, label) {
    const sel = txs.filter((t) => inc.has(t.i)).sort((a, b) => b.r - a.r);
    const used = sel.reduce((a, t) => a + t.v, 0), fee = sel.reduce((a, t) => a + t.f, 0);
    const segs = sel.map((t) => {
      const w = (t.v / cap) * 100;
      const txt = w > 7 ? (NAME[t.id] && w > 11 ? NAME[t.id] : t.id) : "";
      return `<div title="${t.id} · ${t.v} vB · ${t.r.toFixed(1)} sat/vB" style="width:${w.toFixed(2)}%;background:${COLOR[t.grp]};border:1px solid var(--line);border-radius:3px;font-size:10.5px;overflow:hidden;white-space:nowrap;color:var(--ink);text-align:center;line-height:24px">${txt}</div>`;
    }).join("");
    return { html: `<div class="demo-label" style="margin-top:10px">${label} · <b>${fee.toLocaleString("en-US")}</b> sat · ${used}/${cap} vB</div>
      <div style="display:flex;gap:1px;height:26px;background:var(--surface-2);border:1px solid var(--line);border-radius:6px;padding:1px">${segs}</div>`, fee, used };
  }

  function run() {
    const cap = +$("#mp-cap").value, on = $("#mp-cpfp").checked;
    $("#mp-cap-v").textContent = cap.toLocaleString("en-US");
    $("#mp-kr-v").textContent = (+$("#mp-kr").value).toFixed(1);
    $("#mp-kr").disabled = !on;
    const txs = pool();
    const N = naive(txs, cap), G = greedy(txs, cap), O = optimal(txs, cap);
    const bn = bar(txs, N, cap, T("① 朴素贪心（只看自身费率）", "① Naive greedy (own feerate only)"));
    const bg = bar(txs, G, cap, T("② 打包感知贪心（祖先包费率）", "② Package-aware greedy (ancestor-package feerate)"));
    const bo = bar(txs, O, cap, T(`③ 最优解（穷举 ${(2 ** txs.length).toLocaleString("en-US")} 种组合）`, `③ Optimal (tries all ${(2 ** txs.length).toLocaleString("en-US")} subsets)`));
    $("#mp-blocks").innerHTML = bn.html + bg.html + bo.html;
    const gap = bo.fee - bg.fee;
    $("#mp-f").innerHTML = tex(`\\max \\sum_i f_i x_i \\ \\ \\text{s.t.}\\ \\sum_i v_i x_i \\le ${cap},\\ \\ x_{\\text{child}} \\le x_{\\text{parent}}`, true)
      + `<div class="stat-row">
        <div class="stat"><div class="k">${T("朴素贪心", "Naive greedy")}</div><div class="v">${bn.fee.toLocaleString("en-US")}</div><div class="s">sat</div></div>
        <div class="stat"><div class="k">${T("打包感知贪心", "Package-aware greedy")}</div><div class="v acc">${bg.fee.toLocaleString("en-US")}</div><div class="s">sat</div></div>
        <div class="stat"><div class="k">${T("最优解", "Optimal")}</div><div class="v pos">${bo.fee.toLocaleString("en-US")}</div><div class="s">${gap ? T(`比贪心多 ${gap.toLocaleString("en-US")} sat（${((gap / bo.fee) * 100).toFixed(2)}%）`, `${gap.toLocaleString("en-US")} sat more than greedy (${((gap / bo.fee) * 100).toFixed(2)}%)`) : T("和贪心一样", "same as greedy")}</div></div>
        <div class="stat"><div class="k">${T("Alice 的交易", "Alice's transaction")}</div><div class="v ${G.has(txs.find((t) => t.id === "A").i) ? "pos" : "neg"}">${G.has(txs.find((t) => t.id === "A").i) ? T("进块了", "included") : T("继续等", "still waiting")}</div><div class="s">${T("按打包感知贪心", "under the package-aware greedy")}</div></div>
      </div>`;
    typeset($("#mp-f"));
    $("#mp-list").innerHTML = [...txs].sort((a, b) => b.r - a.r).map((t) => {
      let pk = "";
      if (t.pi >= 0) { const p = txs[t.pi]; pk = ` · ${T("与父交易打包", "package with parent")} ${((t.f + p.f) / (t.v + p.v)).toFixed(1)} sat/vB`; }
      const badge = (S, k) => `<span class="tag ${S.has(t.i) ? "ok" : ""}">${k}${S.has(t.i) ? "✓" : "·"}</span>`;
      const name = NAME[t.id] ? `${t.id} (${NAME[t.id]})` : t.id;
      return `<div class="mp-tx ${t.grp === "alice" || t.grp === "bob" ? "in" : ""}"><span>${name} · ${t.v} vB · ${t.f.toLocaleString("en-US")} sat${t.parent ? ` · ${T("父", "parent")}: ${t.parent}` : ""}</span><span class="fr">${t.r.toFixed(1)} sat/vB${pk} ${badge(N, "N")} ${badge(G, "G")} ${badge(O, "O")}</span></div>`;
    }).join("");
  }
  ["#mp-cap", "#mp-kr"].forEach((s) => $(s).addEventListener("input", run));
  ["change", "click"].forEach((ev) => $("#mp-cpfp").addEventListener(ev, run));
  run();
}
