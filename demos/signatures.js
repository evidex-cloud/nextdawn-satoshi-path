// Main demo · signatures — sign Alice's REAL transaction with ECDSA, step by step, and verify it.
// z = the BIP143 sighash of the chosen input (recomputed here and checked against _cast.js), d = Alice's PUBLIC
// teaching key, k = RFC 6979. The final DER signature + sighash byte is compared with the witness in ALICE_TX.
// A tamper panel re-verifies after Mallory edits the transaction, flips a bit, swaps keys, or mirrors s → n − s.
import * as B from "./_btc.js";
import { seg, onSeg, tex, typeset } from "./_viz.js";
import { ALICE_TX, ALICE_UTXOS } from "./_cast.js";

// m/84'/0'/0'/0/0 and m/84'/0'/0'/0/1 of Alice's PUBLIC teaching mnemonic (see _cast.js). Never send real coins to them.
const KEYS = [0x0f66560b9b8b62a6053bc52485b718ced54490217070f108aa511c84b94c16c3n, 0x5f5c3e53c9a8bfa3ffe8342106f23a91f6005dd578d71cbf4c50b2b1b0e52239n];
const N = B.CURVE.n;
const h64 = (v) => v.toString(16).padStart(64, "0");
const sh = (v) => { const s = typeof v === "bigint" ? h64(v) : v; return s.slice(0, 16) + "…" + s.slice(-8); };
const shT = (v) => h64(v).slice(0, 12) + "..."; // ASCII-only snippet for use inside KaTeX texttt

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const { tx } = B.parseTx(ALICE_TX.hex);
  const mallory = B.hash160(B.utf8("Mallory's key"));
  root.innerHTML = `<div class="demo">
    <div class="demo-head">✍️ ${T("给 Alice 的真实交易签名", "Sign Alice's real transaction")} <small>secp256k1 · ECDSA · RFC 6979</small></div>
    <div class="demo-block">${seg("sgi", [["0", T("输入 0：80,000 聪的币", "Input 0: the 80,000-sat coin")], ["1", T("输入 1：45,000 聪的币", "Input 1: the 45,000-sat coin")]], "0")}</div>
    <div class="kv" id="sg-kv"></div>
    <div class="demo-btns"><button type="button" class="demo-btn" id="sg-next">▶ ${T("下一步", "Next step")}</button><button type="button" class="demo-btn" id="sg-all">⏩ ${T("全部签完", "Sign it all")}</button><button type="button" class="demo-btn" id="sg-reset">⟲ ${T("重来", "Reset")}</button></div>
    <div class="stepper" id="sg-steps"></div>
    <div class="demo-block">
      <div class="demo-label">${T("验证（只用公开数据）", "Verify (public data only)")}</div>
      ${seg("sgt", [["none", T("原样", "As signed")], ["amt", T("Mallory 把给 Bob 的钱改成 10,000 聪", "Mallory cuts Bob's payment to 10,000 sats")], ["addr", T("Mallory 把收款人换成自己", "Mallory swaps in an address Mallory controls")], ["bit", T("翻转 s 的 1 个比特", "Flip one bit of s")], ["key", T("用 Alice 另一把公钥验证", "Verify with Alice's other public key")], ["mirror", "(r, n − s)"]], "none")}
      <div id="sg-verify"></div>
    </div>
    <p class="demo-tip">${T("看什么：一步步签完，最后的 DER 字节与链上见证逐字节相同。然后在验证区挑一种篡改：改金额、换地址都会改变签名哈希 z，签名立刻失效；只有 (r, n − s) 仍然有效，这就是 ECDSA 的可延展性，Low-S 规则专门堵它。", "What to notice: step through the signing and the final DER bytes match the on-chain witness exactly. Then pick a tampering in the verify panel: changing the amount or the address changes the sighash z and the signature fails at once. Only (r, n − s) still verifies — ECDSA malleability, which the low-S rule exists to block.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let idx = 0, step = 0, tamper = "none", S = null;

  function compute() {
    const d = KEYS[idx], Q = B.pointMul(d), pub = B.pubkeyBytes(Q);
    const scriptCode = B.p2wpkhScriptCode(B.hash160(pub));
    const zBytes = B.sighashSegwitV0(tx, idx, scriptCode, ALICE_UTXOS[idx].value, B.SIGHASH.ALL).hash;
    const z = B.bytesToBig(zBytes);
    const k = B.rfc6979(d, zBytes);
    const R = B.pointMul(k);
    const r = B.mod(R.x, N);
    const sRaw = B.mod(B.modInv(k, N) * (z + r * d), N);
    const high = sRaw > N / 2n;
    const s = high ? N - sRaw : sRaw;
    const der = B.hex(B.derEncode({ r, s })) + "01";
    const wit = tx.inputs[idx].witness;
    S = { d, Q, pub, scriptCode, zBytes, z, k, R, r, sRaw, high, s, der, witSig: B.hex(wit[0]), witPub: B.hex(wit[1]) };
  }

  function header() {
    $("#sg-kv").innerHTML = `
      <span class="k">${T("签名哈希 z（BIP143）", "Sighash z (BIP143)")}</span><span class="v">${h64(S.z)} ${B.hex(S.zBytes) === ALICE_TX.sighashes[idx] ? `<span class="tag ok">${T("与 _cast.js 一致", "matches _cast.js")}</span>` : `<span class="tag bad">≠</span>`}</span>
      <span class="k">${T("私钥 d（公开的教学钱包！）", "Private key d (public teaching wallet!)")}</span><span class="v">${h64(S.d)}</span>
      <span class="k">${T("公钥 Q = dG", "Public key Q = dG")}</span><span class="v">${B.hex(S.pub)} ${B.hex(S.pub) === S.witPub ? `<span class="tag ok">${T("= 见证里的公钥", "= witness public key")}</span>` : ""}</span>`;
  }

  function steps() {
    const rows = [
      [T("选一次性随机数 k（RFC 6979）", "Pick the one-time k (RFC 6979)"), `k = HMAC-DRBG(d, z) = ${sh(S.k)}`],
      [T("算点 R = k·G", "Compute the point R = k·G"), `R.x = ${sh(S.R.x)}`],
      [T("r = R 的 x 坐标 mod n", "r = R's x-coordinate mod n"), `r = ${h64(S.r)}`],
      [T("s = k⁻¹ (z + r·d) mod n", "s = k⁻¹ (z + r·d) mod n"), `s = ${h64(S.sRaw)}`],
      [T("Low-S：s 必须 ≤ n/2", "Low-S: s must be ≤ n/2"), S.high ? T(`原始 s > n/2，换成 n − s = ${h64(S.s)}`, `raw s > n/2, so replace it with n − s = ${h64(S.s)}`) : T("原始 s 已经 ≤ n/2，不用改", "raw s is already ≤ n/2; keep it")],
      [T("DER 编码 + SIGHASH_ALL 字节 01", "DER-encode + SIGHASH_ALL byte 01"), `${S.der} <br>${T(`共 ${S.der.length / 2} 字节`, `${S.der.length / 2} bytes`)} ${S.der === S.witSig ? `<span class="tag ok">${T("与链上见证逐字节相同", "byte-for-byte identical to the on-chain witness")}</span>` : `<span class="tag bad">≠ witness</span>`}`],
    ];
    $("#sg-steps").innerHTML = rows.map(([t, d], i) => `<div class="step ${i < step ? "done" : i === step ? "active" : ""}"><div class="sn">${i + 1}</div><div><div class="st">${t}</div><div class="sd" style="font-family:var(--mono);word-break:break-all">${i < step ? d : "…"}</div></div></div>`).join("");
  }

  function verify() {
    let z = S.z, Q = S.Q, r = S.r, s = S.s, note = "";
    if (tamper === "amt" || tamper === "addr") {
      const t2 = { ...tx, outputs: tx.outputs.map((o) => ({ ...o })) };
      if (tamper === "amt") { t2.outputs[0].value = 10000; note = T("第一个输出从 100,000 聪改成 10,000 聪，签名哈希变了：", "Output 0 changed from 100,000 to 10,000 sats, so the sighash changes:"); }
      else { t2.outputs[0].script = B.p2wpkhScript(mallory); note = T(`第一个输出的收款人换成 Mallory 的 ${B.segwitAddress(mallory).slice(0, 14)}…，签名哈希变了：`, `Output 0 now pays Mallory's ${B.segwitAddress(mallory).slice(0, 14)}…, so the sighash changes:`); }
      z = B.bytesToBig(B.sighashSegwitV0(t2, idx, S.scriptCode, ALICE_UTXOS[idx].value, B.SIGHASH.ALL).hash);
      note += ` z′ = ${sh(z)}`;
    } else if (tamper === "bit") { s = s ^ (1n << 7n); note = T("s 的最低字节翻转了 1 个比特。", "One bit in the lowest byte of s was flipped."); }
    else if (tamper === "key") { Q = B.pointMul(KEYS[1 - idx]); note = T("换成 Alice 另一枚币的公钥来验证。", "Checking against the public key of Alice's other coin."); }
    else if (tamper === "mirror") { s = N - s; note = T("把 s 换成 n − s（任何人都能做，不需要私钥）。", "s replaced by n − s (anyone can do this without the private key)."); }
    const w = B.modInv(s, N), u1 = B.mod(z * w, N), u2 = B.mod(r * w, N);
    const X = B.pointAddFast(B.pointMul(u1), B.pointMul(u2, Q));
    const ok = X !== null && B.mod(X.x, N) === r;
    const lib = B.ecdsaVerify(B.bigToBytes(z), { r, s }, Q);
    $("#sg-verify").innerHTML = `<div class="demo-out demo-out-sm">
      ${note ? `<div class="demo-meta">${note}</div>` : ""}
      ${tex(`w = s^{-1},\\quad u_1 = z w = \\texttt{${shT(u1)}},\\quad u_2 = r w = \\texttt{${shT(u2)}}`, true)}
      ${tex(`X = u_1 G + u_2 Q,\\qquad X_x \\bmod n = \\texttt{${X ? shT(B.mod(X.x, N)) : "O"}} \\ ${ok ? "=" : "\\ne"}\\ r = \\texttt{${shT(r)}}`, true)}
      <div>${ok ? `<span class="pill ok">✓ ${T("签名有效", "signature valid")}</span>` : `<span class="pill bad">✗ ${T("签名无效", "signature invalid")}</span>`} ${lib === ok ? "" : "(lib mismatch)"}
      ${tamper === "mirror" ? `<span class="demo-meta"> ${T("数学上有效，但 s > n/2，Bitcoin Core 按 Low-S 政策拒绝转发。", "Mathematically valid, but s > n/2, so Bitcoin Core refuses to relay it under the low-S policy.")}</span>` : ""}</div></div>`;
    typeset($("#sg-verify"));
  }

  function all() { compute(); header(); steps(); verify(); }
  onSeg(root, "sgi", (v) => { idx = +v; step = 0; all(); });
  onSeg(root, "sgt", (v) => { tamper = v; verify(); });
  $("#sg-next").addEventListener("click", () => { step = Math.min(6, step + 1); steps(); });
  $("#sg-all").addEventListener("click", () => { step = 6; steps(); });
  $("#sg-reset").addEventListener("click", () => { step = 0; steps(); });
  all();
}
