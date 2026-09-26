// Main demo · digital-cash — Mallory tries to pay the same coin to Bob AND Carol, in four worlds:
//   1) no ledger (the coin is a copyable file)  2) a central ledger (a bank)
//   3) broadcast to a P2P network with no ordering rule  4) broadcast + proof-of-work ordering (preview of Bitcoin)
// Both payment messages carry REAL secp256k1 ECDSA signatures that verify — signatures can't stop reuse.
import { sha256, utf8, bytesToBig, mod, CURVE, pointMul, ecdsaSign, ecdsaVerify, rng } from "./_btc.js";
import { seg, onSeg } from "./_viz.js";

const N = 12;          // nodes in the toy network
const BOB_AT = 9, CAROL_AT = 3;

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);

  // Mallory's teaching key (deterministic, public — never use for real funds)
  const d = mod(bytesToBig(sha256(utf8("Mallory teaching key"))), CURVE.n - 1n) + 1n;
  const Q = pointMul(d);
  const msgs = [["Bob", "coin #7 → Bob"], ["Carol", "coin #7 → Carol"]].map(([who, m]) => {
    const z = sha256(utf8(m)), sig = ecdsaSign(z, d);
    return { who, m, r: sig.r.toString(16).padStart(64, "0"), ok: ecdsaVerify(z, sig, Q) };
  });

  root.innerHTML = `<div class="demo">
    <div class="demo-head">🪙 ${T("双花实验室：同一枚币付给两个人", "Double-spend lab: one coin, two payees")} <small>${T("两条付款消息都带真实的 ECDSA 签名", "both payment messages carry real ECDSA signatures")}</small></div>
    <div class="demo-block">
      <div class="demo-label">${T("选择一个世界", "Pick a world")}</div>
      ${seg("dcw", [["none", T("① 没有账本", "① No ledger")], ["bank", T("② 中央账本（银行）", "② Central ledger (bank)")], ["gossip", T("③ 广播，无排序", "③ Broadcast, no ordering")], ["pow", T("④ 广播 + 工作量证明", "④ Broadcast + proof of work")]], "none")}
    </div>
    <div class="kv">
      ${msgs.map((x) => `<span class="k">${T("消息", "Message")}</span><span class="v">“${x.m}” · r = ${x.r.slice(0, 16)}… · ${x.ok ? `<span class="tag ok">${T("签名有效", "signature valid")}</span>` : `<span class="tag bad">${T("签名无效", "invalid")}</span>`}</span>`).join("")}
    </div>
    <label class="demo-check" id="dc-frz-wrap" style="display:none"><input type="checkbox" id="dc-frz"> ${T("银行决定冻结 Mallory 的账户", "The bank decides to freeze Mallory's account")}</label>
    <div class="demo-btns">
      <button class="demo-btn" id="dc-go">▶ ${T("Mallory 同时发出两笔付款", "Mallory sends both payments")}</button>
      <button class="demo-btn" id="dc-seed">🎲 ${T("换一组网络延迟", "New network timing")}</button>
    </div>
    <div id="dc-pic"></div>
    <div class="demo-log" id="dc-log"></div>
    <p class="demo-tip">${T("依次试四个世界：① 两人都“收到了”；② 银行挡住了双花，但也能冻结任何人；③ 诚实节点各自“先到先得”，全网却分裂成两派；④ 抽中的矿工写下一个顺序，所有节点跟着它，分歧消失。多按几次“换一组网络延迟”。", "Try the worlds in order: ① both payees “get paid”; ② the bank blocks the double-spend but can also freeze anyone; ③ honest nodes each apply first-come-first-served and the network splits in two; ④ a winning miner writes down one order, every node follows it, and the split disappears. Press “New network timing” a few times.")}</p>
  </div>`;

  const $ = (s) => root.querySelector(s);
  let world = "none", seed = 7;
  const log = (cls, html) => { const div = document.createElement("div"); div.className = cls; div.innerHTML = html; $("#dc-log").appendChild(div); };

  const pos = (i) => { const a = (i / N) * 2 * Math.PI; return [180 + 88 * Math.sin(a), 118 - 88 * Math.cos(a)]; };
  const ringDist = (a, b) => { const x = Math.abs(a - b) % N; return Math.min(x, N - x); };

  function drawNet(color, miner = -1, note = "") {
    let g = `<svg viewBox="0 0 360 250" role="img" aria-label="${T("玩具网络", "toy network")}" style="max-width:420px;display:block;margin:8px auto">`;
    for (let i = 0; i < N; i++) { const [x1, y1] = pos(i), [x2, y2] = pos((i + 1) % N); g += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="fx-grid"/>`; }
    for (let i = 0; i < N; i++) {
      const [x, y] = pos(i);
      const cls = color[i] === "Bob" ? "fx-blue" : color[i] === "Carol" ? "fx-purple" : "fx-box2";
      g += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="13" class="${cls}"/>`;
      if (i === miner) g += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="19" class="fx-line-hl"/>`;
    }
    const [bx, by] = pos(BOB_AT), [cx, cy] = pos(CAROL_AT);
    g += `<text x="${bx - 22}" y="${by + 4}" text-anchor="end" class="fx-t-blue">Bob</text><text x="${cx + 22}" y="${cy + 4}" class="fx-t-b">Carol</text>`;
    g += `<text x="180" y="122" text-anchor="middle" class="fx-t-sm">${note}</text>`;
    g += `<circle cx="30" cy="238" r="6" class="fx-blue"/><text x="40" y="242" class="fx-t-sm">${T("认为付给了 Bob", "thinks Bob was paid")}</text><circle cx="200" cy="238" r="6" class="fx-purple"/><text x="210" y="242" class="fx-t-sm">${T("认为付给了 Carol", "thinks Carol was paid")}</text></svg>`;
    $("#dc-pic").innerHTML = g;
  }

  function simpleBoxes(bobOk, carolOk, middle) {
    const box = (x, label, ok) => `<rect x="${x}" y="130" width="130" height="46" rx="8" class="${ok ? "fx-ok" : "fx-bad"}"/><text x="${x + 65}" y="158" text-anchor="middle" class="fx-t">${label}: ${ok ? T("收到", "paid") : T("拒绝", "rejected")}</text>`;
    $("#dc-pic").innerHTML = `<svg viewBox="0 0 360 190" role="img" aria-label="${T("结果", "result")}" style="max-width:420px;display:block;margin:8px auto">
      <rect x="115" y="12" width="130" height="40" rx="8" class="fx-bad"/><text x="180" y="37" text-anchor="middle" class="fx-t-b">Mallory</text>
      ${middle ? `<rect x="120" y="72" width="120" height="34" rx="8" class="fx-hl"/><text x="180" y="94" text-anchor="middle" class="fx-t-b">${middle}</text>` : ""}
      ${box(20, "Bob", bobOk)}${box(210, "Carol", carolOk)}</svg>`;
  }

  function run() {
    $("#dc-log").innerHTML = "";
    const r = rng(seed);
    log("", T(`Mallory 用同一枚币 #7 签了两条消息，两个签名都验证通过：${msgs.every((x) => x.ok) ? "✓ ✓" : "?"}`, `Mallory signs two messages spending the same coin #7; both signatures verify: ${msgs.every((x) => x.ok) ? "✓ ✓" : "?"}`));
    if (world === "none") {
      simpleBoxes(true, true, "");
      log("ok", T("Bob 验证签名：有效，收下。", "Bob checks the signature: valid, accepted."));
      log("ok", T("Carol 验证签名：有效，收下。", "Carol checks the signature: valid, accepted."));
      log("bad", T("✗ 双花成功：没有账本，谁也不知道币 #7 已经花过了。数字币形同废纸。", "✗ Double-spend succeeded: with no ledger nobody knows coin #7 was already spent. The digital coin is worthless."));
      return;
    }
    if (world === "bank") {
      const frozen = $("#dc-frz").checked;
      const bobFirst = r() < 0.5;
      if (frozen) {
        simpleBoxes(false, false, T("银行：已冻结", "Bank: frozen"));
        log("bad", T("银行冻结了 Mallory 的账户：两笔付款都被拒绝。", "The bank froze Mallory's account: both payments are refused."));
        log("warn", T("能阻止双花的记账员，也能阻止任何一笔付款。这次是 Mallory，下一次可能是任何人。", "A record-keeper that can stop a double-spend can stop any payment. Today it's Mallory; tomorrow it could be anyone."));
        return;
      }
      simpleBoxes(bobFirst, !bobFirst, T("银行总账", "Bank ledger"));
      log("ok", T(`银行先收到付给 ${bobFirst ? "Bob" : "Carol"} 的那笔：账上币 #7 未花，划转，记下。`, `The bank receives the payment to ${bobFirst ? "Bob" : "Carol"} first: coin #7 is unspent, so it is transferred and recorded.`));
      log("bad", T(`付给 ${bobFirst ? "Carol" : "Bob"} 的那笔到达：账上显示币 #7 已花，拒绝。`, `The payment to ${bobFirst ? "Carol" : "Bob"} arrives: the ledger shows coin #7 spent, refused.`));
      log("warn", T("双花被挡住了。代价：所有人都得信任这家银行，它收费、它能撤销、它能冻结、它倒闭大家一起遭殃。", "Double-spend stopped. The price: everyone must trust this bank, which charges fees, can reverse, can freeze, and takes everyone down if it fails."));
      return;
    }
    // gossip: arrival time of each message at each node
    const arrive = [];
    for (let i = 0; i < N; i++) {
      const tb = ringDist(i, BOB_AT) * 40 + r() * 70, tc = ringDist(i, CAROL_AT) * 40 + r() * 70;
      arrive.push({ tb, tc, first: tb <= tc ? "Bob" : "Carol" });
    }
    const color = arrive.map((a) => a.first);
    const nb = color.filter((c) => c === "Bob").length, nc = N - nb;
    drawNet(color, -1, T("每个节点：先到先得", "each node: first come, first served"));
    log("", T(`两条消息在网络里扩散。${nb} 个节点先看到“给 Bob”，${nc} 个节点先看到“给 Carol”。`, `Both messages spread through the network. ${nb} nodes saw “to Bob” first, ${nc} saw “to Carol” first.`));
    log("ok", T(`Bob 问身边的节点：“币 #7 付给我了吗？”——“是的。”`, `Bob asks a nearby node: “Was coin #7 paid to me?” — “Yes.”`));
    log("ok", T(`Carol 问身边的节点：同样得到“是的”。`, `Carol asks a nearby node and also hears “Yes.”`));
    if (world === "gossip") {
      log("bad", T("✗ 全网分裂：每个节点都诚实，却没有一个共同的顺序。等再久也不会自动统一。", "✗ The network is split: every node is honest, yet there is no shared order. Waiting longer won't fix it."));
      return;
    }
    // pow: one node wins the lottery (equal hashpower here), writes its first-seen payment into a block, everyone adopts it
    const miner = Math.floor(r() * N), winner = color[miner];
    setTimeout(() => {
      if (!root.isConnected) return;
      drawNet(Array(N).fill(winner), miner, T(`节点 ${miner} 挖出区块`, `node ${miner} finds a block`));
      log("warn", T(`⛏️ 节点 ${miner} 抽中了彩票（找到了工作量证明），把它先看到的“给 ${winner}”写进区块并广播。`, `⛏️ Node ${miner} wins the lottery (finds a proof of work), writes the payment it saw first, “to ${winner}”, into a block and broadcasts it.`));
      log("ok", T(`所有节点验证区块：工作量达标、签名有效。大家都接受这个顺序：币 #7 属于 ${winner}。`, `Every node checks the block: enough work, valid signature. All accept this order: coin #7 belongs to ${winner}.`));
      log("bad", T(`付给 ${winner === "Bob" ? "Carol" : "Bob"} 的那笔现在与链上记录冲突，被所有节点丢弃。`, `The payment to ${winner === "Bob" ? "Carol" : "Bob"} now conflicts with the chain and every node drops it.`));
      log("", T("注意：谁胜出取决于抽中的矿工，而不是谁“真的先发”。重要的是全网只认一个答案，而且推翻它要重做工作量。", "Note: which payment wins depends on the lucky miner, not on who was “really” first. What matters is that the whole network settles on one answer, and overturning it means redoing the work."));
    }, 450);
  }

  onSeg(root, "dcw", (v) => {
    world = v;
    $("#dc-frz-wrap").style.display = v === "bank" ? "" : "none";
    $("#dc-log").innerHTML = ""; $("#dc-pic").innerHTML = "";
    run();
  });
  $("#dc-go").addEventListener("click", run);
  $("#dc-frz").addEventListener("change", run);
  $("#dc-seed").addEventListener("click", () => { seed = (seed * 7919 + 13) % 100003; run(); });
  run();
}
