// Main demo · schnorr — a real BIP340 signature, step by step.
// Every intermediate value (even-Y key, nonce, R, challenge e, s) is computed here exactly as BIP340 specifies,
// cross-checked against _btc.js schnorrSign / schnorrVerify (which pass the official test vectors).
// Extras: tamper test, ECDSA size comparison, and the nonce-reuse key recovery d = (s1 − s2)/(e1 − e2).
import * as B from "./_btc.js";
import { seg, onSeg, tex, typeset } from "./_viz.js";

const N = B.CURVE.n;
const VEC = { // BIP340 test vector #1
  d: 0xb7e151628aed2a6abf7158809cf4f3c762e7160f38b4da56a784d9045190cfefn,
  m: "243f6a8885a308d313198a2e03707344a4093822299f31d0082efa98ec4e6c89",
  aux: "0000000000000000000000000000000000000000000000000000000000000001",
  sig: "6896bd60eeae296db48a229ff71dfe071bde413e6d43f917dc8dcf8c78de33418906d11ac976abccb20b091292bff4ea897efcb639ea871cfa95f6de339e4b0a",
};
const TEACH_D = B.bytesToBig(B.sha256(B.utf8("Alice teaching key (public, never use for real coins)")));

function signSteps(d0, m, aux, kForced = null) {
  const P0 = B.pointMul(d0);
  const d = B.hasEvenY(P0) ? d0 : N - d0;
  const P = B.hasEvenY(P0) ? P0 : B.pointNeg(P0);
  let k0 = kForced;
  if (k0 == null) {
    const ha = B.taggedHash("BIP0340/aux", aux);
    const t = B.bigToBytes(d).map((x, i) => x ^ ha[i]);
    k0 = B.mod(B.bytesToBig(B.taggedHash("BIP0340/nonce", t, B.xonly(P), m)), N);
  }
  const R0 = B.pointMul(k0);
  const k = B.hasEvenY(R0) ? k0 : N - k0;
  const R = B.hasEvenY(R0) ? R0 : B.pointNeg(R0);
  const e = B.mod(B.bytesToBig(B.taggedHash("BIP0340/challenge", B.xonly(R), B.xonly(P), m)), N);
  const s = B.mod(k + e * d, N);
  return { d0, d, P0, P, k0, k, R, e, s, sig: B.concat(B.xonly(R), B.bigToBytes(s)), flippedKey: d !== d0, flippedNonce: k !== k0 };
}

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">✍️ ${T("BIP340 Schnorr 签名，一步一步", "A BIP340 Schnorr signature, step by step")} <small>${T("真实 secp256k1 运算", "real secp256k1 arithmetic")}</small></div>
    <div class="demo-block">${seg("sc-mode", [["vec", T("BIP340 官方测试向量 #1", "Official BIP340 test vector #1")], ["own", T("自己写一条消息", "Your own message")]], "vec")}</div>
    <div class="demo-block" id="sc-own">
      <label class="demo-label" for="sc-msg">${T("消息（签名对象是它的 SHA-256）", "Message (we sign its SHA-256)")}</label>
      <input class="demo-inp" id="sc-msg" value="${T("Alice 付给 Bob 100,000 聪买相机", "Alice pays Bob 100,000 sats for a camera")}">
      <div class="demo-btns"><button class="demo-btn" id="sc-newkey">🎲 ${T("换一把随机私钥", "New random private key")}</button></div>
    </div>
    <div id="sc-steps"></div>
    <div class="demo-btns">
      <button class="demo-btn" id="sc-tamper">🧨 ${T("验证时把消息改掉 1 个比特", "Verify against a message with 1 bit flipped")}</button>
      <button class="demo-btn" id="sc-reuse">♻️ ${T("演示：同一个 nonce 用两次", "Show: reusing a nonce twice")}</button>
    </div>
    <div class="demo-log" id="sc-log"></div>
    <p class="demo-tip">${T("选“官方测试向量”：这里一步步算出的 64 字节签名与 BIP340 文本里的逐字节相同。再点“nonce 用两次”：两个签名各自都有效，但把它们相减，私钥就直接掉出来了——线性是 Schnorr 的超能力，也是它最锋利的刀刃。", "Pick the official test vector: the 64-byte signature computed step by step here matches the BIP340 text byte for byte. Then click “reusing a nonce”: each signature is valid on its own, but subtract one from the other and the private key falls out — linearity is Schnorr's superpower and its sharpest edge.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let mode = "vec", dOwn = TEACH_D, tamper = false, cur = null;
  const hx = (v) => B.short(v.toString(16).padStart(64, "0"), 10);

  onSeg(root, "sc-mode", (v) => { mode = v; tamper = false; render(); });
  $("#sc-msg").addEventListener("input", () => { tamper = false; render(); });
  $("#sc-newkey").addEventListener("click", () => { dOwn = B.randomPrivkey(); tamper = false; render(); });
  $("#sc-tamper").addEventListener("click", () => { tamper = !tamper; verify(); });
  $("#sc-reuse").addEventListener("click", reuse);

  function inputs() {
    if (mode === "vec") return { d0: VEC.d, m: B.unhex(VEC.m), aux: B.unhex(VEC.aux) };
    return { d0: dOwn, m: B.sha256(B.utf8($("#sc-msg").value)), aux: new Uint8Array(32) };
  }

  function render() {
    $("#sc-own").style.display = mode === "own" ? "" : "none";
    const { d0, m, aux } = inputs();
    const st = signSteps(d0, m, aux);
    const lib = B.hex(B.schnorrSign(m, d0, aux));
    cur = { ...st, m };
    const official = mode === "vec" ? (B.hex(st.sig) === VEC.sig ? `<span class="pill ok">✓ ${T("与 BIP340 官方签名逐字节一致", "matches the official BIP340 signature byte for byte")}</span>` : `<span class="pill bad">✗ mismatch</span>`) : "";
    $("#sc-steps").innerHTML = `<div class="kv">
        <span class="k">① ${T("私钥 d", "private key d")}</span><span class="v">${hx(st.d0)}</span>
        <span class="k">${T("公钥 P = d·G", "public key P = d·G")}</span><span class="v">x = ${hx(st.P.x)} ${st.flippedKey ? `<span class="tag hl">${T("原 Y 为奇数 → 改用 n − d", "Y was odd → use n − d")}</span>` : `<span class="tag ok">${T("Y 为偶数", "even Y")}</span>`}</span>
        <span class="k">② ${T("nonce k（由带标签哈希确定性地导出）", "nonce k (derived by tagged hashes)")}</span><span class="v">${hx(st.k)} ${st.flippedNonce ? `<span class="tag hl">${T("R 的 Y 为奇数 → 改用 n − k", "R had odd Y → use n − k")}</span>` : ""}</span>
        <span class="k">R = k·G</span><span class="v">x = ${hx(st.R.x)}</span>
        <span class="k">③ ${T("挑战 e", "challenge e")}</span><span class="v">${hx(st.e)}</span>
        <span class="k">④ s = k + e·d mod n</span><span class="v hl">${hx(st.s)}</span>
        <span class="k">${T("签名 (Rₓ, s)", "signature (Rₓ, s)")}</span><span class="v">${B.short(B.hex(st.sig), 16)} · 64 ${T("字节", "bytes")}</span>
      </div>
      ${tex(`e = \\Hash_{\\text{BIP0340/challenge}}(R_x \\,\\|\\, P_x \\,\\|\\, m) \\bmod n, \\qquad s = k + e\\,d \\bmod n`, true)}
      <div class="demo-row">${official} ${lib === B.hex(st.sig) ? `<span class="tag ok">${T("与引擎 schnorrSign 结果一致", "agrees with the engine's schnorrSign")}</span>` : `<span class="tag bad">engine mismatch</span>`}</div>`;
    typeset($("#sc-steps"));
    verify();
  }

  function verify() {
    const st = cur;
    const m = tamper ? Uint8Array.from(st.m, (x, i) => (i === 31 ? x ^ 1 : x)) : st.m;
    const e = B.mod(B.bytesToBig(B.taggedHash("BIP0340/challenge", B.xonly(st.R), B.xonly(st.P), m)), N);
    const left = B.pointMul(st.s), right = B.pointAddFast(st.R, B.pointMul(e, st.P));
    const ok = B.schnorrVerify(m, B.xonly(st.P), st.sig);
    const ecdsa = B.derEncode(B.ecdsaSign(st.m, st.d0));
    $("#sc-log").innerHTML = `
      <span>${T("验证者只知道 P、m 和签名 (Rₓ, s)，检查", "The verifier knows only P, m and the signature (Rₓ, s), and checks")} ${tex("s\\cdot G \\stackrel{?}{=} R + e\\cdot P")}</span>
      <span>${T("左边", "left")} s·G: x = ${hx(left.x)}</span>
      <span>${T("右边", "right")} R + e·P: x = ${hx(right.x)} ${tamper ? `(${T("用被改过 1 比特的消息重新算 e", "e recomputed from the message with one bit flipped")})` : ""}</span>
      <span class="${ok ? "ok" : "bad"}">${ok ? "✓ " + T("两边是同一个点：签名有效（schnorrVerify = true）", "same point on both sides: valid (schnorrVerify = true)") : "✗ " + T("两边不是同一个点：签名无效（schnorrVerify = false）", "different points: invalid (schnorrVerify = false)")}</span>
      <span>${T(`对比：同一把钥匙、同一条消息的 ECDSA 签名 DER 编码为 ${ecdsa.length} 字节（长度随 r、s 的高位浮动在 70–72 左右）；Schnorr 永远是 64 字节。`, `For comparison, an ECDSA signature by the same key on the same message is ${ecdsa.length} bytes in DER (it floats around 70–72 depending on the top bits of r and s); Schnorr is always 64 bytes.`)}</span>`;
    typeset($("#sc-log"));
  }

  function reuse() {
    const { d0, m } = inputs();
    const k = B.mod(B.bytesToBig(B.sha256(B.utf8("a lazy fixed nonce"))), N);
    const m2 = B.sha256(B.utf8(T("Alice 付给 Carol 5,000 聪", "Alice pays Carol 5,000 sats")));
    const a = signSteps(d0, m, null, k), b = signSteps(d0, m2, null, k);
    const va = B.schnorrVerify(m, B.xonly(a.P), a.sig), vb = B.schnorrVerify(m2, B.xonly(b.P), b.sig);
    const dRec = B.mod((a.s - b.s) * B.modInv(a.e - b.e, N), N);
    const hit = dRec === a.d;
    $("#sc-log").innerHTML = `
      <span>${T("同一把私钥、同一个 k，签了两条不同的消息：", "Same private key, same k, two different messages:")}</span>
      <span>${tex("s_1 = k + e_1 d, \\quad s_2 = k + e_2 d")} → ${T("签名 1", "sig 1")} ${va ? "✓" : "✗"}, ${T("签名 2", "sig 2")} ${vb ? "✓" : "✗"} ${T("（两个都是合法签名，而且 R 相同，一眼可见）", "(both are valid signatures, and they share the same R, which anyone can spot)")}</span>
      <span>${tex("d = \\dfrac{s_1 - s_2}{e_1 - e_2} \\bmod n")} = ${hx(dRec)}</span>
      <span class="${hit ? "bad" : "ok"}">${hit ? "✗ " + T("恢复出的正是私钥 d。任何看到这两个签名的人现在都能花这把钥匙的币。", "That is exactly the private key d. Anyone who saw both signatures can now spend this key's coins.") : T("恢复失败", "recovery failed")}</span>
      <span>${T("BIP340 的 nonce 由私钥、消息和随机辅助数据一起哈希得到，正是为了让这种事不会发生。", "BIP340 derives the nonce by hashing the private key, the message and random auxiliary data together precisely so that this never happens.")}</span>`;
    typeset($("#sc-log"));
  }
  render();
}
