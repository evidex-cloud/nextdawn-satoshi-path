// Inline demo · lightning-fees — fees and deadlines computed backwards from the payee, plus the route's success odds.
// BOLT 7 fee (integer msat): fee = base_msat + floor(ppm · amount_msat / 1e6). Deadlines: T_n = h + Δ_final, T_i = T_{i+1} + Δ_i.
// Success probability under the uniform-balance model: Π (c_i + 1 − a_i) / (c_i + 1).
import { seg, onSeg, slider, tex, typeset, pct } from "./_viz.js";

const H0 = 969000, FINAL = 40, ALICE_CAP = 1000000;
const HOPS = [
  { zh: "Carol", en: "Carol", base: 1000, ppm: 100, delta: 80, cap: 500000 },
  { zh: "Dave", en: "Dave", base: 0, ppm: 250, delta: 40, cap: 800000 },
  { zh: "枢纽 3", en: "Hub 3", base: 1000, ppm: 50, delta: 144, cap: 2000000 },
  { zh: "枢纽 4", en: "Hub 4", base: 5000, ppm: 1000, delta: 34, cap: 300000 },
];
const texS = (msat) => (msat / 1000).toLocaleString("en-US", { maximumFractionDigits: 3 }).replace(/,/g, "{,}");
const sats = (msat) => (msat % 1000 === 0 ? (msat / 1000).toLocaleString("en-US") : (msat / 1000).toLocaleString("en-US", { minimumFractionDigits: 3, maximumFractionDigits: 3 }));

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">🧾 ${T("从收款方往回算：费用与期限", "Counting back from the payee: fees and deadlines")} <small>${T("当前高度 969,000，Bob 要求最终期限 40 块", "height 969,000, Bob asks for a 40-block final deadline")}</small></div>
    <div class="demo-block">${slider("lf-amt", T("Bob 要收到的金额（聪）", "Amount Bob must receive (sats)"), 1000, 1000000, 1000, 100000)}</div>
    <div class="demo-block">
      <div class="demo-label">${T("中间经过几个路由节点？", "How many routing nodes in between?")}</div>
      ${seg("hops", [["1", "1"], ["2", "2"], ["3", "3"], ["4", "4"]], "1")}
    </div>
    <div class="table-wrap"><table><thead><tr>
      <th>${T("节点", "Node")}</th><th>${T("收到的 HTLC（聪）", "HTLC it receives (sats)")}</th><th>${T("它收的费", "Fee it keeps")}</th><th>${T("收到的 HTLC 到期高度", "Expiry of that HTLC")}</th><th>${T("进入它的通道容量", "Capacity of the channel into it")}</th>
    </tr></thead><tbody id="lf-rows"></tbody></table></div>
    <div id="lf-tex"></div>
    <div class="stat-row" id="lf-stats"></div>
    <p class="demo-tip">${T("把节点数从 1 加到 4：费用一层层叠加，Alice 的钱最长被锁的时间也一路变长。再把金额拉到 300,000 以上：经过容量 300,000 的“枢纽 4”那一跳成功率归零，这就是钱包要拆分大额付款的原因。", "Raise the node count from 1 to 4: fees stack up layer by layer, and the longest time Alice's money could be locked grows too. Then push the amount above 300,000: the hop through “Hub 4” (capacity 300,000) drops to zero success, which is why wallets split big payments.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let nHops = 1;
  onSeg(root, "hops", (v) => { nHops = +v; run(); });
  $("#lf-amt").addEventListener("input", run);

  function run() {
    const amtSat = +$("#lf-amt").value;
    $("#lf-amt-v").textContent = amtSat.toLocaleString("en-US");
    const route = HOPS.slice(0, nHops);
    // walk backwards: what Bob receives, then each hop from the last to the first
    let fwd = amtSat * 1000, expiry = H0 + FINAL;
    const rows = [{ name: "Bob", recv: fwd, fee: 0, expiry, cap: route[route.length - 1].cap }];
    for (let i = route.length - 1; i >= 0; i--) {
      const h = route[i];
      const fee = h.base + Math.floor((h.ppm * fwd) / 1e6);
      const recv = fwd + fee;
      expiry = expiry + h.delta;
      const capIn = i === 0 ? ALICE_CAP : route[i - 1].cap;
      rows.unshift({ name: en ? h.en : h.zh, recv, fee, expiry, cap: capIn, h });
      fwd = recv;
    }
    const aliceSends = rows[0].recv, total = aliceSends - amtSat * 1000;
    // success probability: each channel must carry the amount entering its far end
    let P = 1;
    const capProb = rows.map((r) => { const c = r.cap * 1000, a = r.recv; const p = Math.max(0, (c + 1000 - a) / (c + 1000)); P *= p; return p; });
    $("#lf-rows").innerHTML = `<tr><td>Alice</td><td>—</td><td>—</td><td>—</td><td>—</td></tr>` + rows.map((r, i) => `<tr>
      <td>${r.name}${r.h ? ` <small>(${r.h.base / 1000} + ${r.h.ppm} ppm, Δ ${r.h.delta})</small>` : ""}</td>
      <td>${sats(r.recv)}</td><td>${r.fee ? sats(r.fee) : "—"}</td><td>${r.expiry.toLocaleString("en-US")}</td>
      <td>${r.cap.toLocaleString("en-US")} <small>(${pct(capProb[i], 0)})</small></td></tr>`).join("");
    const first = rows[0].h, firstFwd = rows[1].recv;
    $("#lf-tex").innerHTML = tex(`\\text{fee}_{\\text{${en ? "first hop" : "第一跳"}}} = ${first.base / 1000} + \\frac{${first.ppm} \\times ${texS(firstFwd)}}{10^6} = ${texS(rows[0].fee)}\\ \\text{sat}`, true);
    typeset($("#lf-tex"));
    const lockBlocks = rows[0].expiry - H0;
    $("#lf-stats").innerHTML = `
      <div class="stat"><div class="k">${T("Alice 发出", "Alice sends")}</div><div class="v">${sats(aliceSends)}</div><div class="s">${T("聪", "sats")}</div></div>
      <div class="stat"><div class="k">${T("全程路由费", "Total routing fee")}</div><div class="v acc">${sats(total)}</div><div class="s">${pct(total / (amtSat * 1000), 3)} · ${T("链上付款约 1,045 聪", "on-chain ≈ 1,045 sats")}</div></div>
      <div class="stat"><div class="k">${T("Alice 的钱最长锁定", "Longest lock on Alice's money")}</div><div class="v">${lockBlocks} ${T("块", "blocks")}</div><div class="s">≈ ${(lockBlocks / 6).toFixed(1)} ${T("小时", "hours")}</div></div>
      <div class="stat"><div class="k">${T("路线成功率（均匀模型）", "Route success (uniform model)")}</div><div class="v ${P > 0.5 ? "pos" : "neg"}">${pct(P, 1)}</div><div class="s">${T("每跳概率连乘", "product over hops")}</div></div>`;
  }
  run();
}
