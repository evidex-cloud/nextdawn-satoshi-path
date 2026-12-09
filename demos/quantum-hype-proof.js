// Inline demo · quantum-hype-proof — "Prove it": a key-recovery claim is cheap to check.
// Real BIP340 Schnorr signatures (_btc.js) over a fresh challenge (_quantum.js challengeHash / checkBreakProof, tested).
// The "target key" stands in for an old P2PK coin whose public key everyone can see.
import * as B from "./_btc.js";
import { esc } from "./_viz.js";
import { challengeHash, checkBreakProof } from "./_quantum.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  // the target key: the demo plays its rightful owner, so it can produce one honest signature
  const d = B.mod(B.bytesToBig(B.sha256("satoshi-path · quantum-hype-proof · target")), B.CURVE.n);
  const other = B.mod(d * 7n + 3n, B.CURVE.n);
  const pk = B.xonly(B.pointMul(d));
  root.innerHTML = `<div class="demo">
    <div class="demo-head">✍️ ${T("拿出证明：签一条新消息", "Prove it: sign a fresh message")} <small>${T("真实的 BIP340 签名", "real BIP340 signatures")}</small></div>
    <div class="kv">
      <span class="k">${T("目标公钥（相当于一枚古老 P2PK 币的公钥，人人可见）", "Target public key (like an old P2PK coin's key, visible to all)")}</span><span class="v hl">${B.hex(pk)}</span>
      <span class="k">${T("验证者出的新题目", "The verifier's fresh challenge")}</span><span class="v" id="qp-ch"></span>
    </div>
    <div class="demo-btns" style="margin:8px 0">
      <button class="demo-btn" id="qp-new">${T("换一道新题目", "New challenge")}</button>
      <button class="demo-btn" data-who="owner">${T("真正掌握私钥的人来签", "Someone who really has the key signs")}</button>
      <button class="demo-btn" data-who="shot">${T("吹牛者贴一张“截图”", "A boaster posts a “screenshot”")}</button>
      <button class="demo-btn" data-who="replay">${T("吹牛者重放旧签名", "A boaster replays an old signature")}</button>
      <button class="demo-btn" data-who="wrongkey">${T("吹牛者用别的私钥签", "A boaster signs with another key")}</button>
    </div>
    <div id="qp-log"></div>
    <p class="demo-tip">${T("先让“真正掌握私钥的人”签一次，再点“换一道新题目”，然后试“重放旧签名”：旧签名对新题目无效。验证只要几毫秒、不需要信任任何人——所以“AI 破解了比特币私钥”的说法，只要拿不出这样一条签名，就不必当真。", "Let the real key holder sign once, press “New challenge”, then try “replays an old signature”: an old signature fails on a new challenge. Checking takes milliseconds and trusts no one — so an “AI cracked Bitcoin keys” claim that can't produce such a signature need not be taken seriously.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let challenge = "", lastOwnerSig = null, prevChallengeSig = null;
  const fresh = () => {
    if (lastOwnerSig) prevChallengeSig = lastOwnerSig;
    challenge = `${en ? "I control key" : "我掌握私钥"} ${B.short(B.hex(pk), 4)} · ${en ? "challenge" : "题目"} ${B.hex(B.randomBytes(6))}`;
    $("#qp-ch").textContent = challenge;
    lastOwnerSig = null;
  };
  function attempt(who) {
    let sig, label;
    if (who === "owner") { sig = B.schnorrSign(challengeHash(challenge), d, B.randomBytes(32)); lastOwnerSig = sig; label = T("持有私钥的人", "The real key holder"); }
    else if (who === "shot") { sig = B.randomBytes(64); label = T("截图（随机字节）", "Screenshot (random bytes)"); }
    else if (who === "replay") { sig = prevChallengeSig || B.schnorrSign(challengeHash("an older challenge"), d); label = T("重放旧题目的签名", "Replayed signature from an older challenge"); }
    else { sig = B.schnorrSign(challengeHash(challenge), other); label = T("别的私钥签的", "Signed with a different key"); }
    const t0 = (globalThis.performance || Date).now();
    const ok = checkBreakProof(pk, challenge, sig);
    const ms = Math.max(0.1, (globalThis.performance || Date).now() - t0);
    const row = root.ownerDocument.createElement("div");
    row.className = "demo-log " + (ok ? "ok" : "bad");
    row.innerHTML = `${ok ? "✓" : "✗"} <b>${esc(label)}</b> · ${T("签名", "signature")} <span class="mono">${B.short(B.hex(sig), 6)}</span> · ${ok ? T("验证通过：这个人确实能用这把私钥签名", "valid: this person really can sign with the key") : T("验证失败：没有证明任何事", "invalid: proves nothing")} · ${ms.toFixed(1)} ms`;
    $("#qp-log").prepend(row);
    while ($("#qp-log").children.length > 6) $("#qp-log").lastChild.remove();
  }
  $("#qp-new").addEventListener("click", fresh);
  root.querySelectorAll("button[data-who]").forEach((b) => b.addEventListener("click", () => attempt(b.dataset.who)));
  fresh();
}
