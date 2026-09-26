// Inline demo · utxo-validate — "be the node".
// A small UTXO set and a queue of incoming transactions. For each one we run the UTXO checks a real node runs
// (every input exists and is unspent, no input listed twice, Σout ≤ Σin) and then update the set.
// txids are computed from the real serialization with _btc.js (the first one is Alice's real txid).
import * as B from "./_btc.js";
import { esc } from "./_viz.js";
import { ALICE, BOB, ALICE_UTXOS, ALICE_TX } from "./_cast.js";

const n2 = (v) => Number(v).toLocaleString("en-US");
const fakeTxid = (label) => B.hex(B.reverse(B.hash256(B.utf8(label))));
const MALLORY_SCRIPT = B.p2wpkhScript(B.hash160(B.utf8("Mallory"))); // a made-up lock for the story

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const scr = (addr) => B.addressInfo(addr).script;
  const carolScript = B.p2wpkhScript(B.hash160(B.utf8("Carol")));
  const daveScript = B.p2wpkhScript(B.hash160(B.utf8("Dave")));

  const initial = () => [
    { txid: ALICE_UTXOS[0].txid, vout: 1, value: 80000, who: "Alice" },
    { txid: ALICE_UTXOS[1].txid, vout: 0, value: 45000, who: "Alice" },
    { txid: fakeTxid("validate-demo mallory"), vout: 0, value: 50000, who: "Mallory" },
    { txid: fakeTxid("validate-demo dave"), vout: 3, value: 20000, who: "Dave" },
  ];
  // the queue: each tx lists inputs (outpoints) and outputs (value, owner, script)
  const mk = (ins, outs) => {
    const tx = { version: 2, locktime: 0, inputs: ins.map(([txid, vout]) => ({ txid, vout, sequence: 0xfffffffd })), outputs: outs.map(([value, , script]) => ({ value, script })) };
    return { ins, outs, txid: B.txid(tx) };
  };
  const tx1 = mk([[ALICE_UTXOS[0].txid, 1], [ALICE_UTXOS[1].txid, 0]], [[100000, "Bob", scr(BOB.receive[0])], [23955, "Alice", scr(ALICE.change[0])]]);
  const tx3 = mk([[tx1.txid, 0]], [[60000, "Carol", carolScript], [39000, "Bob", scr(BOB.receive[0])]]);
  const QUEUE = [
    { ...tx1, title: T("Alice 付给 Bob 100,000 聪（真实交易）", "Alice pays Bob 100,000 sats (the real transaction)") },
    { ...mk([[ALICE_UTXOS[0].txid, 1]], [[79000, "Mallory", MALLORY_SCRIPT]]), title: T("同一枚 80,000 聪的币被再签一次，付给别人（双花）", "The same 80,000-sat coin is signed again to pay someone else (a double-spend)") },
    { ...tx3, title: T("Bob 用刚收到的币付给 Carol 60,000 聪", "Bob spends the newly received coin: 60,000 sats to Carol") },
    { ...mk([[tx3.txid, 0]], [[70000, "Dave", daveScript]]), title: T("Carol 想用 60,000 聪的币付出 70,000 聪", "Carol tries to pay 70,000 sats out of a 60,000-sat coin") },
    { ...mk([[fakeTxid("validate-demo mallory"), 0], [fakeTxid("validate-demo mallory"), 0]], [[99000, "Mallory", MALLORY_SCRIPT]]), title: T("Mallory 把同一枚币在一笔交易里列两次", "Mallory lists the same coin twice inside one transaction") },
  ];

  root.innerHTML = `<div class="demo">
    <div class="demo-head">🛡️ ${T("你来当节点：逐笔检查交易，维护 UTXO 集合", "Be the node: check each transaction, keep the UTXO set")}</div>
    <div class="demo-grid">
      <div><div class="demo-label">${T("UTXO 集合（节点的全部“账本状态”）", "UTXO set (the node's entire ledger state)")}</div><div id="uv-set"></div></div>
      <div><div class="demo-label">${T("下一笔到达的交易", "Next incoming transaction")}</div><div id="uv-tx"></div></div>
    </div>
    <div class="demo-btns">
      <button class="demo-btn" id="uv-next">▶ ${T("检查这笔交易", "Validate this transaction")}</button>
      <button class="demo-btn" id="uv-reset">⟲ ${T("重来", "Start over")}</button>
    </div>
    <div class="demo-log" id="uv-log"></div>
    <p class="demo-tip">${T("一笔一笔点下去：第 2 笔的双花不是被“发现作弊”，而是因为那枚币已经不在集合里了；第 4 笔想凭空多出 10,000 聪，第 5 笔想把一枚币算两次，都过不了最朴素的加减法检查。", "Step through them: the double-spend in #2 isn't caught by detective work — the coin simply isn't in the set any more. #4 tries to conjure 10,000 extra sats and #5 tries to count one coin twice; neither survives plain arithmetic.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let set, k, log, lastHit;
  const key = (txid, vout) => txid + ":" + vout;

  function reset() { set = initial(); k = 0; log = []; lastHit = new Set(); draw(); }

  function draw() {
    const total = set.reduce((a, o) => a + o.value, 0);
    $("#uv-set").innerHTML = set.map((o) => `<div class="mp-tx ${lastHit.has(key(o.txid, o.vout)) ? "in" : ""}"><span><span class="fr">${B.short(o.txid, 4)}:${o.vout}</span> · ${esc(o.who)}</span><b>${n2(o.value)}</b></div>`).join("") +
      `<div class="demo-meta">${T(`${set.length} 枚币 · 合计 ${n2(total)} 聪`, `${set.length} coins · ${n2(total)} sats in total`)}</div>`;
    const q = QUEUE[k];
    $("#uv-tx").innerHTML = q
      ? `<div class="detail"><div><b>#${k + 1}</b> ${esc(q.title)}</div>
          <div class="dk" style="margin-top:6px">${T("花掉（输入）", "Spends (inputs)")}</div>${q.ins.map(([t, v]) => `<div class="addr">${B.short(t, 4)}:${v}</div>`).join("")}
          <div class="dk" style="margin-top:6px">${T("创建（输出）", "Creates (outputs)")}</div>${q.outs.map(([v, who]) => `<div>${esc(who)} · <b>${n2(v)}</b></div>`).join("")}
          <div class="dk" style="margin-top:6px">txid ${B.short(q.txid, 8)}${q.txid === ALICE_TX.txid ? ` <span class="tag ok">${T("真实", "real")}</span>` : ""}</div></div>`
      : `<div class="detail">${T("队列空了。点“重来”再玩一遍。", "The queue is empty. Press “Start over” to replay.")}</div>`;
    $("#uv-next").disabled = !q;
    $("#uv-log").innerHTML = log.length ? log.join("") : `<div>${T("还没有检查任何交易。", "No transaction checked yet.")}</div>`;
  }

  function validate() {
    const q = QUEUE[k];
    if (!q) return;
    const lines = [];
    const seen = new Set();
    let ok = true, sumIn = 0;
    lastHit = new Set();
    for (const [t, v] of q.ins) {
      const kk = key(t, v);
      if (seen.has(kk)) { ok = false; lines.push(`<div class="bad">✗ ${T(`输入 ${B.short(t, 4)}:${v} 在同一笔交易里出现了两次——同一枚币只能算一次。`, `Input ${B.short(t, 4)}:${v} appears twice in the same transaction — a coin can only count once.`)}</div>`); continue; }
      seen.add(kk);
      const coin = set.find((o) => key(o.txid, o.vout) === kk);
      if (!coin) { ok = false; lines.push(`<div class="bad">✗ ${T(`输入 ${B.short(t, 4)}:${v} 不在 UTXO 集合里（已被花掉或从未存在）。`, `Input ${B.short(t, 4)}:${v} is not in the UTXO set (already spent, or never existed).`)}</div>`); continue; }
      lastHit.add(kk); sumIn += coin.value;
      lines.push(`<div class="ok">✓ ${T(`输入 ${B.short(t, 4)}:${v} 存在且未花费（${n2(coin.value)} 聪）`, `Input ${B.short(t, 4)}:${v} exists and is unspent (${n2(coin.value)} sats)`)}</div>`);
    }
    const sumOut = q.outs.reduce((a, [v]) => a + v, 0);
    if (ok) {
      if (sumOut > sumIn) { ok = false; lines.push(`<div class="bad">✗ ${T(`输出合计 ${n2(sumOut)} 聪 > 输入合计 ${n2(sumIn)} 聪：这等于凭空造币。`, `Outputs total ${n2(sumOut)} sats > inputs total ${n2(sumIn)} sats: that would create money.`)}</div>`); }
      else lines.push(`<div class="ok">✓ ${T(`输入 ${n2(sumIn)} ≥ 输出 ${n2(sumOut)}，差额 ${n2(sumIn - sumOut)} 聪就是手续费`, `Inputs ${n2(sumIn)} ≥ outputs ${n2(sumOut)}; the difference, ${n2(sumIn - sumOut)} sats, is the fee`)}</div>`);
    }
    if (ok) {
      lines.push(`<div class="ok">✓ ${T("每个输入的签名/脚本（这里假定通过；下一课 Script 会真的运行它）", "Each input's signature/script (assumed to pass here; the Script lesson runs it for real)")}</div>`);
      set = set.filter((o) => !seen.has(key(o.txid, o.vout)));
      q.outs.forEach(([value, who], i) => set.push({ txid: q.txid, vout: i, value, who }));
      lastHit = new Set(q.outs.map((_, i) => key(q.txid, i)));
    }
    log.unshift(`<div><b>#${k + 1} ${ok ? `<span class="pill ok">${T("接受", "accepted")}</span>` : `<span class="pill bad">${T("拒绝", "rejected")}</span>`}</b> ${esc(q.title)}</div>${lines.join("")}`);
    k++;
    draw();
  }

  $("#uv-next").addEventListener("click", validate);
  $("#uv-reset").addEventListener("click", reset);
  reset();
}
