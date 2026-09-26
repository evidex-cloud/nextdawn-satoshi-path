// Inline demo · l2-spectrum-ecash — Cashu-style blind Diffie-Hellman key exchange (NUT-00), with real secp256k1 math.
//   Y = hash_to_curve(x);  B' = Y + rG;  mint: C' = k·B';  user: C = C' − r·K = k·Y;  redeem: mint checks k·hash_to_curve(x) == C.
// hash_to_curve follows NUT-00: msg_hash = SHA256("Secp256k1_HashToCurve_Cashu_" ‖ x), then try x-coords SHA256(msg_hash ‖ counter_le32)
// with an even-y (02) prefix until one is on the curve. The mint key is a public teaching key.
import { sha256, utf8, hex, concat, u32le, bytesToBig, randomBytes, pointMul, pointAddFast, pointNeg, pubkeyBytes, liftX,
  mod, CURVE, short, randomPrivkey } from "./_btc.js";

const DOMAIN = utf8("Secp256k1_HashToCurve_Cashu_");
function hashToCurve(x) {
  const m = sha256(concat(DOMAIN, x));
  for (let c = 0; c < 1 << 16; c++) {
    const P = liftX(bytesToBig(sha256(concat(m, u32le(c)))));
    if (P) return P;
  }
  throw new Error("no point found");
}
const same = (A, B) => A && B && A.x === B.x && A.y === B.y;
const pk = (P) => short(hex(pubkeyBytes(P)), 8);

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const k = mod(bytesToBig(sha256(utf8("satoshi-path teaching · Cashu mint key · 1024 sat"))), CURVE.n);
  const K = pointMul(k);

  root.innerHTML = `<div class="demo">
    <div class="demo-head">🪙 ${T("盲签名实跑：铸币厂签了，却认不出来", "Blind signing, for real: the mint signs but can't recognize")} <small>${T("面额 1,024 聪 · 教学用铸币厂密钥", "denomination 1,024 sats · teaching mint key")}</small></div>
    <div class="demo-btns">
      <button class="demo-btn" id="le-mint">① ${T("Alice 请求签发一个代币", "Alice asks for a token")}</button>
      <button class="demo-btn" id="le-redeem">② ${T("Bob 拿这个代币去兑换", "Bob redeems the token")}</button>
      <button class="demo-btn" id="le-again">③ ${T("有人再兑换一次（双花）", "Someone redeems it again (double-spend)")}</button>
      <button class="demo-btn" id="le-link">🔍 ${T("铸币厂试图把代币和签发记录对上", "The mint tries to link token and issuance")}</button>
    </div>
    <div class="kv" id="le-kv"></div>
    <div class="demo-log" id="le-log"></div>
    <p class="demo-tip">${T("先签发，再兑换：铸币厂验证 k·hash_to_curve(x) = C 通过，却无法指出这是它签过的哪一个 B′。多签发几次再点 🔍：它手里的签发记录没有一条和兑换的代币对得上。再兑换一次，会因为 x 已用过被拒绝，这就是铸币厂防双花的方式。", "Issue, then redeem: the mint's check k·hash_to_curve(x) = C passes, yet it can't say which B′ it signed. Issue a few more and click 🔍: none of its issuance records matches the redeemed token. Redeem again and it's refused because x was already spent: that's how the mint stops double-spends.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const issued = [];        // what the mint saw: B' (plus a few other customers)
  const spent = new Set();  // spent secrets x (hex)
  let token = null, lastRedeemed = null;
  const log = [];
  const say = (cls, zh, e) => { log.push(`<div class="${cls}">${T(zh, e)}</div>`); $("#le-log").innerHTML = log.slice(-9).join(""); };

  // a few other customers, so the mint has a crowd of B' values
  for (let i = 0; i < 3; i++) { const Y = hashToCurve(randomBytes(32)); issued.push(pointAddFast(Y, pointMul(randomPrivkey()))); }

  function show() {
    $("#le-kv").innerHTML = `
      <span class="k">${T("铸币厂公钥 K = kG", "Mint public key K = kG")}</span><span class="v">${pk(K)}</span>
      ${token ? `<span class="k">${T("秘密 x（只在 Alice/Bob 手里）", "Secret x (only Alice/Bob hold it)")}</span><span class="v">${short(hex(token.x), 10)}</span>
      <span class="k">Y = hash_to_curve(x)</span><span class="v">${pk(token.Y)}</span>
      <span class="k">${T("盲化后发给铸币厂 B′ = Y + rG", "Blinded, sent to the mint: B′ = Y + rG")}</span><span class="v">${pk(token.Bp)}</span>
      <span class="k">${T("铸币厂返回 C′ = kB′", "Mint returns C′ = kB′")}</span><span class="v">${pk(token.Cp)}</span>
      <span class="k">${T("去盲 C = C′ − rK", "Unblinded C = C′ − rK")}</span><span class="v hl">${pk(token.C)} ${same(token.C, pointMul(k, token.Y)) ? `<span class="tag ok">= kY ✓</span>` : ""}</span>` : ""}
      <span class="k">${T("铸币厂签发过的 B′ 数量", "B′ values the mint has signed")}</span><span class="v">${issued.length}</span>`;
  }

  $("#le-mint").addEventListener("click", () => {
    const x = randomBytes(32), Y = hashToCurve(x), r = randomPrivkey();
    const Bp = pointAddFast(Y, pointMul(r));
    issued.push(Bp);
    const Cp = pointMul(k, Bp);                          // the mint's blind signature
    const C = pointAddFast(Cp, pointNeg(pointMul(r, K))); // Alice unblinds
    token = { x, Y, r, Bp, Cp, C };
    say("ok", `① Alice 发送 B′ = ${pk(Bp)}，铸币厂收下 1,024 聪并签名。Alice 去盲得到代币 (x, C)，然后把它私下转给 Bob。`, `① Alice sends B′ = ${pk(Bp)}; the mint takes 1,024 sats and signs. Alice unblinds to get the token (x, C) and passes it privately to Bob.`);
    show();
  });

  function redeem() {
    if (!token) { say("warn", "还没有代币，先点 ①。", "No token yet: click ① first."); return; }
    const key = hex(token.x);
    const ok = same(pointMul(k, hashToCurve(token.x)), token.C);
    if (!ok) { say("bad", "✗ 签名不对，拒绝兑换。", "✗ The signature doesn't check out; redemption refused."); return; }
    if (spent.has(key)) { say("bad", `✗ x = ${short(key, 6)} 已经兑换过：双花被拒绝。铸币厂只需记住用过的 x，不需要知道是谁的。`, `✗ x = ${short(key, 6)} was already redeemed: double-spend refused. The mint only remembers spent x values, not who owned them.`); return; }
    spent.add(key); lastRedeemed = token;
    say("ok", `② 铸币厂收到 (x, C)，验算 k·hash_to_curve(x) = C ✓，付给 Bob 1,024 聪，并把 x 记为已用。`, `② The mint receives (x, C), checks k·hash_to_curve(x) = C ✓, pays Bob 1,024 sats, and records x as spent.`);
  }
  $("#le-redeem").addEventListener("click", redeem);
  $("#le-again").addEventListener("click", redeem);

  $("#le-link").addEventListener("click", () => {
    if (!lastRedeemed) { say("warn", "先签发并兑换一个代币，再让铸币厂尝试关联。", "Issue and redeem a token first, then let the mint try to link it."); return; }
    const Y = hashToCurve(lastRedeemed.x);
    const hitsY = issued.filter((B) => same(B, Y)).length;
    const hitsC = issued.filter((B) => same(pointMul(k, B), lastRedeemed.C)).length;
    say("", `🔍 铸币厂拿兑换时看到的 Y 和 C，逐一对比它签过的 ${issued.length} 个 B′：Y 与 B′ 相同的有 ${hitsY} 个，kB′ 与 C 相同的有 ${hitsC} 个。没有 r，它无法把任何一次签发和这个代币对上。匿名集 = 同面额的全部 ${issued.length} 次签发。`,
      `🔍 The mint compares the Y and C it saw at redemption against the ${issued.length} B′ values it signed: ${hitsY} B′ equal Y, ${hitsC} have kB′ equal to C. Without r it can't tie any issuance to this token. Anonymity set = all ${issued.length} issuances of this denomination.`);
  });

  show();
  say("", "铸币厂已经为另外 3 位顾客签发过代币。点 ① 开始。", "The mint has already issued tokens to 3 other customers. Click ① to start.");
}
