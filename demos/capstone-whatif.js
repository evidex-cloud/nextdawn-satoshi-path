// Inline demo · capstone-whatif — "what could go wrong?" with Alice's payment, and which layer catches it.
// Every verdict is computed: real Bech32 checksum checks on mistyped addresses, real weight of a transaction
// without its change output, fee-rate policy thresholds, the inputs ≥ outputs consensus rule, RBF replacement
// arithmetic, and the stale-block probability.
import * as B from "./_btc.js";
import { seg, onSeg, slider, tex, typeset, esc } from "./_viz.js";
import { BOB, ALICE_UTXOS, PAYMENT, ALICE_TX, PRICE_USD } from "./_cast.js";

const B32 = "qpzry9x8gf2tvdw0s3jn54khce6mua7l";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const nf = (n) => Number(n).toLocaleString("en-US");
  const tn = (n) => nf(n).replace(/,/g, "{,}"); // thousands separators inside TeX
  const { tx } = B.parseTx(ALICE_TX.hex);
  const W = B.txWeight(tx);
  const sumIn = ALICE_UTXOS.reduce((a, u) => a + u.value, 0);

  root.innerHTML = `<div class="demo">
    <div class="demo-head">🧯 ${T("出错清单：哪一层拦住它？", "What could go wrong — and which layer catches it?")}</div>
    <div class="demo-block">${seg("wf-s", [
      ["typo", T("地址抄错", "Mistyped address")], ["nochange", T("忘了找零", "Forgot change")], ["lowfee", T("费率太低", "Fee too low")],
      ["over", T("输出超过输入", "Outputs > inputs")], ["malware", T("恶意换地址", "Malware swap")], ["rbf", T("0 确认被替换", "Replaced at 0-conf")], ["reorg", T("区块被重组", "Block reorged")],
    ], "typo")}</div>
    <div id="wf-out" class="scn"></div>
    <p class="demo-tip">${T("逐个点开：有的错误被数学拦住（校验和、签名），有的被共识规则拦住，有的只被节点政策拦住，还有的根本没人拦，只能靠你自己小心。", "Open each one: some mistakes are stopped by math (checksums, signatures), some by consensus rules, some only by node policy — and some by nothing at all except your own care.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const out = $("#wf-out");
  let tries = 0;
  const verdict = (layer, outcome, good) => `<div class="demo-log"><div class="${good ? "ok" : "bad"}">🛡️ <b>${T("拦截层：", "Caught by: ")}</b>${layer}</div><div class="warn">➡️ <b>${T("后果：", "Outcome: ")}</b>${outcome}</div></div>`;

  function typo() {
    const r = B.rng(1000 + tries);
    const a = BOB.receive[0];
    const pos = 4 + Math.floor(r() * (a.length - 4));
    let c; do { c = B32[Math.floor(r() * 32)]; } while (c === a[pos]);
    const bad = a.slice(0, pos) + c + a.slice(pos + 1);
    let err = null; try { B.addressInfo(bad); } catch (e) { err = e.message; }
    // batch test: 500 random single-character substitutions
    let caught = 0;
    for (let k = 0; k < 500; k++) {
      const p = 4 + Math.floor(r() * (a.length - 4)); let ch; do { ch = B32[Math.floor(r() * 32)]; } while (ch === a[p]);
      try { B.addressInfo(a.slice(0, p) + ch + a.slice(p + 1)); } catch { caught++; }
    }
    out.innerHTML = `<div class="scn-q">${T("Alice 把 Bob 的地址抄错了一个字符：", "Alice mistypes one character of Bob's address:")}</div>
      <div class="kv"><span class="k">${T("正确", "correct")}</span><span class="v">${a}</span><span class="k">${T("抄错", "mistyped")}</span><span class="v">${esc(bad.slice(0, pos))}<mark>${c}</mark>${esc(bad.slice(pos + 1))}</span>
      <span class="k">${T("解码结果", "decoder says")}</span><span class="v hl">${err ? "✗ " + esc(err) : "✓ valid (!)"}</span></div>
      <div class="demo-btns"><button class="demo-btn" id="wf-again">🎲 ${T("再抄错一次", "Another typo")}</button></div>
      <div class="demo-meta">${T(`再随机试 500 个单字符错误：被校验和查出 ${caught} / 500。Bech32 保证能查出任意不超过 4 个字符的错误。`, `500 more random single-character typos: the checksum caught ${caught} / 500. Bech32 guarantees detection of any error of up to 4 characters.`)}</div>
      ${verdict(T("Bech32 校验和（地址类型一课）", "the Bech32 checksum (Address types)"), T("钱包拒绝发送，钱不会丢。", "the wallet refuses to send; no money is lost."), true)}`;
    $("#wf-again").addEventListener("click", () => { tries++; typo(); });
  }
  function nochange() {
    const t2 = { ...tx, outputs: [tx.outputs[0]] };
    const w2 = B.txWeight(t2), fee2 = sumIn - PAYMENT.amount;
    out.innerHTML = `<div class="scn-q">${T("手工拼交易时，Alice 只写了付给 Bob 的输出：", "Building by hand, Alice writes only Bob's output:")}</div>
      ${tex(`\\text{fee} = ${tn(sumIn)} - ${tn(PAYMENT.amount)} = ${tn(fee2)}\\ \\text{sat},\\quad \\frac{${tn(fee2)}}{${w2.vsize}\\ \\text{vB}} \\approx ${(fee2 / w2.vsize).toFixed(1)}\\ \\text{sat/vB}`, true)}
      <div class="demo-meta">${T(`去掉找零后真实重新计算：重量 ${w2.weight} WU，vsize ${w2.vsize} vB。多付的 ${nf(fee2 - PAYMENT.fee)} 聪（约 ${((fee2 - PAYMENT.fee) * PRICE_USD / 1e8).toFixed(2)} 美元，示意价）直接归矿工。`, `Recomputed for real without the change: weight ${w2.weight} WU, vsize ${w2.vsize} vB. The extra ${nf(fee2 - PAYMENT.fee)} sats (about USD ${((fee2 - PAYMENT.fee) * PRICE_USD / 1e8).toFixed(2)} at the illustrative price) go straight to the miner.`)}</div>
      ${verdict(T("没有任何规则拦截：这笔交易完全有效（手续费一课）", "no rule catches it: the transaction is perfectly valid (Fees)"), T("只能靠钱包软件的“手续费过高”警告和你自己核对。", "only a wallet's “fee too high” warning and your own review can save you."), false)}`;
  }
  function lowfee() {
    out.innerHTML = `<div class="scn-q">${T("Alice 想省钱，把费率设得极低：", "Alice tries to save money with a tiny fee rate:")}</div>
      ${slider("wf-rate", T("费率（聪/vB）", "Fee rate (sat/vB)"), 0.01, 1, 0.01, 0.05)}<div id="wf-lf"></div>`;
    const run = () => {
      const r = +$("#wf-rate").value, f = Math.floor(r * W.vsize), okRelay = r >= 0.1;
      $("#wf-rate-v").textContent = r.toFixed(2);
      $("#wf-lf").innerHTML = `${tex(`${r.toFixed(2)} \\times ${W.vsize} \\approx ${f}\\ \\text{sat}\\quad ${okRelay ? "\\ge" : "<"}\\quad 0.1 \\times ${W.vsize} \\approx ${Math.ceil(0.1 * W.vsize)}\\ \\text{sat}`, true)}
        ${verdict(T("节点政策：默认最低转发费 0.1 聪/vB（截至 2026 年 9 月）", "node policy: default minimum relay fee 0.1 sat/vB (as of Sept 2026)"), okRelay ? T("会被转发，但在拥堵时可能排很久。", "it will be relayed, but may wait a long time when blocks are busy.") : T("大多数节点不转发，交易卡住。这是政策不是共识：矿工若直接收到，仍可合法打包。", "most nodes won't relay it, so it gets stuck. This is policy, not consensus: a miner handed it directly could still mine it legally."), okRelay)}`;
      typeset($("#wf-lf"));
    };
    $("#wf-rate").addEventListener("input", run); run();
  }
  function over() {
    const outsum = PAYMENT.amount + 30000;
    out.innerHTML = `<div class="scn-q">${T("找零算错了：Alice 写了 30,000 聪找零。", "The change is miscalculated: Alice writes 30,000 sats of change.")}</div>
      ${tex(`\\sum \\text{in} - \\sum \\text{out} = ${tn(sumIn)} - ${tn(outsum)} = ${tn(sumIn - outsum)}\\ \\text{sat} < 0`, true)}
      <div class="demo-meta">${T("Bitcoin Core 在 consensus/tx_verify.cpp 的 CheckTxInputs 里做这项检查，拒绝理由是 bad-txns-in-belowout。", "Bitcoin Core runs this check in CheckTxInputs in consensus/tx_verify.cpp; the reject reason is bad-txns-in-belowout.")}</div>
      ${verdict(T("共识规则（每个全节点）", "consensus rules (every full node)"), T("所有节点拒绝，它永远不可能上链；包含它的区块也会整块无效。", "every node rejects it and it can never be mined; a block containing it would be invalid as a whole."), true)}`;
  }
  function malware() {
    const d = B.randomPrivkey(), fake = B.p2wpkhAddress(B.pubkeyBytes(B.pointMul(d)));
    const a = BOB.receive[0];
    const bad = { ...tx, outputs: [{ value: PAYMENT.amount, script: B.addressInfo(fake).script }, tx.outputs[1]] };
    const z1 = B.sighashSegwitV0(tx, 0, B.p2wpkhScriptCode(B.hash160(tx.inputs[0].witness[1])), ALICE_UTXOS[0].value).hash;
    const z2 = B.sighashSegwitV0(bad, 0, B.p2wpkhScriptCode(B.hash160(tx.inputs[0].witness[1])), ALICE_UTXOS[0].value).hash;
    out.innerHTML = `<div class="scn-q">${T("电脑上的恶意软件把 Bob 的地址换成了攻击者的：", "Malware on the computer swaps Bob's address for the attacker's:")}</div>
      <div class="kv"><span class="k">Bob</span><span class="v">${a}</span><span class="k">${T("攻击者", "attacker")}</span><span class="v hl">${fake}</span>
      <span class="k">${T("原摘要 z", "original digest z")}</span><span class="v">${B.hex(z1).slice(0, 32)}…</span><span class="k">${T("被换后 z", "swapped digest z")}</span><span class="v">${B.hex(z2).slice(0, 32)}…</span></div>
      <div class="demo-meta">${T("长度和开头都一样，肉眼很难分辨。签名会忠实地承诺被换过的输出，所以数学拦不住，只能在硬件钱包自己的屏幕上逐字核对收款地址（PSBT 一课）。", "Same length, same prefix: hard to tell apart by eye. The signature faithfully commits to the swapped output, so math can't stop it; only checking the address character by character on the hardware wallet's own screen can (PSBTs).")}</div>
      ${verdict(T("你的眼睛 + 硬件钱包屏幕", "your eyes + the hardware-wallet screen"), T("签名前核对，就能发现；签完广播后就追不回了。", "checked before signing, it is caught; once signed and broadcast, it can't be undone."), false)}`;
  }
  function rbf() {
    const newRate = 10, newFee = newRate * W.vsize, incr = Math.ceil(0.1 * W.vsize);
    const okRepl = newFee >= PAYMENT.fee + incr && newRate > PAYMENT.feerate;
    out.innerHTML = `<div class="scn-q">${T("Bob 没等确认就交出相机。随后一笔花同样两枚币、付给 Alice 自己、费率 10 聪/vB 的冲突交易出现了：", "Bob hands over the camera at zero confirmations. Then a conflicting transaction spending the same two coins back to Alice, at 10 sat/vB, appears:")}</div>
      ${tex(`\\underbrace{${tn(newFee)}}_{\\text{${T("新手续费", "new fee")}}} \\ge \\underbrace{${tn(PAYMENT.fee)}}_{\\text{${T("旧手续费", "old fee")}}} + \\underbrace{${incr}}_{0.1 \\times ${W.vsize}}\\quad\\text{${T("且费率更高", "and a higher rate")}}`, true)}
      <div class="demo-meta">${okRepl ? T("满足（简化后的）替换条件。自 Core 29.0 起完全 RBF 无条件生效，大多数节点会接受这笔替换。", "The (simplified) replacement conditions hold. Since Core 29.0, full RBF applies unconditionally, so most nodes accept the replacement.") : ""} ${T(`等 1 个确认后，想推翻它就得挖出更长的链：拥有 10% 算力的攻击者成功概率约 ${(B.attackerSuccess(0.1, 1) * 100).toFixed(1)}%，而且要押上整块奖励。`, `After 1 confirmation, undoing it takes out-mining the chain: an attacker with 10% of the hashrate succeeds about ${(B.attackerSuccess(0.1, 1) * 100).toFixed(1)}% of the time, and must stake a whole block reward.`)}</div>
      ${verdict(T("等待确认（51% 攻击一课）", "waiting for confirmations (Most work wins)"), T("0 确认时 Bob 没有保护；等 1 个确认，这种小额欺诈就不划算。", "at zero confirmations Bob has no protection; after 1 confirmation, this small fraud no longer pays."), false)}`;
    typeset(out);
  }
  function reorg() {
    const tau = 2, p = 1 - Math.exp(-tau / 600);
    out.innerHTML = `<div class="scn-q">${T("Alice 的交易所在的区块，被另一个几乎同时挖出的区块挤掉了（1 块重组）：", "The block holding Alice's transaction loses a race to a block found almost at the same time (a 1-block reorg):")}</div>
      ${tex(`P(\\text{stale}) \\approx 1 - e^{-\\tau/600} = 1 - e^{-${tau}/600} \\approx ${(p * 100).toFixed(2)}\\%`, true)}
      <div class="demo-meta">${T("τ 是区块传播时间（这里取示意值 2 秒）。被挤掉的区块里的交易会回到交易池；只要没人花掉同样的币，Alice 的交易仍然有效，通常很快被新链重新打包。", "τ is the block propagation time (an illustrative 2 s here). Transactions from the orphaned block return to the mempool; as long as nobody spent the same coins, Alice's transaction is still valid and is usually re-mined quickly on the new chain.")}</div>
      ${verdict(T("共识：累计工作量最多的有效链胜出（共识一课）", "consensus: the valid chain with the most work wins (Consensus)"), T("确认数暂时减少一个，付款通常不受影响。", "the confirmation count drops by one for a while; the payment usually survives."), true)}`;
    typeset(out);
  }
  const S = { typo, nochange, lowfee, over, malware, rbf, reorg };
  onSeg(root, "wf-s", (v) => { S[v](); typeset(out); });
  typo();
  typeset(out);
}
