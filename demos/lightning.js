// Main demo · lightning — Alice pays Bob across a 4-node network, step by step.
// Real SHA-256 preimage/hash; BOLT 7 fees (integer msat); deadlines counted back from the payee; liquidity checked hop by hop.
// Alice tries the cheapest route first; on temporary_channel_failure Alice retries, and can fall back to a 2-part MPP payment.
// Toggle "Bob offline" to watch every HTLC refund at its deadline instead.
import { sha256, randomBytes, hex, short } from "./_btc.js";
import { seg, onSeg, pct } from "./_viz.js";

const H0 = 969000, FINAL = 40;
const CH = { AC: ["Alice", "Carol", 1000000], CB: ["Carol", "Bob", 500000], AD: ["Alice", "Dave", 400000], DB: ["Dave", "Bob", 600000] };
const INIT = { AC: { Alice: 700000e3, Carol: 300000e3 }, CB: { Carol: 350000e3, Bob: 150000e3 }, AD: { Alice: 350000e3, Dave: 50000e3 }, DB: { Dave: 450000e3, Bob: 150000e3 } };
const POL = { Carol: { base: 1000, ppm: 100, delta: 80 }, Dave: { base: 0, ppm: 400, delta: 40 } };
const ROUTES = [{ via: "Carol", edges: ["AC", "CB"] }, { via: "Dave", edges: ["AD", "DB"] }];
const POS = { Alice: [80, 125], Carol: [320, 48], Dave: [320, 202], Bob: [560, 125] };
const clone = (o) => JSON.parse(JSON.stringify(o));
const s = (msat) => (msat % 1000 === 0 ? (msat / 1000).toLocaleString("en-US") : (msat / 1000).toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 3 }));
const feeOf = (node, fwd) => POL[node].base + Math.floor((POL[node].ppm * fwd) / 1e6);

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">⚡ ${T("Alice 经闪电付款给 Bob", "Alice pays Bob over Lightning")} <small>${T("两条可选路线：经 Carol 或经 Dave", "two possible routes: via Carol or via Dave")}</small></div>
    <div class="demo-block">
      <div class="demo-label">${T("Bob 的发票金额（聪）", "Bob's invoice amount (sats)")}</div>
      ${seg("amt", [["50000", "50,000"], ["100000", "100,000"], ["200000", "200,000"], ["400000", "400,000"]], "100000")}
      <label class="demo-check" style="margin-top:8px"><input type="checkbox" id="ln-mpp" checked> ${T("单一路线失败时，允许拆成两份（MPP）", "If every single route fails, allow a 2-part split (MPP)")}</label>
      <label class="demo-check"><input type="checkbox" id="ln-off"> ${T("Bob 离线：收到 HTLC 后不交出原像", "Bob goes offline: never reveals the preimage")}</label>
    </div>
    <div class="table-wrap"><table><thead><tr><th>${T("路线", "Route")}</th><th>${T("路由费", "Fee")}</th><th>${T("Alice 发出", "Alice sends")}</th><th>${T("期限（Alice→中间 / 中间→Bob）", "Deadlines (Alice→hop / hop→Bob)")}</th><th>${T("成功率（按容量估计）", "Success (estimated from capacity)")}</th></tr></thead><tbody id="ln-routes"></tbody></table></div>
    <div class="demo-btns">
      <button class="demo-btn" id="ln-pay">💸 ${T("发起付款", "Start the payment")}</button>
      <button class="demo-btn" id="ln-next">▶ ${T("下一步", "Next step")}</button>
      <button class="demo-btn" id="ln-all">⏭ ${T("看结果", "Jump to the end")}</button>
      <button class="demo-btn" id="ln-reset">↺ ${T("重置所有余额", "Reset all balances")}</button>
    </div>
    <div id="ln-svg"></div>
    <div id="ln-bars"></div>
    <div class="demo-log" id="ln-log"></div>
    <p class="demo-tip">${T("先付 100,000：走最便宜的 Carol 路线，看橙色 HTLC 一路锁上，绿色原像一路解开，Carol 赚 11 聪。连续再付几次，Carol 往 Bob 那一侧的余额被耗尽，付款会先失败再改走 Dave。选 400,000：两条路都送不过去，打开 MPP 后拆成两份就成功了。最后勾上“Bob 离线”，看每个 HTLC 按期限自动退款。", "Pay 100,000 first: it takes the cheapest route via Carol; watch the orange HTLCs lock hop by hop and the green preimage unlock them back, with Carol earning 11 sats. Pay a few more times and Carol's side toward Bob runs dry: the payment fails once, then retries via Dave. Pick 400,000: neither route can carry it, but with MPP the 2-part split succeeds. Finally tick “Bob goes offline” and watch every HTLC refund at its deadline.")}</p>
  </div>`;
  const $ = (q) => root.querySelector(q);
  let amt = 100000e3, bal = clone(INIT), evs = [], idx = -1;

  onSeg(root, "amt", (v) => { amt = +v * 1000; evs = []; idx = -1; paint(); });
  $("#ln-pay").addEventListener("click", pay);
  $("#ln-next").addEventListener("click", () => { if (idx < evs.length - 1) { idx++; paint(); } });
  $("#ln-all").addEventListener("click", () => { if (evs.length) { idx = evs.length - 1; paint(); } });
  $("#ln-reset").addEventListener("click", () => { bal = clone(INIT); evs = []; idx = -1; paint(); });

  function quote(route, a) {
    const hop = route.via, fee = feeOf(hop, a);
    const tBob = H0 + FINAL, tHop = tBob + POL[hop].delta;
    const [e1, e2] = route.edges;
    const p = ((CH[e1][2] * 1000 + 1000 - (a + fee)) / (CH[e1][2] * 1000 + 1000)) * ((CH[e2][2] * 1000 + 1000 - a) / (CH[e2][2] * 1000 + 1000));
    return { hop, fee, send: a + fee, tBob, tHop, p: Math.max(0, p) };
  }

  function pay() {
    const b = clone(bal), lock = {}, es = {}, lbl = {};
    const list = [];
    const ev = (cls, zh, e) => list.push({ cls, txt: T(zh, e), snap: { b: clone(b), lock: clone(lock), es: clone(es), lbl: clone(lbl) } });
    const other = (edge, n) => (CH[edge][0] === n ? CH[edge][1] : CH[edge][0]);
    const R = randomBytes(32), H = sha256(R);
    ev("", `① Bob 生成随机原像 R = ${short(hex(R), 6)}，把 H = SHA256(R) = ${short(hex(H), 6)} 写进发票（金额 ${s(amt)} 聪，最终期限 ${FINAL} 块）。`,
      `① Bob draws a random preimage R = ${short(hex(R), 6)} and puts H = SHA256(R) = ${short(hex(H), 6)} in the invoice (amount ${s(amt)} sats, final deadline ${FINAL} blocks).`);

    const lockPart = (route, a) => {
      const q = quote(route, a), [e1, e2] = route.edges, hop = route.via;
      if (b[e1].Alice < q.send) { ev("warn", `Alice 在 ${hop} 那条通道里只有 ${s(b[e1].Alice)} 聪，不够发 ${s(q.send)}，跳过这条路线。`, `Alice has only ${s(b[e1].Alice)} sats in the channel with ${hop}, not enough to send ${s(q.send)}; skipping this route.`); return null; }
      b[e1].Alice -= q.send; lock[e1] = { from: "Alice", amt: q.send }; es[e1] = "lock"; lbl[e1] = `HTLC ${s(q.send)} · ${q.tHop}`;
      ev("warn", `② Alice → ${hop}：锁定 HTLC ${s(q.send)} 聪（含 ${hop} 的路由费 ${s(q.fee)}），凭 H 的原像领取，期限 ${q.tHop.toLocaleString("en-US")}。`, `② Alice → ${hop}: locks an HTLC of ${s(q.send)} sats (including ${hop}'s ${s(q.fee)} fee), payable against the preimage of H, expiring at ${q.tHop.toLocaleString("en-US")}.`);
      if (b[e2][hop] < a) {
        es[e2] = "fail"; lbl[e2] = T(`余额不足 ${s(b[e2][hop])}`, `only ${s(b[e2][hop])}`);
        ev("bad", `✗ ${hop} 在通往 Bob 的通道里只有 ${s(b[e2][hop])} 聪，转不出 ${s(a)}：回复 temporary_channel_failure。`, `✗ ${hop} has only ${s(b[e2][hop])} sats on its side toward Bob and can't forward ${s(a)}: it replies temporary_channel_failure.`);
        b[e1].Alice += q.send; delete lock[e1]; es[e1] = "refund"; lbl[e1] = T("已撤回", "removed");
        ev("", `↩ Alice 那边的 HTLC 被 update_fail_htlc 撤掉，${s(q.send)} 聪回到 Alice 一侧。什么钱都没丢。`, `↩ Alice's HTLC is removed with update_fail_htlc and ${s(q.send)} sats return to Alice's side. Nothing was lost.`);
        return null;
      }
      b[e2][hop] -= a; lock[e2] = { from: hop, amt: a }; es[e2] = "lock"; lbl[e2] = `HTLC ${s(a)} · ${q.tBob}`;
      ev("warn", `③ ${hop} → Bob：锁定 HTLC ${s(a)} 聪，同一个 H，期限提前到 ${q.tBob.toLocaleString("en-US")}（${hop} 留了 ${POL[hop].delta} 块缓冲）。`, `③ ${hop} → Bob: locks an HTLC of ${s(a)} sats with the same H, expiring earlier, at ${q.tBob.toLocaleString("en-US")} (${hop} keeps a buffer of ${POL[hop].delta} blocks).`);
      return { route, a, q };
    };

    const order = [...ROUTES].sort((x, y) => quote(x, amt).fee - quote(y, amt).fee);
    let held = [];
    for (const r of order) {
      const h = lockPart(r, amt);
      if (h) { held = [h]; break; }
      for (const e of r.edges) { delete es[e]; delete lbl[e]; }
    }
    if (!held.length && $("#ln-mpp").checked) {
      const half = amt / 2;
      ev("", `单一路线都送不过去。Alice 把付款拆成两份，各 ${s(half)} 聪，分别走 Carol 和 Dave（同一个 H）。`, `No single route can carry it. Alice splits the payment into two parts of ${s(half)} sats, one via Carol and one via Dave (same H).`);
      const parts = ROUTES.map((r) => lockPart(r, half));
      if (parts.every(Boolean)) held = parts;
      else {
        for (const p of parts.filter(Boolean)) {
          const [e1, e2] = p.route.edges;
          b[e2][p.route.via] += p.a; delete lock[e2]; es[e2] = "refund";
          b[e1].Alice += p.q.send; delete lock[e1]; es[e1] = "refund";
        }
        ev("bad", "Bob 只收到部分分片，不会交出 R；等待超时后把已到的分片退回。整笔付款失败，但没有人损失。", "Bob received only some parts, so R stays secret; after a timeout Bob fails the parts that arrived. The whole payment fails, but nobody loses anything.");
      }
    }
    if (!held.length) {
      ev("bad", "付款失败。所有 HTLC 都已撤回，余额和付款前完全一样。", "Payment failed. Every HTLC has been removed; balances are exactly as before.");
    } else if ($("#ln-off").checked) {
      ev("bad", "Bob 离线，一直不交出 R。没人能拿走这些钱，只能等期限。", "Bob is offline and never reveals R. Nobody can take the money; everyone waits for the deadlines.");
      for (const p of held) { const e2 = p.route.edges[1]; b[e2][p.route.via] += p.a; delete lock[e2]; es[e2] = "refund"; lbl[e2] = T("超时退款", "timed out"); }
      ev("", `区块 ${(H0 + FINAL).toLocaleString("en-US")}：通往 Bob 的 HTLC 到期，钱退回路由节点。`, `Block ${(H0 + FINAL).toLocaleString("en-US")}: the HTLCs to Bob expire and refund to the routing nodes.`);
      for (const p of held) { const e1 = p.route.edges[0]; b[e1].Alice += p.q.send; delete lock[e1]; es[e1] = "refund"; lbl[e1] = T("超时退款", "timed out"); }
      ev("", `区块 ${held.map((p) => p.q.tHop.toLocaleString("en-US")).join(" / ")}：Alice 的 HTLC 也到期，钱退回 Alice。所有人都拿回了自己的钱，只是被锁了一段时间。`, `Block ${held.map((p) => p.q.tHop.toLocaleString("en-US")).join(" / ")}: Alice's HTLCs expire too and refund to Alice. Everyone gets their money back; it was merely locked for a while.`);
    } else {
      const ok = hex(sha256(R)) === hex(H);
      ev("ok", `④ Bob 收齐 ${held.length > 1 ? "全部分片" : "HTLC"}，检查 SHA256(R) = H ${ok ? "✓" : "✗"}，交出 R。`, `④ Bob has ${held.length > 1 ? "all the parts" : "the HTLC"}, checks SHA256(R) = H ${ok ? "✓" : "✗"}, and reveals R.`);
      for (const p of held) { const e2 = p.route.edges[1]; b[e2].Bob += p.a; delete lock[e2]; es[e2] = "settle"; lbl[e2] = T(`R ✓ Bob +${s(p.a)}`, `R ✓ Bob +${s(p.a)}`); }
      ev("ok", `   ${held.map((p) => p.route.via).join("、")} → Bob 的 HTLC 结算：Bob 收到 ${s(amt)} 聪。`, `   The ${held.map((p) => p.route.via).join(" and ")} → Bob HTLC${held.length > 1 ? "s settle" : " settles"}: Bob receives ${s(amt)} sats.`);
      for (const p of held) { const e1 = p.route.edges[0]; b[e1][p.route.via] += p.q.send; delete lock[e1]; es[e1] = "settle"; lbl[e1] = `R ✓ ${p.route.via} +${s(p.q.send)}`; }
      ev("ok", `⑤ ${held.map((p) => `${p.route.via} 拿 R 向 Alice 领取 ${s(p.q.send)}，净赚 ${s(p.q.fee)}`).join("；")}。Alice 手里的 R 就是付款收据。`, `⑤ ${held.map((p) => `${p.route.via} presents R to Alice and collects ${s(p.q.send)}, netting ${s(p.q.fee)}`).join("; ")}. The R in Alice's hands is the payment receipt.`);
    }
    evs = list; idx = 0; bal = b;
    paint();
  }

  function svg(snap) {
    const cls = { lock: "fx-line-hl", settle: "fx-line-ok", fail: "fx-line-bad fx-dash", refund: "fx-line-blue fx-dash" };
    let g = `<svg viewBox="0 0 640 250" role="img" aria-label="${T("闪电路由图", "Lightning route map")}">`;
    for (const [e, [x, y]] of Object.entries(CH)) {
      const [x1, y1] = POS[x], [x2, y2] = POS[y];
      const st = snap ? snap.es[e] : null;
      g += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${st ? cls[st] : "fx-line"}"/>`;
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + (y1 < y2 ? 18 : -10) * (e === "CB" || e === "AD" ? 1 : -1);
      const label = snap && snap.lbl[e] ? snap.lbl[e] : `${T("容量", "cap")} ${CH[e][2].toLocaleString("en-US")}`;
      g += `<text x="${mx}" y="${my}" text-anchor="middle" class="${st === "lock" ? "fx-t-hl" : st === "settle" ? "fx-t-ok" : st === "fail" ? "fx-t-bad" : "fx-t-sm"}">${label}</text>`;
    }
    const nodeCls = { Alice: "fx-blue", Carol: "fx-purple", Dave: "fx-teal", Bob: "fx-ok" };
    const sub = { Alice: T("付款方", "payer"), Carol: `${POL.Carol.base / 1000} + ${POL.Carol.ppm} ppm · Δ${POL.Carol.delta}`, Dave: `${POL.Dave.base / 1000} + ${POL.Dave.ppm} ppm · Δ${POL.Dave.delta}`, Bob: T("收款方", "payee") };
    for (const [n, [x, y]] of Object.entries(POS)) g += `<rect x="${x - 58}" y="${y - 22}" width="116" height="44" rx="10" class="${nodeCls[n]}"/><text x="${x}" y="${y - 3}" text-anchor="middle" class="fx-t-b">${n}</text><text x="${x}" y="${y + 13}" text-anchor="middle" class="fx-t-sm">${sub[n]}</text>`;
    return g + `</svg>`;
  }

  function paint() {
    const snap = idx >= 0 ? evs[idx].snap : null;
    const B = snap ? snap.b : bal, L = snap ? snap.lock : {};
    $("#ln-routes").innerHTML = ROUTES.map((r) => { const q = quote(r, amt); return `<tr><td>Alice → ${r.via} → Bob</td><td>${s(q.fee)}</td><td>${s(q.send)}</td><td>${q.tHop.toLocaleString("en-US")} / ${q.tBob.toLocaleString("en-US")}</td><td>${pct(q.p, 0)}</td></tr>`; }).join("");
    $("#ln-svg").innerHTML = svg(snap);
    $("#ln-bars").innerHTML = Object.entries(CH).map(([e, [x, y, cap]]) => {
      const lk = L[e] ? L[e].amt : 0, cx = B[e][x], cy = B[e][y], tot = cap * 1000;
      const w = (v) => ((v / tot) * 100).toFixed(2);
      return `<div class="demo-label" style="margin:10px 0 0">${x} ↔ ${y} · ${T("容量", "capacity")} ${cap.toLocaleString("en-US")}</div>
        <div class="chan" style="margin:4px 0"><div class="a" style="width:${w(cx)}%">${cx / tot > 0.22 ? `${x} ${s(cx)}` : ""}</div>${lk ? `<div style="width:${w(lk)}%;background:var(--purple-soft);color:var(--purple);display:flex;align-items:center;justify-content:center;min-width:0">${lk / tot > 0.14 ? "HTLC" : ""}</div>` : ""}<div class="b" style="width:${w(cy)}%">${cy / tot > 0.22 ? `${y} ${s(cy)}` : ""}</div></div>`;
    }).join("");
    $("#ln-log").innerHTML = evs.length
      ? evs.slice(0, idx + 1).map((e, i) => `<div class="${e.cls}"${i === idx ? ' style="font-weight:600"' : ""}>${e.txt}</div>`).join("") + (idx < evs.length - 1 ? `<div>… ${T(`还有 ${evs.length - 1 - idx} 步，点“下一步”`, `${evs.length - 1 - idx} more steps: click “Next step”`)}</div>` : "")
      : `<div>${T("选好金额，点“发起付款”。橙色 = 锁定中的 HTLC，绿色 = 已凭原像结算，红色 = 转发失败，蓝色虚线 = 退款。", "Pick an amount and click “Start the payment”. Orange = HTLC locked, green = settled with the preimage, red = forwarding failed, dashed blue = refunded.")}</div>`;
    $("#ln-next").disabled = !(evs.length && idx < evs.length - 1);
    $("#ln-all").disabled = !(evs.length && idx < evs.length - 1);
  }
  paint();
}
