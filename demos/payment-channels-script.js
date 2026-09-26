// Inline demo · payment-channels-script — the BOLT 3 to_local script, run for real.
// Keys are deterministic teaching keys (never use them for money). The revocation pubkey is derived exactly as in BOLT 3:
//   revocationpubkey = R·SHA256(R‖S_k) + S_k·SHA256(S_k‖R);  revocationprivkey = r·SHA256(R‖S_k) + s_k·SHA256(S_k‖R) mod n
// Signatures are real ECDSA over a stand-in digest; the script runs through the shared runScript interpreter (CSV included).
import { sha256, utf8, hex, concat, bytesToBig, bigToBytes, pointMul, pointAddFast, pubkeyBytes, parsePubkey,
  ecdsaSign, ecdsaVerify, derEncode, derDecode, assemble, runScript, mod, CURVE, short } from "./_btc.js";
import { seg, onSeg, slider, esc } from "./_viz.js";

const DELAY = 144;
const scalar = (label) => mod(bytesToBig(sha256(utf8(label))), CURVE.n);

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);

  // ---- teaching keys ----
  const dDelayed = scalar("satoshi-path teaching · Alice local_delayed key");
  const PDelayed = pointMul(dDelayed);
  const r = scalar("satoshi-path teaching · Bob revocation basepoint secret");
  const R = pointMul(r);
  const Rb = pubkeyBytes(R);
  const states = [0, 1, 2].map((k) => {
    const s = scalar(`satoshi-path teaching · Alice per-commitment secret #${k}`);
    const S = pointMul(s), Sb = pubkeyBytes(S);
    const h1 = mod(bytesToBig(sha256(concat(Rb, Sb))), CURVE.n), h2 = mod(bytesToBig(sha256(concat(Sb, Rb))), CURVE.n);
    const revPub = pointAddFast(pointMul(h1, R), pointMul(h2, S));
    return { k, s, S, Sb, h1, h2, revPub, revPubB: pubkeyBytes(revPub) };
  });
  const LATEST = 2;

  root.innerHTML = `<div class="demo">
    <div class="demo-head">🔐 ${T("to_local 脚本实跑", "The to_local script, run for real")} <small>${T("真实 secp256k1 签名 + 脚本解释器", "real secp256k1 signatures + script interpreter")}</small></div>
    <div class="demo-grid">
      <div class="demo-block">
        <div class="demo-label">${T("链上出现的是 Alice 的哪张承诺交易？", "Which of Alice's commitments appeared on-chain?")}</div>
        ${seg("st", [["0", T("状态 0（已撤销）", "State 0 (revoked)")], ["1", T("状态 1（已撤销）", "State 1 (revoked)")], ["2", T("状态 2（最新）", "State 2 (latest)")]], "0")}
      </div>
      <div class="demo-block">
        <div class="demo-label">${T("谁来花 to_local？", "Who spends to_local?")}</div>
        ${seg("who", [["bob", T("Bob：撤销分支", "Bob: revocation branch")], ["alice", T("Alice：延迟分支", "Alice: delayed branch")]], "bob")}
      </div>
    </div>
    <div class="demo-block">${slider("pcs-age", T("承诺交易已确认的区块数（输入年龄）", "Blocks since the commitment confirmed (input age)"), 0, 200, 1, 3)}</div>
    <div class="kv" id="pcs-keys"></div>
    <div class="demo-label">${T("见证脚本（witnessScript）", "Witness script")}</div>
    <div class="sm-script" id="pcs-script"></div>
    <div class="demo-label">${T("逐步执行（栈顶在右）", "Step by step (top of stack on the right)")}</div>
    <div class="demo-log" id="pcs-steps"></div>
    <div id="pcs-result" class="demo-meta"></div>
    <p class="demo-tip">${T("先选“状态 0 + Bob”：Bob 用 Alice 交出的秘密算出撤销私钥，签名通过，立即扫走。再换成“状态 2 + Bob”：最新状态的秘密还没交出，Bob 算不出私钥，签名失败。最后试“Alice 延迟分支”，把输入年龄拖过 144，看 CSV 从失败变成通过。", "Start with “State 0 + Bob”: Bob derives the revocation private key from the secret Alice handed over, the signature verifies, and Bob sweeps at once. Switch to “State 2 + Bob”: the latest secret hasn't been revealed, Bob can't derive the key and the signature fails. Finally try “Alice: delayed branch” and drag the input age past 144 to watch CSV flip from fail to pass.")}</p>
  </div>`;

  const $ = (s) => root.querySelector(s);
  let st = 0, who = "bob";
  onSeg(root, "st", (v) => { st = +v; run(); });
  onSeg(root, "who", (v) => { who = v; run(); });
  $("#pcs-age").addEventListener("input", run);

  function run() {
    const age = +$("#pcs-age").value;
    $("#pcs-age-v").textContent = `${age} ${T("块", "blocks")}`;
    const S = states[st];
    const revoked = st < LATEST;
    const script = assemble(`OP_IF ${hex(S.revPubB)} OP_ELSE ${DELAY} OP_CHECKSEQUENCEVERIFY OP_DROP ${hex(pubkeyBytes(PDelayed))} OP_ENDIF OP_CHECKSIG`);
    const z = sha256(utf8(`teaching sighash · sweep to_local of Alice's commitment #${st}`));

    // Bob's view of the revocation private key
    let bobPriv, bobMatches = false;
    if (revoked) { bobPriv = mod(r * S.h1 + S.s * S.h2, CURVE.n); }
    else { bobPriv = mod(r * S.h1, CURVE.n); } // Bob lacks s_k: the best Bob can do is the half Bob knows
    bobMatches = pubkeyBytes(pointMul(bobPriv)).every((b, i) => b === S.revPubB[i]);

    const signer = who === "bob" ? bobPriv : dDelayed;
    const sig = derEncode(ecdsaSign(z, signer));
    const flag = who === "bob" ? Uint8Array.of(1) : new Uint8Array(0);
    const checkSig = (sigB, pkB) => { try { return ecdsaVerify(z, derDecode(sigB), parsePubkey(pkB)); } catch { return false; } };
    const res = runScript(script, { stack: [sig, flag], checkSig, sequence: age });

    $("#pcs-keys").innerHTML = `
      <span class="k">${T("Bob 的撤销基点 R", "Bob's revocation basepoint R")}</span><span class="v">${short(hex(Rb), 10)}</span>
      <span class="k">${T(`Alice 的每状态点 S${st}`, `Alice's per-commitment point S${st}`)}</span><span class="v">${short(hex(S.Sb), 10)}</span>
      <span class="k">${T("撤销公钥（BOLT 3 推导）", "Revocation pubkey (BOLT 3 derivation)")}</span><span class="v hl">${short(hex(S.revPubB), 10)}</span>
      <span class="k">${T(`秘密 s${st} 是否已交给 Bob`, `Secret s${st} handed to Bob?`)}</span><span class="v">${revoked ? `<span class="tag ok">${T("是：在进入下一状态时交出", "yes: revealed when moving to the next state")}</span>` : `<span class="tag bad">${T("否：这是最新状态", "no: this is the latest state")}</span>`}</span>
      <span class="k">${T("Bob 算出的私钥 × G = 撤销公钥？", "Bob's computed key × G = revocation pubkey?")}</span><span class="v">${bobMatches ? `<span class="tag ok">✓ ${T("相等，Bob 掌握撤销私钥", "equal: Bob holds the revocation key")}</span>` : `<span class="tag bad">✗ ${T("不相等，缺少 Alice 的秘密", "not equal: Alice's secret is missing")}</span>`}</span>`;

    const toks = [
      "OP_IF", `<${T("撤销公钥", "revocationpubkey")}>`, "OP_ELSE", `${DELAY}`, "OP_CHECKSEQUENCEVERIFY", "OP_DROP", `<${T("Alice 延迟公钥", "local_delayedpubkey")}>`, "OP_ENDIF", "OP_CHECKSIG",
    ];
    const taken = who === "bob" ? [0, 1, 7, 8] : [0, 2, 3, 4, 5, 6, 7, 8];
    $("#pcs-script").innerHTML = toks.map((t, i) => `<span class="sm-tok ${taken.includes(i) ? "active" : "done"}">${esc(t)}</span>`).join("");

    const init = `<div>${T("初始见证栈", "Initial witness stack")}: [ &lt;sig&gt;, ${who === "bob" ? "1" : T("空（假）", "empty (false)")} ]</div>`;
    $("#pcs-steps").innerHTML = init + res.steps.map((s) => {
      const top = s.stack.length ? short(s.stack[s.stack.length - 1] || "∅", 6) : "∅";
      return `<div>${esc(s.op)} → ${T("栈深", "depth")} ${s.stack.length}, ${T("栈顶", "top")} <code>${esc(top || "∅")}</code>${s.note ? ` <span class="warn">${esc(s.note)}</span>` : ""}</div>`;
    }).join("") + (res.ok ? "" : `<div class="bad">✗ ${esc(res.error || "")}</div>`);

    let msg;
    if (res.ok) msg = who === "bob"
      ? T(`<span class="pill ok">脚本通过</span> Bob 用撤销私钥签名，立刻（第 ${age} 块）扫走 Alice 的 to_local：这就是惩罚交易。`, `<span class="pill ok">Script passes</span> Bob signs with the revocation key and sweeps Alice's to_local immediately (block ${age}): this is the penalty transaction.`)
      : T(`<span class="pill ok">脚本通过</span> 输入已满 ${age} ≥ ${DELAY} 块，Alice 取回自己的钱。${revoked ? "但如果 Bob 在这之前就用撤销分支花掉了它，Alice 什么也拿不到。" : ""}`, `<span class="pill ok">Script passes</span> The input is ${age} ≥ ${DELAY} blocks old, so Alice collects the money.${revoked ? " But if Bob had used the revocation branch earlier, there would be nothing left to collect." : ""}`);
    else msg = who === "bob"
      ? T(`<span class="pill bad">脚本失败</span> 这是最新状态，Alice 还没交出秘密 s${st}，Bob 只知道一半，签名对不上撤销公钥。`, `<span class="pill bad">Script fails</span> This is the latest state; Alice hasn't revealed s${st}, Bob knows only half the key, and Bob's signature doesn't match the revocation pubkey.`)
      : T(`<span class="pill bad">脚本失败</span> 输入年龄 ${age} < ${DELAY}：CSV 拒绝。Alice 还得等 ${DELAY - age} 块，这段时间正是 Bob 的反击窗口。`, `<span class="pill bad">Script fails</span> Input age ${age} < ${DELAY}: CSV refuses. Alice must wait ${DELAY - age} more blocks, and that wait is Bob's window to strike back.`);
    $("#pcs-result").innerHTML = msg;
  }
  run();
}
