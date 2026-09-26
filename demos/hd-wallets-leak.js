// Inline demo · hd-wallets-leak — the BIP32 "xpub + one non-hardened child private key ⇒ parent private key" attack,
// performed for real on Alice's public teaching wallet. Mallory starts with only Alice's zpub and ONE leaked child key,
// climbs two levels (k_par = k_i − I_L mod n), then hits the hardened account boundary and stops.
import * as B from "./_btc.js";
import { seg, onSeg, tex, typeset } from "./_viz.js";
import { ALICE } from "./_cast.js";

// child private keys of Alice's PUBLIC teaching wallet (derivable by anyone from _cast.js; each is re-checked below against the zpub)
const LEAKS = {
  "0/0": "0f66560b9b8b62a6053bc52485b718ced54490217070f108aa511c84b94c16c3",
  "0/1": "5f5c3e53c9a8bfa3ffe8342106f23a91f6005dd578d71cbf4c50b2b1b0e52239",
  "1/0": "689b01ad00b5c2df0f448b972b71133352bbb8ae6ad323779ac65c75cf38bc2a",
};
const h = (n) => n.toString(16).padStart(64, "0");
const sh = (s) => s.slice(0, 10) + "…" + s.slice(-6);
const ILof = (parentPub, i) => B.bytesToBig(B.hmacSha512(parentPub.chainCode, B.concat(parentPub.pub, B.u32be(i))).slice(0, 32));

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let leak = "0/0", step = 0;

  root.innerHTML = `<div class="demo">
    <div class="demo-head">🕳️ ${T("xpub + 一把子私钥 ⇒ 父私钥（真实计算）", "xpub + one child private key ⇒ parent private key (computed for real)")}</div>
    <div class="demo-label">${T("Mallory 拿到了 Alice 的 zpub，又拿到了哪一把泄露的子私钥？", "Mallory has Alice's zpub. Which child private key leaked as well?")}</div>
    ${seg("lkpick", [["0/0", "…/0/0"], ["0/1", "…/0/1"], ["1/0", T("…/1/0（找零）", "…/1/0 (change)")]], leak)}
    <div class="demo-btns"><button class="demo-btn" type="button" id="lk-next">▶ ${T("下一步", "Next step")}</button><button class="demo-btn" type="button" id="lk-reset">↺ ${T("重来", "Restart")}</button></div>
    <div class="stepper" id="lk-steps"></div>
    <p class="demo-tip">${T("一路点到底：两次减法就从一把子私钥爬回了账户私钥，Alice 这个账户里的每一枚币都暴露了。但第 5 步爬不上去：账户那一层是硬化的 0'，主密钥和其他账户安然无恙。", "Click to the end: two subtractions climb from one child key back to the account key, exposing every coin in Alice's account. Step 5 cannot climb further: the account level is hardened (0'), so the master key and other accounts stay safe.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const X = B.parseExtendedKey(ALICE.zpub); // Mallory's only public knowledge

  function steps() {
    const [c, i] = leak.split("/").map(Number);
    const kChild = BigInt("0x" + LEAKS[leak]);
    const chainPub = B.ckd(X, c); // public derivation of …/c from the zpub
    const childPub = B.ckd(chainPub, i);
    const leakOk = B.hex(B.pubkeyBytes(B.pointMul(kChild))) === B.hex(childPub.pub);
    const IL1 = ILof(chainPub, i), kChain = B.mod(kChild - IL1, B.CURVE.n);
    const ok1 = B.hex(B.pubkeyBytes(B.pointMul(kChain))) === B.hex(chainPub.pub);
    const IL2 = ILof(X, c), kAcct = B.mod(kChain - IL2, B.CURVE.n);
    const ok2 = B.hex(B.pubkeyBytes(B.pointMul(kAcct))) === B.hex(X.pub);
    const acct = { ...X, priv: kAcct };
    const loot = [["0/0", 80000], ["0/1", 45000], ["1/0", 0]].map(([p, v]) => {
      const [a, b] = p.split("/").map(Number);
      const n = B.ckd(B.ckd(acct, a), b);
      return `…/${p}: <code>${sh(h(n.priv))}</code> → ${B.short(B.p2wpkhAddress(n.pub), 7)}${v ? ` 💸 ${v.toLocaleString("en-US")} sat` : ""}`;
    }).join("<br>");
    return [
      [T("Mallory 手里的两样东西", "What Mallory holds"),
        `zpub (${T("深度", "depth")} ${X.depth}, ${T("父指纹", "parent fp")} ${B.hex(X.parentFingerprint)}) + ${T("子私钥", "child key")} k<sub>…/${leak}</sub> = <code>${sh(LEAKS[leak])}</code> ${leakOk ? `<span class="tag ok">${T("与 zpub 派生出的公钥吻合", "matches the zpub-derived pubkey")}</span>` : "✗"}`],
      [T(`用 zpub 公开地派生出链节点 …/${c}`, `Derive the chain node …/${c} publicly from the zpub`),
        `${T("链码", "chain code")} c = <code>${sh(B.hex(chainPub.chainCode))}</code> · K = <code>${sh(B.hex(chainPub.pub))}</code> · ${T("私钥：未知", "private key: unknown")}`],
      [T(`第一次减法：爬回 …/${c} 的私钥`, `First subtraction: climb back to the key of …/${c}`),
        `${tex(`I_L = \\text{HMAC-SHA512}(c, K \\,\\|\\, ${i})_L`)} = <code>${sh(h(IL1))}</code><br>${tex(`k_{\\text{par}} = (k_i - I_L) \\bmod n`)} = <code>${sh(h(kChain))}</code> ${ok1 ? `<span class="tag ok">✓ k·G = K</span>` : "✗"}`],
      [T("第二次减法：爬回账户私钥 m/84'/0'/0'", "Second subtraction: climb back to the account key m/84'/0'/0'"),
        `${tex(`I_L = \\text{HMAC-SHA512}(c_{\\text{acct}}, K_{\\text{acct}} \\,\\|\\, ${c})_L`)} = <code>${sh(h(IL2))}</code><br>k<sub>acct</sub> = <code>${sh(h(kAcct))}</code> ${ok2 ? `<span class="tag ok">✓ ${T("与 zpub 里的公钥吻合", "matches the zpub's public key")}</span>` : "✗"}<br>${T("现在整个账户的每一把私钥都能算出来：", "Now every private key in the account can be computed:")}<br>${loot}`],
      [T("再往上爬一层？", "Climb one more level?"),
        `<span class="tag bad">✗ ${T("走不通", "blocked")}</span> ${T("账户序号是 0'（硬化）。它的 I_L 来自 HMAC(c_上一层, 0x00 ‖ k_上一层 ‖ 0x80000000)：要先知道上一层的私钥才能算，而 zpub 里连上一层的公钥和链码都没有，只有 4 字节指纹。主密钥、其他账户（1'、2'…）和其他用途（44'、86'）都安全。", "The account index is 0' (hardened). Its I_L comes from HMAC(c_above, 0x00 ‖ k_above ‖ 0x80000000): you need the parent's private key first, and the zpub does not even contain the parent's public key or chain code, only its 4-byte fingerprint. The master key, other accounts (1', 2', …) and other purposes (44', 86') stay safe.")}`],
    ];
  }
  function render() {
    const S = steps();
    $("#lk-steps").innerHTML = S.map(([t, d], k) => `<div class="step ${k < step ? "done" : k === step ? "active" : ""}"><div class="sn">${k + 1}</div><div><div class="st">${t}</div>${k <= step ? `<div class="sd">${d}</div>` : ""}</div></div>`).join("");
    $("#lk-next").disabled = step >= S.length - 1;
    typeset($("#lk-steps"));
  }
  onSeg(root, "lkpick", (v) => { leak = v; step = 0; render(); });
  $("#lk-next").addEventListener("click", () => { step = Math.min(step + 1, 4); render(); });
  $("#lk-reset").addEventListener("click", () => { step = 0; render(); });
  render();
}
