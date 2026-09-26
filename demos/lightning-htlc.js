// Inline demo · lightning-htlc — a real HTLC: SHA-256 hashlock + CLTV timelock, run through the shared script interpreter.
// Textbook form (the BOLT 3 version adds a revocation branch and uses HASH160):
//   OP_IF OP_SHA256 <H> OP_EQUALVERIFY <Bob> OP_ELSE <969040> OP_CHECKLOCKTIMEVERIFY OP_DROP <Carol> OP_ENDIF OP_CHECKSIG
// Keys are deterministic teaching keys; signatures are real ECDSA over a stand-in digest.
import { sha256, utf8, hex, unhex, randomBytes, bytesToBig, pointMul, pubkeyBytes, parsePubkey, ecdsaSign, ecdsaVerify,
  derEncode, derDecode, assemble, runScript, mod, CURVE, short } from "./_btc.js";
import { seg, onSeg, slider, esc } from "./_viz.js";

const EXPIRY = 969040, H0 = 969000;
const scalar = (label) => mod(bytesToBig(sha256(utf8(label))), CURVE.n);
const DEFAULT_R = "e67638e6166b5d3b0e0afff53c506861ffc0b46d039a6614ce652034263fa45d";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const dBob = scalar("satoshi-path teaching · Bob HTLC key"), dCarol = scalar("satoshi-path teaching · Carol HTLC key");
  const pkBob = pubkeyBytes(pointMul(dBob)), pkCarol = pubkeyBytes(pointMul(dCarol));

  root.innerHTML = `<div class="demo">
    <div class="demo-head">🔒 ${T("HTLC 实跑：哈希锁 + 时间锁", "An HTLC, run for real: hashlock + timelock")} <small>${T("Carol 提供给 Bob 的那一个", "the one Carol offers Bob")}</small></div>
    <div class="demo-block">
      <label class="demo-label" for="lh-r">${T("Bob 的原像 R（32 字节，只有 Bob 知道）", "Bob's preimage R (32 bytes, known only to Bob)")}</label>
      <input class="demo-inp mono" id="lh-r" value="${DEFAULT_R}" spellcheck="false" style="width:100%">
      <div class="demo-btns"><button class="demo-btn" id="lh-new">🎲 ${T("换一个随机原像", "New random preimage")}</button></div>
    </div>
    <div class="kv" id="lh-kv"></div>
    <div class="demo-grid">
      <div class="demo-block">
        <div class="demo-label">${T("谁来花这个 HTLC？", "Who spends this HTLC?")}</div>
        ${seg("who", [["bob", T("Bob：出示原像", "Bob: show the preimage")], ["carol", T("Carol：超时退款", "Carol: timeout refund")]], "bob")}
      </div>
      <div class="demo-block">
        <div class="demo-label">${T("Bob 出示的数", "What Bob presents")}</div>
        ${seg("pre", [["right", T("正确的 R", "the right R")], ["wrong", T("改了 1 个比特的 R", "R with one bit flipped")]], "right")}
      </div>
    </div>
    <div class="demo-block">${slider("lh-h", T("当前区块高度（退款交易的 nLockTime）", "Current block height (the refund tx's nLockTime)"), H0, H0 + 100, 1, H0 + 12)}</div>
    <div class="sm-script" id="lh-script"></div>
    <div class="demo-log" id="lh-steps"></div>
    <div class="demo-meta" id="lh-res"></div>
    <p class="demo-tip">${T("先让 Bob 用正确的 R 花：哈希对上、签名通过。改 1 个比特，SHA-256 输出面目全非，OP_EQUALVERIFY 直接失败。再切到 Carol：高度低于 969,040 时 CLTV 拒绝，拖过去之后退款成功。这就是 Carol 的安全网，也是 Bob 必须在期限前交出 R 的原因。", "First let Bob spend with the right R: the hash matches and the signature verifies. Flip one bit and SHA-256's output changes completely, so OP_EQUALVERIFY fails at once. Then switch to Carol: below height 969,040 CLTV refuses; drag past it and the refund goes through. That's Carol's safety net, and the reason Bob must reveal R before the deadline.")}</p>
  </div>`;

  const $ = (s) => root.querySelector(s);
  let who = "bob", pre = "right";
  onSeg(root, "who", (v) => { who = v; run(); });
  onSeg(root, "pre", (v) => { pre = v; run(); });
  $("#lh-h").addEventListener("input", run);
  $("#lh-r").addEventListener("input", run);
  $("#lh-new").addEventListener("click", () => { $("#lh-r").value = hex(randomBytes(32)); run(); });

  function run() {
    const height = +$("#lh-h").value;
    $("#lh-h-v").textContent = height.toLocaleString("en-US");
    const rHex = $("#lh-r").value.trim().toLowerCase();
    if (!/^[0-9a-f]{64}$/.test(rHex)) {
      $("#lh-kv").innerHTML = `<span class="k">${T("错误", "Error")}</span><span class="v">${T("原像必须是 64 个十六进制字符（32 字节）。", "The preimage must be 64 hex characters (32 bytes).")}</span>`;
      $("#lh-steps").innerHTML = ""; $("#lh-res").innerHTML = ""; $("#lh-script").innerHTML = "";
      return;
    }
    const R = unhex(rHex), H = sha256(R);
    const shown = Uint8Array.from(R);
    if (pre === "wrong") shown[31] ^= 1;
    const Hshown = sha256(shown);
    $("#lh-kv").innerHTML = `
      <span class="k">${T("发票里的支付哈希 H = SHA256(R)", "Payment hash in the invoice, H = SHA256(R)")}</span><span class="v hl">${hex(H)}</span>
      <span class="k">${T("Bob 出示的数的哈希", "Hash of what Bob presents")}</span><span class="v">${hex(Hshown)} ${hex(Hshown) === hex(H) ? `<span class="tag ok">= H ✓</span>` : `<span class="tag bad">≠ H ✗</span>`}</span>`;

    const script = assemble(`OP_IF OP_SHA256 ${hex(H)} OP_EQUALVERIFY ${hex(pkBob)} OP_ELSE ${EXPIRY} OP_CHECKLOCKTIMEVERIFY OP_DROP ${hex(pkCarol)} OP_ENDIF OP_CHECKSIG`);
    const toks = ["OP_IF", "OP_SHA256", "<H>", "OP_EQUALVERIFY", `<${T("Bob 公钥", "Bob pubkey")}>`, "OP_ELSE", "969040", "OP_CHECKLOCKTIMEVERIFY", "OP_DROP", `<${T("Carol 公钥", "Carol pubkey")}>`, "OP_ENDIF", "OP_CHECKSIG"];
    const taken = who === "bob" ? [0, 1, 2, 3, 4, 10, 11] : [0, 5, 6, 7, 8, 9, 10, 11];
    $("#lh-script").innerHTML = toks.map((t, i) => `<span class="sm-tok ${taken.includes(i) ? "active" : "done"}">${esc(t)}</span>`).join("");

    const z = sha256(utf8(`teaching sighash · spend HTLC ${hex(H)} by ${who}`));
    const sig = derEncode(ecdsaSign(z, who === "bob" ? dBob : dCarol));
    const stack = who === "bob" ? [sig, shown, Uint8Array.of(1)] : [sig, new Uint8Array(0)];
    const checkSig = (s, pk) => { try { return ecdsaVerify(z, derDecode(s), parsePubkey(pk)); } catch { return false; } };
    const res = runScript(script, { stack, checkSig, locktime: who === "carol" ? height : 0 });
    $("#lh-steps").innerHTML = `<div>${T("初始见证栈", "Initial witness stack")}: [ &lt;sig&gt;, ${who === "bob" ? `&lt;${pre === "right" ? "R" : "R′"}&gt;, 1` : T("空（假）", "empty (false)")} ]</div>` +
      res.steps.map((s) => `<div>${esc(s.op)} → ${T("栈顶", "top")} <code>${esc(s.stack.length ? short(s.stack[s.stack.length - 1] || "∅", 6) : "∅")}</code>${s.note ? ` <span class="warn">${esc(s.note)}</span>` : ""}</div>`).join("") +
      (res.ok ? "" : `<div class="bad">✗ ${esc(res.error || "")}</div>`);
    let msg;
    if (who === "bob") msg = res.ok
      ? T(`<span class="pill ok">Bob 取款成功</span> 取款时必须把 R 放进见证数据里，于是 R 从此公开：Carol 立刻能拿它去向 Alice 收钱。`, `<span class="pill ok">Bob collects</span> Bob has to put R in the witness, so R is now public: Carol can immediately use it to collect from Alice.`)
      : T(`<span class="pill bad">失败</span> 哈希对不上。没有 R，谁也拿不走这笔钱。`, `<span class="pill bad">Fails</span> The hash doesn't match. Without R, nobody can take this money.`);
    else msg = res.ok
      ? T(`<span class="pill ok">Carol 退款成功</span> 高度 ${height.toLocaleString("en-US")} ≥ 969,040。Bob 没在期限前交出 R，钱回到 Carol。`, `<span class="pill ok">Carol is refunded</span> Height ${height.toLocaleString("en-US")} ≥ 969,040. Bob didn't reveal R before the deadline, so the money returns to Carol.`)
      : T(`<span class="pill bad">还不能退款</span> 还差 ${EXPIRY - height} 个区块。在这之前，只有出示 R 的 Bob 能动这笔钱。`, `<span class="pill bad">No refund yet</span> ${EXPIRY - height} blocks to go. Until then, only Bob, by showing R, can move this money.`);
    $("#lh-res").innerHTML = msg;
  }
  run();
}
