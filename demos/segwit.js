// Main demo · segwit — real transaction malleability, on two real transactions.
// Left: block 170's legacy transaction (Satoshi → Hal Finney, 2009). Right: Alice's SegWit payment to Bob.
// Mallory, who knows no private key, (1) replaces the ECDSA value s by n − s, and/or (2) adds an extra push to the scriptSig.
// Every signature is re-verified with real secp256k1 against the real sighash, and every txid / wtxid is recomputed.
import * as B from "./_btc.js";
import { BLOCK170_TX, ALICE_TX } from "./_cast.js";

const N = B.CURVE.n;

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);

  // ---- real data, parsed once ----
  const L = B.parseTx(BLOCK170_TX.hex).tx;
  const prev = B.unhex(BLOCK170_TX.prevScriptHex);
  const zL = B.sighashLegacy(L, 0, prev, 1);                       // the legacy sighash does not cover any scriptSig
  const sigL = B.derDecode(B.parseScript(L.inputs[0].scriptSig)[0].data.slice(0, -1));
  const S = B.parseTx(ALICE_TX.hex).tx;
  const zS = B.unhex(ALICE_TX.sighashes[0]);                        // BIP143 digest of Alice's input 0
  const wS = S.inputs[0].witness;
  const sigS = B.derDecode(wS[0].slice(0, -1));
  const pubS = B.parsePubkey(wS[1]);
  const state = { flip: false, push: false };

  root.innerHTML = `<div class="demo">
    <div class="demo-head">🧪 ${T("交易延展性实验室", "Malleability lab")} <small>${T("两笔真实交易 · 真实 secp256k1 验签 · 真实 txid", "two real transactions · real secp256k1 checks · real txids")}</small></div>
    <div class="demo-meta">${T("你是 Mallory：你没有任何私钥，只能改动别人已经签好的交易字节。", "You are Mallory: you hold no private key and can only edit bytes of a transaction someone else already signed.")}</div>
    <div class="demo-btns">
      <button class="demo-btn" id="sw-flip">🔁 ${T("把签名里的 s 换成 n − s", "Replace the signature's s with n − s")}</button>
      <button class="demo-btn" id="sw-push">➕ ${T("往 scriptSig 前面塞一个 OP_1", "Prepend an OP_1 to the scriptSig")}</button>
      <button class="demo-btn" id="sw-reset">↺ ${T("复原", "Reset")}</button>
    </div>
    <div class="demo-grid">
      <div class="demo-block" id="sw-left"></div>
      <div class="demo-block" id="sw-right"></div>
    </div>
    <div class="demo-log" id="sw-log"></div>
    <p class="demo-tip">${T("先点“换成 n − s”：两边的签名都仍然有效，但只有左边的 txid 变了。再点“塞一个 OP_1”：左边依然有效、txid 又变；右边直接无效，因为原生 SegWit 输入的 scriptSig 必须为空。", "Click “n − s” first: both signatures stay valid, yet only the left txid changes. Then click “prepend an OP_1”: the left stays valid with yet another txid, while the right becomes invalid, because a native SegWit input's scriptSig must be empty.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const lowTag = (s) => (s <= N / 2n ? `<span class="tag ok">low-S</span>` : `<span class="tag hl">high-S</span>`);
  const sigLine = (sig, der) => `<div class="kv">
      <span class="k">r</span><span class="v">${B.short(sig.r.toString(16).padStart(64, "0"), 10)}</span>
      <span class="k">s</span><span class="v ${state.flip ? "hl" : ""}">${B.short(sig.s.toString(16).padStart(64, "0"), 10)} ${lowTag(sig.s)}</span>
      <span class="k">${T("DER 长度", "DER length")}</span><span class="v">${der.length} ${T("字节 + 1 字节 sighash 类型", "bytes + 1 sighash-type byte")}</span>
    </div>`;
  const pill = (ok, yes, no) => `<span class="pill ${ok ? "ok" : "bad"}">${ok ? "✓ " + yes : "✗ " + no}</span>`;

  function render() {
    // ---- legacy (block 170) ----
    const sL = state.flip ? { r: sigL.r, s: N - sigL.s } : sigL;
    const derL = B.derEncode(sL);
    const ssL = B.concat(state.push ? Uint8Array.of(0x51) : new Uint8Array(0), B.pushData(B.concat(derL, Uint8Array.of(1))));
    const txL = { ...L, inputs: [{ ...L.inputs[0], scriptSig: ssL }] };
    const runL = B.runScript(B.concat(ssL, prev), { checkSig: (sg, pk) => B.ecdsaVerify(zL, B.derDecode(sg.slice(0, -1)), B.parsePubkey(pk)) });
    const idL = B.txid(txL), changedL = idL !== BLOCK170_TX.txid;
    $("#sw-left").innerHTML = `<div class="demo-label">📜 ${T("传统交易 · 区块 170（2009）", "Legacy · block 170 (2009)")}</div>
      ${sigLine(sL, derL)}
      <div class="demo-row">${T("签名放在", "Signature lives in")} <b>scriptSig</b> ${pill(runL.ok, T("脚本执行通过", "script passes"), T("脚本失败", "script fails"))}</div>
      <div class="kv"><span class="k">txid</span><span class="v ${changedL ? "hl" : ""}">${B.short(idL, 12)}</span>
        <span class="k">${T("大小", "size")}</span><span class="v">${B.serializeTx(txL, false).length} ${T("字节", "bytes")}</span></div>
      <div class="demo-row">${changedL ? `<span class="pill bad">✗ ${T("txid 变了", "txid changed")}</span>` : `<span class="pill ok">✓ ${T("txid 未变", "txid unchanged")}</span>`}</div>`;

    // ---- SegWit (Alice) ----
    const sS = state.flip ? { r: sigS.r, s: N - sigS.s } : sigS;
    const derS = B.derEncode(sS);
    const txS = { ...S, inputs: S.inputs.map((inp, i) => (i ? inp : { ...inp, scriptSig: state.push ? Uint8Array.of(0x51) : new Uint8Array(0), witness: [B.concat(derS, Uint8Array.of(1)), wS[1]] })) };
    const sigOkS = B.ecdsaVerify(zS, sS, pubS), validS = sigOkS && !state.push;
    const idS = B.txid(txS), widS = B.wtxid(txS), wt = B.txWeight(txS);
    const changedS = idS !== ALICE_TX.txid;
    $("#sw-right").innerHTML = `<div class="demo-label">⚡ ${T("SegWit 交易 · Alice → Bob", "SegWit · Alice → Bob")}</div>
      ${sigLine(sS, derS)}
      <div class="demo-row">${T("签名放在", "Signature lives in")} <b>witness</b> ${pill(validS, T("交易有效", "tx valid"), state.push ? T("无效：scriptSig 必须为空", "invalid: scriptSig must be empty") : T("签名无效", "bad signature"))}</div>
      <div class="kv"><span class="k">txid</span><span class="v ${changedS ? "hl" : ""}">${B.short(idS, 12)}</span>
        <span class="k">wtxid</span><span class="v ${widS !== ALICE_TX.wtxid ? "hl" : ""}">${B.short(widS, 12)}</span>
        <span class="k">${T("重量", "weight")}</span><span class="v">${wt.weight} WU → ${wt.vsize} vB</span></div>
      <div class="demo-row">${changedS ? `<span class="pill bad">✗ ${T("txid 变了（但交易无效，挖不进区块）", "txid changed (but the tx is invalid and can't be mined)")}</span>` : `<span class="pill ok">✓ ${T("txid 未变", "txid unchanged")}</span>`}</div>`;

    // ---- explanation ----
    const lines = [];
    if (!state.flip && !state.push) lines.push(`<span>${T("两笔交易都是原样：签名有效，txid 与区块链上（或 _cast.js 里）的一致。", "Both transactions are untouched: signatures valid, txids match the chain (or _cast.js).")}</span>`);
    if (state.flip) lines.push(`<span class="warn">${T(`s → n − s：椭圆曲线上 R 和 −R 的 x 坐标相同，所以 (r, n − s) 同样满足 ECDSA 验证方程。左边签名从 ${B.derEncode(sigL).length} 字节变成 ${derL.length} 字节（高位为 1 需要补一个 00），整笔交易的字节变了，txid 随之改变；右边签名在 witness 里，不参与 txid 计算，只改变了 wtxid。今天的节点把 high-S 视为“非标准”拒绝转发，但它在共识上仍然有效，矿工可以打包。`, `s → n − s: the points R and −R share the same x-coordinate, so (r, n − s) satisfies the ECDSA equation too. The left signature grows from ${B.derEncode(sigL).length} to ${derL.length} bytes (its top bit is set, so DER adds a 00), the transaction's bytes change and so does its txid; on the right the signature sits in the witness, outside the txid, so only the wtxid moves. Today's nodes refuse to relay high-S as non-standard, but it is still consensus-valid and a miner may include it.`)}</span>`);
    if (state.push) lines.push(`<span class="warn">${T("多塞一个 OP_1：对区块 170 的 P2PK 脚本来说，它只是在栈底多留一个元素，OP_CHECKSIG 照样通过，交易仍然有效，txid 又变了一次。对原生 SegWit 输入，共识规则要求 scriptSig 为空，这一招直接让交易无效。", "An extra OP_1: for block 170's P2PK script it just leaves one more item at the bottom of the stack, OP_CHECKSIG still passes, the tx stays valid and the txid changes again. For a native SegWit input the consensus rules demand an empty scriptSig, so this trick simply makes the transaction invalid.")}</span>`);
    if (changedL) lines.push(`<span class="bad">${T(`后果：如果 Mallory 的版本先被确认，任何引用 ${B.short(BLOCK170_TX.txid, 6)}:0 的预签子交易都指向一笔不存在的交易，作废了。`, `Consequence: if Mallory's version confirms first, any pre-signed child that spends ${B.short(BLOCK170_TX.txid, 6)}:0 points at a transaction that no longer exists, and is void.`)}</span>`);
    if (!changedS || !validS) lines.push(`<span class="ok">${T(`Bob 手里引用 ${B.short(ALICE_TX.txid, 6)}:0 的预签子交易依然有效：能被确认的版本只有一个 txid。`, `A pre-signed child spending ${B.short(ALICE_TX.txid, 6)}:0 stays valid: every version that can confirm has the same txid.`)}</span>`);
    $("#sw-log").innerHTML = lines.join("");
  }
  $("#sw-flip").addEventListener("click", () => { state.flip = !state.flip; render(); });
  $("#sw-push").addEventListener("click", () => { state.push = !state.push; render(); });
  $("#sw-reset").addEventListener("click", () => { state.flip = false; state.push = false; render(); });
  render();
}
