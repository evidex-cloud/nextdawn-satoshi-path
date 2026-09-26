// Main demo · tx-journey — Alice's real transaction through the seven stations.
// Station data is computed live: the fee from the real inputs/outputs, the BIP143 sighashes and ECDSA verification of
// ALICE_TX's two signatures (and what breaks if one byte changes), gossip over a random peer graph, a node's validation
// checklist, greedy fee-rate block building on a simulated mempool, random block arrival, and attacker odds per confirmation.
import * as B from "./_btc.js";
import { ALICE_TX, ALICE_UTXOS, PAYMENT, BOB, ALICE } from "./_cast.js";
import { seg, onSeg, slider, tex, typeset, fmt } from "./_viz.js";

const STATIONS = [
  ["build", "构建", "Build", "钱包选币、写输出、算手续费", "the wallet picks coins, writes outputs, sets the fee"],
  ["sign", "签名", "Sign", "每个输入配一个签名，私钥不离开设备", "one signature per input; the keys never leave the device"],
  ["gossip", "广播", "Broadcast", "节点之间口口相传，几秒传遍全网", "node-to-node gossip reaches the network in seconds"],
  ["validate", "验证入池", "Validate", "每个节点独立检查，合格的放进自己的交易池", "every node checks it and, if valid, adds it to its own mempool"],
  ["select", "矿工挑选", "Selection", "矿工按手续费率挑交易，拼出区块模板", "miners pick transactions by fee rate to build a template"],
  ["block", "出块", "Block found", "某个矿工中了“彩票”，新块传遍全网", "one miner wins the lottery; the block spreads everywhere"],
  ["confirm", "确认累积", "Confirmations", "每多一个块压在上面，改写就难一层", "each block on top makes a rewrite harder"],
];

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const { tx } = B.parseTx(ALICE_TX.hex);
  const W = B.txWeight(tx);
  let cur = 0, confs = 0, waited = [], gossipRun = 0;

  root.innerHTML = `<div class="demo">
    <div class="demo-head">🧭 ${T("Alice 这笔交易的七个站点", "Alice's transaction, station by station")} <small>txid ${B.short(ALICE_TX.txid, 6)}</small></div>
    <div class="stepper" id="tj-steps">${STATIONS.map((s, i) => `<div class="step" data-i="${i}"><div class="sn">${i + 1}</div><div><div class="st">${T(s[1], s[2])}</div><div class="sd">${T(s[3], s[4])}</div></div></div>`).join("")}</div>
    <div class="demo-btns">
      <button class="demo-btn" id="tj-prev">◀ ${T("上一站", "Previous")}</button>
      <button class="demo-btn" id="tj-next">${T("下一站", "Next")} ▶</button>
    </div>
    <div class="demo-block" id="tj-panel"></div>
    <p class="demo-tip">${T("一站一站往下走。第 2 站勾上“恶意软件改了 1 聪”，看真实签名怎样失效；第 5 站把交易池拉满，看 5 聪/vB 还能不能挤进下一块；第 7 站多点几次“再来一块”，看攻击者成功的概率怎样一层层掉下去。", "Walk through one station at a time. At station 2 tick “malware changes 1 sat” and watch a real signature fail; at station 5 fill up the mempool and see whether 5 sat/vB still makes the next block; at station 7 add blocks and watch an attacker's odds fall layer by layer.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const panel = $("#tj-panel");

  // ---------- station 2: real signature checks ----------
  function verifyAll(mutate) {
    const t2 = { ...tx, outputs: tx.outputs.map((o) => ({ ...o })) }; // shallow copy: only an output value is changed
    if (mutate) t2.outputs[0].value = PAYMENT.amount + 1;
    return t2.inputs.map((inp, i) => {
      const [sig, pub] = inp.witness;
      const sh = B.sighashSegwitV0(t2, i, B.p2wpkhScriptCode(B.hash160(pub)), ALICE_UTXOS[i].value, 1);
      const ok = B.ecdsaVerify(sh.hash, B.derDecode(sig.slice(0, -1)), B.parsePubkey(pub));
      return { sh: B.hex(sh.hash), ok, pub: B.hex(pub), addrOk: B.segwitAddress(B.hash160(pub)) === ALICE_UTXOS[i].address, txid: B.txid(t2) };
    });
  }

  // ---------- station 3: gossip on a random graph ----------
  function gossip() {
    const n = 49, d = 8, r = B.rng(11 + gossipRun);
    const adj = Array.from({ length: n }, () => new Set());
    for (let i = 0; i < n; i++) while (adj[i].size < d / 2) { const j = Math.floor(r() * n); if (j !== i) { adj[i].add(j); adj[j].add(i); } }
    const hop = new Array(n).fill(-1); hop[24] = 0; let frontier = [24], h = 0;
    while (frontier.length) { const nx = []; for (const u of frontier) for (const v of adj[u]) if (hop[v] < 0) { hop[v] = h + 1; nx.push(v); } frontier = nx; if (nx.length) h++; }
    return { hop, maxHop: h, deg: [...adj].reduce((a, s) => a + s.size, 0) / n };
  }

  // ---------- station 5: greedy template on a simulated mempool ----------
  function mempool(vMB) {
    const r = B.rng(5), txs = [];
    let total = 0;
    while (total < vMB * 1e6) {
      const u = r(); const rate = Math.max(0.1, Math.exp(Math.log(3) + 1.1 * Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * u)));
      const v = 140 + Math.floor(r() * 400);
      txs.push({ rate: +rate.toFixed(1), v }); total += v;
    }
    txs.push({ rate: PAYMENT.feerate, v: PAYMENT.vsize, alice: true });
    txs.sort((a, b) => b.rate - a.rate || (a.alice ? -1 : 0));
    let used = 0, cutoff = null, pos = 0, aliceBlock = 0, blk = 1, inBlock = 0;
    for (const t of txs) {
      if (inBlock + t.v > 999000) { blk++; inBlock = 0; }
      inBlock += t.v; used += t.v;
      if (blk === 1) cutoff = t.rate;
      if (t.alice) { aliceBlock = blk; pos = used; }
    }
    return { count: txs.length, total, cutoff, aliceBlock, ahead: pos - PAYMENT.vsize };
  }

  function drawSteps() {
    root.querySelectorAll(".step").forEach((el, i) => { el.classList.toggle("active", i === cur); el.classList.toggle("done", i < cur); });
    $("#tj-prev").disabled = cur === 0; $("#tj-next").disabled = cur === STATIONS.length - 1;
  }

  function show() {
    drawSteps();
    const id = STATIONS[cur][0];
    if (id === "build") {
      panel.innerHTML = `<div class="demo-label">${T("输入（花掉的币）", "Inputs (coins being spent)")}</div>
        ${ALICE_UTXOS.map((u) => `<div class="mp-tx"><span>${B.fmtSats(u.value)} · ${T(u.story.zh, u.story.en)}</span><span class="fr">${B.short(u.address, 6)}</span></div>`).join("")}
        <div class="demo-label" style="margin-top:10px">${T("输出（新造的币）", "Outputs (new coins)")}</div>
        <div class="mp-tx in"><span>${B.fmtSats(PAYMENT.amount)} → Bob</span><span class="fr">${B.short(BOB.receive[0], 6)}</span></div>
        <div class="mp-tx"><span>${B.fmtSats(PAYMENT.change)} → ${T("Alice 的找零", "Alice's change")}</span><span class="fr">${B.short(ALICE.change[0], 6)}</span></div>
        ${tex(`\\text{fee} = (80{,}000 + 45{,}000) - (100{,}000 + 23{,}955) = ${PAYMENT.fee.toLocaleString("en-US").replace(",", "{,}")}\\ \\text{sat}`, true)}
        ${tex(`\\text{fee rate} = \\frac{${PAYMENT.fee.toLocaleString("en-US").replace(",", "{,}")}\\ \\text{sat}}{${W.vsize}\\ \\text{vB}} = ${(PAYMENT.fee / W.vsize).toFixed(0)}\\ \\text{sat/vB}`, true)}
        <div class="demo-meta">${T(`整笔交易 ${W.total} 字节，重量 ${W.weight} WU，虚拟大小 ${W.vsize} vB（由真实字节算出）。手续费不写在任何字段里，它就是“输入减输出”的差额。`, `The whole transaction is ${W.total} bytes, ${W.weight} WU, ${W.vsize} vB (computed from the real bytes). The fee is not written in any field; it is simply inputs minus outputs.`)}</div>`;
    } else if (id === "sign") {
      panel.innerHTML = `<label class="demo-check"><input type="checkbox" id="tj-mut"> ${T("恶意软件在签名后把给 Bob 的金额改成 100,001 聪", "Malware changes Bob's amount to 100,001 sats after signing")}</label><div id="tj-sig"></div>`;
      const draw = () => {
        const mut = $("#tj-mut").checked, res = verifyAll(mut);
        $("#tj-sig").innerHTML = `<div class="kv">${res.map((x, i) => `
          <span class="k">${T(`输入 ${i} 的签名哈希 (BIP143)`, `Input ${i} sighash (BIP143)`)}</span><span class="v">${B.short(x.sh, 12)}</span>
          <span class="k">${T(`输入 ${i} 的公钥 → 地址`, `Input ${i} pubkey → address`)}</span><span class="v">${B.short(x.pub, 8)} ${x.addrOk ? `<span class="tag ok">${T("与被花的币匹配", "matches the coin")}</span>` : ""}</span>
          <span class="k">${T(`输入 ${i} 的 ECDSA 验证`, `Input ${i} ECDSA check`)}</span><span class="v">${x.ok ? `<span class="tag ok">✓ ${T("签名有效", "valid")}</span>` : `<span class="tag bad">✗ ${T("签名无效", "invalid")}</span>`}</span>`).join("")}
          <span class="k">txid</span><span class="v ${mut ? "" : "hl"}">${B.short(res[0].txid, 12)}</span></div>
          <div class="demo-meta">${mut ? T("只改了 1 聪，两个签名哈希就全变了，原来的签名对不上新内容，任何节点都会拒绝。签名保护的是整笔交易，而不只是“谁付钱”。", "Changing 1 sat changes both sighashes, so the old signatures no longer fit and every node will reject it. A signature protects the whole transaction, not just “who pays”.") : T("这两个签名是用 Alice 的教学私钥真实签出来的，这里用 secp256k1 当场验证。钱包签完才联网，私钥从不离开设备。", "Both signatures were really made with Alice's teaching keys and are verified here on secp256k1. The wallet signs before touching the network; the keys never leave the device.")}</div>`;
      };
      $("#tj-mut").addEventListener("change", draw); $("#tj-mut").addEventListener("click", draw); draw();
    } else if (id === "gossip") {
      panel.innerHTML = `<div class="gossip-grid" id="tj-grid">${Array.from({ length: 49 }, (_, i) => `<div class="gnode${i === 24 ? " src" : ""}"></div>`).join("")}</div>
        <div class="demo-btns"><button class="demo-btn" id="tj-bc">📡 ${T("广播", "Broadcast")}</button></div><div class="demo-meta" id="tj-gm"></div>`;
      $("#tj-bc").addEventListener("click", async () => {
        gossipRun++; const g = gossip(); const cells = root.querySelectorAll("#tj-grid .gnode");
        cells.forEach((c, i) => c.classList.toggle("on", false));
        for (let h = 0; h <= g.maxHop && root.isConnected && $("#tj-grid"); h++) {
          g.hop.forEach((x, i) => { if (x === h && i !== 24) cells[i].classList.add("on"); });
          const reached = g.hop.filter((x) => x >= 0 && x <= h).length;
          $("#tj-gm").textContent = T(`第 ${h} 跳：${reached}/49 个节点已收到。`, `Hop ${h}: ${reached}/49 nodes have it.`);
          await new Promise((r) => setTimeout(r, 380));
        }
        if (!$("#tj-gm")) return;
        $("#tj-gm").innerHTML = T(`${g.maxHop} 跳传遍 49 个节点（平均每个节点约 ${g.deg.toFixed(0)} 个连接）。真实网络约 25,000 个可公开连接的节点、每个约 8–10 个连接：log₈ 25,000 ≈ 4.9，几跳就够。每跳还有刻意加入的随机延迟（保护隐私），所以全程是“几秒”。`, `${g.maxHop} hops reach all 49 nodes (about ${g.deg.toFixed(0)} links per node). The real network has ~25,000 reachable nodes with ~8–10 links each: log₈ 25,000 ≈ 4.9, so a handful of hops suffices. Each hop adds a deliberate random delay (for privacy), so the whole trip takes “a few seconds”.`);
      });
    } else if (id === "validate") {
      const res = verifyAll(false);
      const row = (ok, t, note) => `<div class="${ok ? "ok" : "bad"}">${ok ? "✓" : "✗"} ${t} <small style="color:var(--muted)">${note}</small></div>`;
      panel.innerHTML = `<div class="demo-label">${T("Dave 的节点收到这笔交易后逐项检查：", "Dave's node receives the transaction and checks:")}</div>
        <div class="demo-log">
          ${row(true, T("两个输入都在 UTXO 集合里、而且还没被花", "Both inputs exist in the UTXO set and are unspent"), T("（共识）", "(consensus)"))}
          ${row(res.every((x) => x.ok), T("两个签名都有效，公钥与被花的币匹配", "Both signatures valid; pubkeys match the coins"), T("（共识）", "(consensus)"))}
          ${row(true, T("输入 125,000 ≥ 输出 123,955，没有凭空造钱", "Inputs 125,000 ≥ outputs 123,955 — no money from nowhere"), T("（共识）", "(consensus)"))}
          ${row(true, T("手续费率 5 sat/vB ≥ 默认最低转发费率 0.1 sat/vB", "Fee rate 5 sat/vB ≥ default minimum relay 0.1 sat/vB"), T("（节点政策）", "(node policy)"))}
          ${row(true, T("标准格式：两个 P2WPKH 输入、两个 P2WPKH 输出", "Standard form: two P2WPKH inputs, two P2WPKH outputs"), T("（节点政策）", "(node policy)"))}
        </div>
        <div class="demo-label" style="margin-top:12px">${T("如果随后又来了一笔花同一枚 80,000 聪币的冲突交易：", "If a conflicting transaction spending the same 80,000-sat coin arrives later:")}</div>
        ${seg("tj-conf", [["none", T("没有冲突", "No conflict")], ["low", T("冲突交易 3 sat/vB", "Conflict at 3 sat/vB")], ["high", T("冲突交易 12 sat/vB", "Conflict at 12 sat/vB")]], "none")}
        <div class="demo-meta" id="tj-cm"></div>`;
      const cm = { none: T("交易进入 Dave 的交易池，并继续转发给邻居。注意：交易池是每个节点自己的，没有“全球交易池”。", "The transaction enters Dave's mempool and is relayed onward. Note: every node has its own mempool; there is no global one."),
        low: T("冲突交易出价更低，节点拒绝它，Alice 的原交易留在池里。同一枚币最终只可能有一笔花费被确认。", "The conflict pays less, so nodes reject it and Alice's original stays. Only one spend of a coin can ever be confirmed."),
        high: T("冲突交易出价更高：Bitcoin Core 自 28.0 起默认启用 full-RBF（29.0 起连开关都去掉了），节点会用它替换原交易。这就是为什么 0 确认的交易不能当作“已收款”。", "The conflict pays more: Bitcoin Core enables full RBF by default since 28.0 (and removed the switch in 29.0), so nodes replace the original with it. That is why a 0-confirmation payment is not “money received”.") };
      $("#tj-cm").textContent = cm.none;
      onSeg(root, "tj-conf", (v) => { $("#tj-cm").textContent = cm[v]; });
    } else if (id === "select") {
      panel.innerHTML = `${slider("tj-mp", T("交易池里排队的交易总量（vMB，每个区块约装 1 vMB）", "Transactions waiting in the mempool (vMB; one block holds ~1 vMB)"), 0.2, 8, 0.2, 1.4)}<div class="stat-row" id="tj-ms"></div><div class="demo-meta" id="tj-mm"></div>`;
      const draw = () => {
        const v = +$("#tj-mp").value; $("#tj-mp-v").textContent = v.toFixed(1);
        const m = mempool(v);
        $("#tj-ms").innerHTML = `<div class="stat"><div class="k">${T("排队交易数", "Waiting transactions")}</div><div class="v">${m.count.toLocaleString("en-US")}</div></div>
          <div class="stat"><div class="k">${T("下一块的最低费率", "Next block's lowest fee rate")}</div><div class="v acc">${m.cutoff} sat/vB</div></div>
          <div class="stat"><div class="k">${T("Alice 排在第几块", "Alice's tx lands in block")}</div><div class="v ${m.aliceBlock === 1 ? "pos" : "neg"}">#${m.aliceBlock}</div><div class="s">${T("按费率从高到低装箱", "greedy by fee rate")}</div></div>`;
        $("#tj-mm").textContent = m.aliceBlock === 1
          ? T(`排在 Alice 前面的交易共 ${fmt(m.ahead)} vB，不到一个块，5 sat/vB 能进下一块。矿工收下这 1,045 聪手续费。`, `Transactions ahead of Alice total ${fmt(m.ahead)} vB — less than one block — so 5 sat/vB makes the next block and the miner collects the 1,045-sat fee.`)
          : T(`排在 Alice 前面的交易有 ${fmt(m.ahead)} vB，要等约 ${m.aliceBlock} 个块（如果新来的交易出价更高，还会更久）。补救办法：RBF 提价，或让 Bob 用 CPFP 拉一把（见“交易池”一课）。`, `Transactions ahead of Alice total ${fmt(m.ahead)} vB, so it waits about ${m.aliceBlock} blocks (longer if higher bids keep arriving). Remedies: bump with RBF, or Bob pulls it through with CPFP (see the mempool lesson).`);
      };
      $("#tj-mp").addEventListener("input", draw); draw();
    } else if (id === "block") {
      panel.innerHTML = `<div class="demo-btns"><button class="demo-btn" id="tj-wait">⏳ ${T("等下一个区块（随机抽样）", "Wait for the next block (random draw)")}</button><button class="demo-btn" id="tj-wait100">×100 ${T("快速抽样", "quick draws")}</button></div><div class="stat-row" id="tj-ws"></div><div class="demo-meta">${T("出块间隔服从均值 10 分钟的指数分布。新块通过“致密区块”几秒内传遍全网，每个节点都会重新验证整块，然后把块里的交易从自己的交易池删掉。", "Block intervals follow an exponential distribution with a 10-minute mean. A new block spreads in seconds via compact block relay; every node re-validates the whole block and removes its transactions from its own mempool.")}</div>`;
      const draw = () => {
        const n = waited.length, avg = n ? waited.reduce((a, b) => a + b, 0) / n : 0;
        $("#tj-ws").innerHTML = `<div class="stat"><div class="k">${T("这次等了", "This wait")}</div><div class="v acc">${n ? waited[n - 1].toFixed(1) + T(" 分钟", " min") : "—"}</div></div>
          <div class="stat"><div class="k">${T("已抽样次数", "Draws so far")}</div><div class="v">${n}</div></div>
          <div class="stat"><div class="k">${T("平均等待", "Average wait")}</div><div class="v">${n ? avg.toFixed(1) + T(" 分钟", " min") : "—"}</div><div class="s">${T("理论值 10 分钟", "theory: 10 min")}</div></div>
          <div class="stat"><div class="k">${T("超过 30 分钟的比例", "Share over 30 min")}</div><div class="v">${n ? ((100 * waited.filter((x) => x > 30).length) / n).toFixed(0) + "%" : "—"}</div><div class="s">${T("理论值 e⁻³ ≈ 5%", "theory: e⁻³ ≈ 5%")}</div></div>`;
      };
      const draw1 = () => -Math.log(1 - Math.random()) * 10;
      $("#tj-wait").addEventListener("click", () => { waited.push(draw1()); draw(); });
      $("#tj-wait100").addEventListener("click", () => { for (let i = 0; i < 100; i++) waited.push(draw1()); draw(); });
      draw();
    } else {
      panel.innerHTML = `<div class="demo-btns"><button class="demo-btn" id="tj-add">⛏️ ${T("再来一块", "Add a block on top")}</button><button class="demo-btn" id="tj-zero">↺ ${T("回到 0 确认", "Back to 0 confirmations")}</button></div><div class="stat-row" id="tj-cs"></div><div class="demo-meta" id="tj-cmeta"></div>`;
      const draw = () => {
        const z = confs;
        const p10 = z ? B.attackerSuccess(0.1, z) : 1, p30 = z ? B.attackerSuccess(0.3, z) : 1;
        $("#tj-cs").innerHTML = `<div class="stat"><div class="k">${T("确认数", "Confirmations")}</div><div class="v acc">${z}</div><div class="s">${T("≈ 已过", "≈ elapsed")} ${z * 10} ${T("分钟（平均）", "min (on average)")}</div></div>
          <div class="stat"><div class="k">${T("10% 算力的攻击者翻盘概率", "Attacker with 10% hashrate")}</div><div class="v">${z ? (p10 * 100).toPrecision(2) + "%" : "—"}</div></div>
          <div class="stat"><div class="k">${T("30% 算力的攻击者翻盘概率", "Attacker with 30% hashrate")}</div><div class="v">${z ? (p30 * 100).toPrecision(2) + "%" : "—"}</div></div>`;
        $("#tj-cmeta").textContent = z === 0
          ? T("0 确认：交易只在交易池里，冲突交易仍可能替换它。", "0 confirmations: the transaction is only in mempools, and a conflicting one could still replace it.")
          : z < 6 ? T(`已进块。概率来自白皮书第 11 节的公式（攻击者须从落后 ${z} 块追上来）。`, `In a block. Odds from the whitepaper's section 11 formula (the attacker must catch up from ${z} blocks behind).`)
            : T("6 个确认：对 10% 算力的攻击者，翻盘概率已低于万分之三。这就是“等 6 个确认”这条惯例的来历。", "6 confirmations: an attacker with 10% of the hashrate now succeeds less than 3 times in 10,000. That is where the “wait for 6” convention comes from.");
      };
      $("#tj-add").addEventListener("click", () => { confs++; draw(); });
      $("#tj-zero").addEventListener("click", () => { confs = 0; draw(); });
      draw();
    }
    typeset(panel);
  }

  $("#tj-prev").addEventListener("click", () => { if (cur > 0) { cur--; show(); } });
  $("#tj-next").addEventListener("click", () => { if (cur < STATIONS.length - 1) { cur++; show(); } });
  root.querySelectorAll(".step").forEach((el) => { el.style.cursor = "pointer"; el.addEventListener("click", () => { cur = +el.dataset.i; show(); }); });
  show();
}
