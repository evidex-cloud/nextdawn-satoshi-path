// Inline demo · schnorr-aggregate — two keys, one Schnorr signature; the rogue-key attack; the MuSig fix.
// TEACHING VERSION: one nonce per signer, run sequentially. Real MuSig2 (BIP327) uses two nonces per signer and its own
// hashing conventions. Every final signature here is checked by the real BIP340 verifier (schnorrVerify).
import * as B from "./_btc.js";
import { seg, onSeg, tex, typeset } from "./_viz.js";

const N = B.CURVE.n;
const key = (label) => B.mod(B.bytesToBig(B.sha256(B.utf8(label))), N);
const challenge = (R, P, m) => B.mod(B.bytesToBig(B.taggedHash("BIP0340/challenge", B.xonly(R), B.xonly(P), m)), N);

// cooperative signing for aggregate key P = Σ c_i·P_i ; parties = [{d, k}], coeffs = [c_i]
function jointSign(parties, coeffs, m) {
  let P = null, R = null;
  parties.forEach((p, i) => { P = B.pointAddFast(P, B.pointMul(B.mod(coeffs[i] * p.d, N))); R = B.pointAddFast(R, B.pointMul(p.k)); });
  const gP = B.hasEvenY(P) ? 1n : N - 1n, gR = B.hasEvenY(R) ? 1n : N - 1n; // BIP340's even-Y convention, applied to the sums
  const e = challenge(R, P, m);
  const parts = parties.map((p, i) => B.mod(gR * p.k + e * gP * coeffs[i] * p.d, N));
  const s = parts.reduce((a, b) => B.mod(a + b, N), 0n);
  const sig = B.concat(B.xonly(R), B.bigToBytes(s));
  return { P, R, e, parts, sig, ok: B.schnorrVerify(m, B.xonly(P), sig) };
}

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const m = B.sha256(B.utf8("Alice and Bob's joint coin pays 100,000 sats"));
  const A = { d: key("Alice teaching key (public)"), k: key("Alice nonce") };
  const Bb = { d: key("Bob teaching key (public)"), k: key("Bob nonce") };
  const x = key("Mallory's secret");
  const PA = B.pointMul(A.d), PB = B.pointMul(Bb.d), X = B.pointMul(x);
  const PM = B.pointAddFast(X, B.pointNeg(PA));                       // Mallory's rogue key: X − P_A
  const L = (pks) => B.taggedHash("KeyAgg list", ...pks.map((p) => B.pubkeyBytes(p)));
  const coef = (Lh, p) => B.mod(B.bytesToBig(B.taggedHash("KeyAgg coefficient", Lh, B.pubkeyBytes(p))), N);
  const hx = (v) => B.short(v.toString(16).padStart(64, "0"), 8);

  root.innerHTML = `<div class="demo">
    <div class="demo-head">🤝 ${T("两把钥匙，一个签名", "Two keys, one signature")} <small>${T("教学版（单 nonce），最后都用真实 BIP340 验证", "teaching version (single nonce), each result checked by real BIP340")}</small></div>
    ${seg("sa-mode", [["naive", T("① 直接相加", "① Just add the keys")], ["rogue", T("② Mallory 的恶意密钥", "② Mallory's rogue key")], ["musig", T("③ MuSig 系数", "③ MuSig coefficients")]], "naive")}
    <div id="sa-out" style="margin-top:12px"></div>
    <p class="demo-tip">${T("依次点 ①②③。① 看上去很美：两个人合签出一个普通签名；② 里 Mallory 只是“晚一步公布公钥”，就能独自替“两个人的钱”签名；③ 给每把公钥乘上一个依赖全体公钥的系数，同样的把戏立刻失效。", "Click ① ② ③ in order. ① looks lovely: two people co-sign one ordinary signature. In ② Mallory merely announces a key after seeing Alice's, and can sign alone for the “joint” coin. ③ multiplies every key by a coefficient that depends on all the keys, and the same trick stops working.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  onSeg(root, "sa-mode", render);

  function render(mode) {
    let html = "";
    if (mode === "naive") {
      const r = jointSign([A, Bb], [1n, 1n], m);
      html = `${tex("P = P_A + P_B, \\quad R = R_A + R_B, \\quad s = s_A + s_B", true)}
        <div class="kv"><span class="k">P_A</span><span class="v">${hx(PA.x)}</span><span class="k">P_B</span><span class="v">${hx(PB.x)}</span>
        <span class="k">${T("聚合公钥 P", "aggregate key P")}</span><span class="v hl">${hx(r.P.x)}</span>
        <span class="k">${T("Alice 的部分签名 s_A", "Alice's partial s_A")}</span><span class="v">${hx(r.parts[0])}</span>
        <span class="k">${T("Bob 的部分签名 s_B", "Bob's partial s_B")}</span><span class="v">${hx(r.parts[1])}</span></div>
        <div class="demo-log"><span class="${r.ok ? "ok" : "bad"}">${r.ok ? "✓" : "✗"} ${T("schnorrVerify(P, m, (Rₓ, s_A + s_B)) =", "schnorrVerify(P, m, (Rₓ, s_A + s_B)) =")} ${r.ok}</span>
        <span>${T("链上看到的只是一把 32 字节公钥和一个 64 字节签名，看不出背后是两个人。", "On chain there is just one 32-byte key and one 64-byte signature; nobody can tell two people stood behind it.")}</span>
        <span class="warn">${T("问题：P 是两把公钥的简单和。如果其中一方能在看到对方公钥之后再选自己的公钥呢？点 ②。", "The catch: P is a plain sum. What if one party chooses its key after seeing the other's? Click ②.")}</span></div>`;
    } else if (mode === "rogue") {
      const agg = B.pointAddFast(PA, PM);
      const sig = B.schnorrSign(m, x, new Uint8Array(32));
      const ok = B.schnorrVerify(m, B.xonly(agg), sig);
      html = `${tex("P_M = X - P_A \\;\\Rightarrow\\; P_A + P_M = X = x\\cdot G", true)}
        <div class="kv"><span class="k">${T("Alice 先公布 P_A", "Alice announces P_A")}</span><span class="v">${hx(PA.x)}</span>
        <span class="k">${T("Mallory 选秘密 x，公布 P_M = X − P_A", "Mallory picks secret x, announces P_M = X − P_A")}</span><span class="v">${hx(PM.x)}</span>
        <span class="k">${T("“联合”公钥 P_A + P_M", "“joint” key P_A + P_M")}</span><span class="v hl">${hx(agg.x)}</span>
        <span class="k">X = x·G</span><span class="v">${hx(X.x)} ${agg.x === X.x ? `<span class="tag bad">${T("完全相同", "identical")}</span>` : ""}</span></div>
        <div class="demo-log"><span class="${ok ? "bad" : "ok"}">${ok ? "✗" : "✓"} ${T("Mallory 只用自己的 x 签名，schnorrVerify(P_A + P_M, m, sig) =", "Mallory signs with x alone; schnorrVerify(P_A + P_M, m, sig) =")} ${ok}</span>
        <span>${T("Alice 从头到尾没有签任何东西，“两人共管”的币却被 Mallory 一个人签走了。Mallory 自己也不知道 P_M 对应的私钥，但根本不需要。", "Alice never signed anything, yet Mallory alone moved the “jointly controlled” coin. Mallory doesn't even know the private key of P_M, and doesn't need to.")}</span></div>`;
    } else {
      const Lh = L([PA, PB]), c = [coef(Lh, PA), coef(Lh, PB)];
      const r = jointSign([A, Bb], c, m);
      const Lr = L([PA, PM]), aA = coef(Lr, PA), aM = coef(Lr, PM);
      const aggR = B.pointAddFast(B.pointMul(aA, PA), B.pointMul(aM, PM));
      const okR = B.schnorrVerify(m, B.xonly(aggR), B.schnorrSign(m, x, new Uint8Array(32)));
      html = `${tex("a_i = \\Hash(L, P_i), \\quad L = \\Hash(P_1 \\,\\|\\, P_2), \\quad P = a_1 P_1 + a_2 P_2, \\quad s_i = k_i + e\\,a_i d_i", true)}
        <div class="kv"><span class="k">a_A</span><span class="v">${hx(c[0])}</span><span class="k">a_B</span><span class="v">${hx(c[1])}</span>
        <span class="k">${T("聚合公钥 P", "aggregate key P")}</span><span class="v hl">${hx(r.P.x)}</span></div>
        <div class="demo-log"><span class="${r.ok ? "ok" : "bad"}">${r.ok ? "✓" : "✗"} ${T("Alice 与 Bob 合作签名：schnorrVerify =", "Alice and Bob co-sign: schnorrVerify =")} ${r.ok}</span>
        <span>${T("Mallory 重演 ② 的把戏：公布 P_M = X − P_A。现在聚合公钥是", "Mallory replays trick ②, announcing P_M = X − P_A. The aggregate is now")} a_A·P_A + a_M·P_M = ${hx(aggR.x)} ${aggR.x === X.x ? "" : `<span class="tag ok">≠ X</span>`}</span>
        <span class="${okR ? "bad" : "ok"}">${okR ? "✗" : "✓"} ${T("Mallory 用 x 单独签名：schnorrVerify =", "Mallory signs alone with x: schnorrVerify =")} ${okR}</span>
        <span>${T("系数 a_M 取决于 P_M 本身，Mallory 每换一次 P_M，系数就跟着变，没法把 Alice 的公钥“抵消”掉。", "The coefficient a_M depends on P_M itself: every time Mallory changes P_M the coefficient changes too, so Alice's key can no longer be cancelled out.")}</span>
        <span>${T("注意：这是教学版。真实的 MuSig2（BIP327）每人用两个 nonce，才能安全地同时进行多个签名会话。", "Note: teaching version. Real MuSig2 (BIP327) gives each signer two nonces so that many signing sessions can safely run at once.")}</span></div>`;
    }
    $("#sa-out").innerHTML = html;
    typeset($("#sa-out"));
  }
  render("naive");
}
