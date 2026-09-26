// Inline demo · psbt-fee-attack — the 2020 "lie about one input's amount" attack on SegWit v0 signers, with real signatures.
// A BIP143 signature commits only to the amount of ITS OWN input. Malware asks twice, lying about a different input each time;
// each round the device shows a normal fee, yet combining the one honest signature from each round gives a VALID transaction
// whose real fee is 20× larger. All sighashes and ECDSA signatures are computed for real and checked against the true amounts.
import * as B from "./_btc.js";
import { seg, onSeg } from "./_viz.js";
import { ALICE_UTXOS } from "./_cast.js";
import { aliceKeys, aliceUnsigned, signInput, verifyInput } from "./psbt.js";

export default async function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">🕳️ ${T("2020 年的手续费攻击：两次撒谎，一笔天价手续费", "The 2020 fee attack: two lies, one giant fee")}</div>
    <div class="demo-block">${seg("fa", [["r1", T("第 1 轮：谎报输入 0", "Round 1: lie about input 0")], ["r2", T("第 2 轮：谎报输入 1", "Round 2: lie about input 1")], ["mix", T("拼合两轮的签名", "Combine the rounds")], ["fix", T("防御", "Defenses")]], "r1")}</div>
    <div id="fa-body">${T("正在派生密钥…", "Deriving keys…")}</div>
    <p class="demo-tip">${T("两轮里设备屏幕上的手续费都是 1,045 聪，看起来一切正常。拼合后的交易却真的有效，手续费是 21,045 聪。BIP143 签名只承诺“自己这个输入”的金额，这就是漏洞所在。", "In both rounds the device screen shows a 1,045-sat fee and everything looks normal. The combined transaction is genuinely valid and pays 21,045 sats in fees. A BIP143 signature commits only to its own input's amount — that is the hole.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  await new Promise((r) => setTimeout(r));
  const K = aliceKeys();
  const tx = aliceUnsigned();
  tx.outputs[1].value = 3955; // attacker's transaction: same destinations, change cut by 20,000 sats
  const truth = ALICE_UTXOS.map((u) => u.value);
  const outSum = tx.outputs.reduce((a, o) => a + o.value, 0);
  const rounds = { r1: [60000, 45000], r2: [80000, 25000] };
  const signed = {};
  for (const r of ["r1", "r2"]) signed[r] = rounds[r].map((amt, i) => { const s = signInput(tx, i, K.in[i], amt); return { ...s, amt, valid: verifyInput(tx, i, K.in[i].pub, truth[i], s.sig) }; });

  function roundView(r) {
    const cl = rounds[r], shown = cl[0] + cl[1] - outSum;
    return `<div class="scn"><div class="scn-q">🔒 ${T("设备屏幕", "Device screen")}</div><div class="demo-log">
      <div>➡️ ${T("发送", "Send")} 100,000 sat → Bob</div><div>↩︎ ${T("找零", "Change")} 3,955 sat ✓</div>
      <div>💸 ${T("手续费", "Fee")} <b>${shown.toLocaleString()} sat</b> ${T("（看起来正常）", "(looks normal)")}</div></div></div>
      <div class="table-wrap"><table><tr><th>${T("输入", "Input")}</th><th>${T("恶意软件声称的金额", "Amount malware claims")}</th><th>${T("真实金额", "True amount")}</th><th>${T("签名在链上有效吗？", "Signature valid on chain?")}</th></tr>
      ${signed[r].map((s, i) => `<tr><td>${i}</td><td>${s.amt.toLocaleString()}${s.amt !== truth[i] ? ` <span class="tag bad">${T("谎报", "lie")}</span>` : ""}</td><td>${truth[i].toLocaleString()}</td><td>${s.valid ? `<span class="tag ok">✓ ${T("有效", "valid")}</span>` : `<span class="tag bad">✗ ${T("无效", "invalid")}</span>`} <code>${B.hex(s.sig).slice(0, 12)}…</code></td></tr>`).join("")}</table></div>
      <div class="demo-meta">${r === "r1" ? T("撒谎的那个输入，签名承诺了错误的金额，所以无效；诚实的输入 1 却拿到了一个有效签名。恶意软件报告“签名失败，请重试”。", "The input with the lie gets a signature that commits to the wrong amount, so it is invalid — but honest input 1 gets a valid one. The malware reports “signing failed, please try again”.") : T("这一轮换个输入撒谎。输入 0 这次说了实话，于是得到一个有效签名。", "This round the lie moves to the other input. Input 0 is honest this time, so its signature is valid.")}</div>`;
  }
  function mixView() {
    const s0 = signed.r2[0], s1 = signed.r1[1];
    const ok0 = verifyInput(tx, 0, K.in[0].pub, truth[0], s0.sig), ok1 = verifyInput(tx, 1, K.in[1].pub, truth[1], s1.sig);
    const full = { ...tx, inputs: tx.inputs.map((inp, i) => ({ ...inp, witness: [[s0, s1][i].sig, K.in[i].pub] })) };
    const w = B.txWeight(full), fee = truth[0] + truth[1] - outSum;
    return `<div class="kv"><span class="k">${T("输入 0 的签名", "Input 0 signature")}</span><span class="v">${T("取自第 2 轮", "from round 2")} · ${ok0 ? "✓" : "✗"}</span>
      <span class="k">${T("输入 1 的签名", "Input 1 signature")}</span><span class="v">${T("取自第 1 轮", "from round 1")} · ${ok1 ? "✓" : "✗"}</span>
      <span class="k">txid</span><span class="v">${B.txid(full)}</span></div>
      <div class="stat-row"><div class="stat"><div class="k">${T("屏幕上的手续费", "Fee on screen")}</div><div class="v pos">1,045 sat</div></div>
      <div class="stat"><div class="k">${T("真实手续费", "Real fee")}</div><div class="v neg">${fee.toLocaleString()} sat</div><div class="s">${(fee / w.vsize).toFixed(0)} sat/vB · ${w.vsize} vB</div></div>
      <div class="stat"><div class="k">${T("多付", "Overpaid")}</div><div class="v neg">${(fee - 1045).toLocaleString()} sat</div><div class="s">${T("流向打包它的矿工", "goes to whichever miner mines it")}</div></div></div>
      <div class="demo-log"><div class="${ok0 && ok1 ? "bad" : "ok"}">${ok0 && ok1 ? T("两个签名都对真实金额有效：这是一笔完全合法、可以广播的交易。", "Both signatures verify against the true amounts: this is a fully valid, broadcastable transaction.") : "?"}</div></div>`;
  }
  function fixView() {
    return `<div class="demo-log">
      <div class="ok">① ${T("要求完整的前序交易（PSBT 字段 NON_WITNESS_UTXO）：设备自己把它哈希一遍，与输入里的 txid 比对。谎报金额就会改变哈希，当场露馅。", "Require the full previous transaction (PSBT field NON_WITNESS_UTXO): the device hashes it and compares with the txid the input spends. A forged amount changes that hash and is caught on the spot.")}</div>
      <div class="ok">② ${T("Taproot（BIP341）的签名哈希承诺所有输入的金额和锁定脚本：任何一个输入撒谎，所有签名都作废。", "Taproot's sighash (BIP341) commits to the amounts and scripts of all inputs: a lie about any input invalidates every signature.")}</div>
      <div class="ok">③ ${T("对“签名失败，请重试”保持警惕：同一笔付款反复要求签名，本身就是危险信号。", "Be suspicious of “signing failed, please retry”: being asked to sign the same payment again and again is itself a red flag.")}</div></div>`;
  }
  const views = { r1: () => roundView("r1"), r2: () => roundView("r2"), mix: mixView, fix: fixView };
  onSeg(root, "fa", (v) => { $("#fa-body").innerHTML = views[v](); });
  $("#fa-body").innerHTML = views.r1();
}
