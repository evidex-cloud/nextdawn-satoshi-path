// Inline demo · signatures-nonce-reuse — recover a REAL secp256k1 private key from two signatures with the same k.
// Story: Alice fee-bumps the payment (RBF): the replacement pays 2,090 sats instead of 1,045 (change 22,910).
// Input 0 is signed twice with the same key. A buggy wallet reuses k; an RFC 6979 wallet doesn't.
// The attack uses only public data (z₁, z₂, r, s₁, s₂); because of low-S normalization it tries both signs of each s.
import * as B from "./_btc.js";
import { seg, onSeg, tex, typeset } from "./_viz.js";
import { ALICE_TX, ALICE_UTXOS, ALICE } from "./_cast.js";

const N = B.CURVE.n;
const D0 = 0x0f66560b9b8b62a6053bc52485b718ced54490217070f108aa511c84b94c16c3n; // Alice's PUBLIC teaching key m/84'/0'/0'/0/0
const h64 = (v) => v.toString(16).padStart(64, "0");
const sh = (v) => h64(v).slice(0, 14) + "…" + h64(v).slice(-6);
const shT = (v) => h64(v).slice(0, 10) + "...";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const { tx } = B.parseTx(ALICE_TX.hex);
  const Q = B.pointMul(D0), pub = B.pubkeyBytes(Q);
  const scriptCode = B.p2wpkhScriptCode(B.hash160(pub));
  const tx2 = { ...tx, outputs: tx.outputs.map((o, i) => ({ ...o, value: i === 1 ? o.value - 1045 : o.value })) };
  const z1b = B.sighashSegwitV0(tx, 0, scriptCode, ALICE_UTXOS[0].value, 1).hash;
  const z2b = B.sighashSegwitV0(tx2, 0, scriptCode, ALICE_UTXOS[0].value, 1).hash;
  const z1 = B.bytesToBig(z1b), z2 = B.bytesToBig(z2b);
  const STUCK_K = B.mod(B.bytesToBig(B.sha256(B.utf8("Satoshi Path · a broken random number generator"))), N);

  root.innerHTML = `<div class="demo">
    <div class="demo-head">🧨 ${T("重复使用 k：两份签名，算出私钥", "Reused k: two signatures, one stolen key")} <small>${T("真实 secp256k1，只用公开数据", "real secp256k1, public data only")}</small></div>
    <div class="demo-meta">${T("故事：付款卡在交易池里，Alice 用 RBF 把手续费从 1,045 聪提到 2,090 聪（找零改成 22,910 聪），于是同一个输入要用同一把私钥再签一次。", "The story: Alice's payment is stuck, so Alice uses RBF to raise the fee from 1,045 to 2,090 sats (change becomes 22,910 sats). The same input must now be signed again with the same private key.")}</div>
    <div class="demo-block">${seg("nrw", [["bug", T("有缺陷的钱包：k 卡住不变", "Buggy wallet: k is stuck")], ["good", T("正常钱包：RFC 6979", "Healthy wallet: RFC 6979")]], "bug")}</div>
    <div class="kv" id="nr-sigs"></div>
    <div class="demo-btns"><button type="button" class="demo-btn" id="nr-go">🕵️ ${T("以 Mallory 的身份发动攻击", "Attack as Mallory")}</button></div>
    <div class="demo-log" id="nr-log"></div>
    <p class="demo-tip">${T("看什么：有缺陷的钱包两次签名的 r 完全相同，Mallory 只用链上看得到的数，几毫秒就算出 d，并验证 d·G 正是 Alice 的公钥。换成 RFC 6979 钱包，两个 r 不同，同样的公式只算出一堆没用的数。", "What to notice: with the buggy wallet both signatures share the same r, and Mallory, using only numbers visible on chain, computes d in milliseconds and confirms that d·G is Alice's public key. Switch to the RFC 6979 wallet: the r values differ and the same formula yields garbage.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let mode = "bug", sig1, sig2;

  function sign() {
    const opt = mode === "bug" ? { k: STUCK_K } : {};
    sig1 = B.ecdsaSign(z1b, D0, opt);
    sig2 = B.ecdsaSign(z2b, D0, opt);
    const same = sig1.r === sig2.r;
    $("#nr-sigs").innerHTML = `
      <span class="k">z₁ ${T("（原交易）", "(original tx)")}</span><span class="v">${sh(z1)}</span>
      <span class="k">z₂ ${T("（RBF 替换交易）", "(RBF replacement)")}</span><span class="v">${sh(z2)}</span>
      <span class="k">${T("签名 1", "Signature 1")}</span><span class="v">r = <b>${sh(sig1.r)}</b><br>s₁ = ${sh(sig1.s)}</span>
      <span class="k">${T("签名 2", "Signature 2")}</span><span class="v">r = <b>${sh(sig2.r)}</b><br>s₂ = ${sh(sig2.s)}</span>
      <span class="k">r₁ = r₂ ?</span><span class="v ${same ? "hl" : ""}">${same ? T("相同！同一个 k 被用了两次", "identical! the same k was used twice") : T("不同", "different")}</span>`;
    $("#nr-log").innerHTML = `<div class="demo-meta">${T("点上面的按钮开始。", "Press the button above to start.")}</div>`;
  }

  function attack() {
    const t0 = performance.now();
    const r = sig1.r, s1 = sig1.s, s2 = sig2.s;
    const lines = [];
    lines.push(`<div>① ${T("从链上抄下 z₁、z₂、r、s₁、s₂，全部是公开数据。", "Copy z₁, z₂, r, s₁, s₂ from the chain — all public.")}</div>`);
    // low-S may have flipped either s, so try the four sign combinations
    let found = null;
    for (const a of [1n, -1n]) for (const b of [1n, -1n]) {
      if (found) break;
      const den = B.mod(a * s1 - b * s2, N);
      if (den === 0n) continue;
      const k = B.mod((z1 - z2) * B.modInv(den, N), N);
      const d = B.mod((a * s1 * k - z1) * B.modInv(r, N), N);
      if (d !== 0n && B.hex(B.pubkeyBytes(B.pointMul(d))) === B.hex(pub)) found = { a, b, k, d };
    }
    const k0 = B.mod((z1 - z2) * B.modInv(B.mod(s1 - s2, N) || 1n, N), N), d0 = B.mod((s1 * k0 - z1) * B.modInv(r, N), N);
    const show = found || { a: 1n, b: 1n, k: k0, d: d0 };
    lines.push(`<div>② ${tex(`k = \\frac{z_1 - z_2}{${show.a < 0n ? "-" : ""}s_1 ${show.b < 0n ? "+" : "-"} s_2} \\bmod n = \\texttt{${shT(show.k)}}`)} ${T("（Low-S 可能把某个 s 换成了 n − s，所以要试正负号的组合）", "(low-S may have replaced an s by n − s, so the sign combinations are tried)")}</div>`);
    lines.push(`<div>③ ${tex(`d = \\frac{s_1 k - z_1}{r} \\bmod n = \\texttt{${shT(show.d)}}`)}</div>`);
    const ms = (performance.now() - t0).toFixed(1);
    if (found) {
      lines.push(`<div class="bad">④ ${T(`d·G 正好等于 Alice 的公钥 ${B.hex(pub).slice(0, 16)}…。私钥到手（用时 ${ms} ms）：`, `d·G equals Alice's public key ${B.hex(pub).slice(0, 16)}… — private key recovered in ${ms} ms:`)}<br><code>${h64(found.d)}</code></div>`);
      lines.push(`<div class="bad">${T(`现在 Mallory 可以替 ${ALICE.receive[0].slice(0, 12)}… 签任何交易，这个地址上的每一枚币都不再属于 Alice。`, `Mallory can now sign anything for ${ALICE.receive[0].slice(0, 12)}…; every coin at that address is no longer Alice's.`)}</div>`);
    } else {
      lines.push(`<div class="ok">④ ${T(`算出来的 d 乘以 G 不等于 Alice 的公钥：r₁ ≠ r₂，两个方程里的 k 不同，公式失效。私钥安全（用时 ${ms} ms）。`, `The computed d times G is not Alice's public key: r₁ ≠ r₂, the two equations have different k, and the formula fails. The key is safe (${ms} ms).`)}</div>`);
    }
    $("#nr-log").innerHTML = lines.join("");
    typeset($("#nr-log"));
  }
  onSeg(root, "nrw", (v) => { mode = v; sign(); });
  $("#nr-go").addEventListener("click", attack);
  sign();
}
