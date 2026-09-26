// Main demo · timelocks — an inheritance vault run through the real Script interpreter against a block-height timeline.
// Alice locks a coin in a two-branch script: Alice can always spend; the brother (the heir) can spend only after a delay,
// enforced either absolutely (OP_CHECKLOCKTIMEVERIFY, BIP65) or relatively (OP_CHECKSEQUENCEVERIFY, BIP112).
// For a chosen "next block height" we check all three gates a node applies:
//   ① the script (runScript trace + the extra BIP65/BIP112 conditions), ② nLockTime finality, ③ the BIP68 relative lock.
// Signatures are real secp256k1 ECDSA over a demo digest that commits to version/nLockTime/nSequence.
import * as B from "./_btc.js";
import { seg, onSeg, slider, esc } from "./_viz.js";

const H0 = 969000;          // height where the vault coin confirms (late Sept 2026)
const DELAY = 52560;        // ≈ 365 days × 144 blocks
const SPAN = 72000;
const TIP_2026 = 968645, TIP_DATE = Date.UTC(2026, 8, 26);
const LT_THRESHOLD = 500000000, SEQ_FINAL = 0xffffffff, DISABLE = 0x80000000, TYPE = 0x00400000, MASK = 0x0000ffff;

const keyOf = (label) => B.mod(B.bytesToBig(B.sha256(B.utf8("satoshi-path timelocks demo key · " + label))), B.CURVE.n);

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const who = { alice: "Alice", bro: T("Alice 的哥哥", "Alice's brother"), mallory: "Mallory" };

  const K = {};
  for (const k of ["alice", "bro", "mallory"]) { const d = keyOf(k); K[k] = { d, pub: B.pubkeyBytes(B.pointMul(d)) }; }

  root.innerHTML = `<div class="demo">
    <div class="demo-head">⏳ ${T("继承保险箱：时间锁真的在跑", "Inheritance vault: timelocks, really executed")} <small>${T("真实 Script 解释器 + 真实 ECDSA 签名", "real Script interpreter + real ECDSA signatures")}</small></div>
    <div class="demo-grid">
      <div class="demo-block"><div class="demo-label">${T("锁的类型", "Kind of lock")}</div>
        ${seg("tl-kind", [["cltv", T("绝对：CLTV", "Absolute: CLTV")], ["csv", T("相对：CSV", "Relative: CSV")]], "csv")}</div>
      <div class="demo-block"><div class="demo-label">${T("谁来花这枚币", "Who is spending")}</div>
        ${seg("tl-who", [["alice", "Alice"], ["bro", who.bro], ["mallory", "Mallory"]], "bro")}</div>
    </div>
    <div class="demo-block"><div class="demo-label">${T("花费方钱包怎样填写交易字段", "How the spender's wallet fills in the transaction fields")}</div>
      ${seg("tl-wal", [["ok", T("正确填写", "Correctly")], ["seq", T("忘了改 nSequence（0xffffffff）", "Forgot nSequence (0xffffffff)")], ["v1", T("用了 version 1", "Used version 1")], ["lt0", T("nLockTime 留成 0", "Left nLockTime at 0")]], "ok")}</div>
    <div class="demo-block">${slider("tl-h", T("候选区块高度 H（这笔花费想进入的区块）", "Candidate block height H (the block this spend wants to enter)"), H0 + 1, H0 + SPAN, 1, H0 + 30000)}</div>
    <div id="tl-line"></div>
    <div class="demo-btns">
      <button class="demo-btn" id="tl-jump">🎯 ${T("跳到解锁高度", "Jump to the unlock height")}</button>
      <button class="demo-btn" id="tl-refresh">🔁 ${T("Alice 报平安：在高度 H 把币重新存进保险箱", "Alice checks in: re-deposits the coin at height H")}</button>
      <button class="demo-btn" id="tl-reset">↺ ${T("重置", "Reset")}</button>
    </div>
    <div class="demo-label">${T("锁定脚本（witnessScript）", "Locking script (witnessScript)")}</div>
    <div class="sm-script" id="tl-script"></div>
    <div class="kv" id="tl-tx"></div>
    <div class="demo-grid">
      <div><div class="demo-label">${T("三道关卡", "The three gates")}</div><div class="demo-log" id="tl-gates"></div></div>
      <div><div class="demo-label">${T("解释器逐步执行（栈顶在右）", "Interpreter trace (top of stack on the right)")}</div><div class="demo-log" id="tl-trace" style="font-family:var(--mono);font-size:12px"></div></div>
    </div>
    <div class="demo-meta" id="tl-verdict"></div>
    <p class="demo-tip">${T("先选“相对：CSV”和“Alice 的哥哥”，把 H 拖过解锁线，看第 ③ 关由红变绿；再点“Alice 报平安”，解锁线整体向右推一年。然后试试“忘了改 nSequence”：脚本本身没问题，却被 BIP112 的附加条件拦下。", "Pick “Relative: CSV” and “Alice's brother”, then drag H across the unlock line and watch gate ③ turn green. Click “Alice checks in” and the whole unlock line moves a year to the right. Then try “Forgot nSequence”: the script looks fine, yet BIP112's extra conditions reject it.")}</p>
  </div>`;

  const $ = (s) => root.querySelector(s);
  let kind = "csv", spender = "bro", wal = "ok", hCoin = H0, lockAbs = H0 + DELAY;

  const heightDate = (h) => { const d = new Date(TIP_DATE + (h - TIP_2026) * 600000); return d.toISOString().slice(0, 7); };
  const hx32 = (n) => "0x" + (n >>> 0).toString(16).padStart(8, "0");
  const fmtN = (n) => Number(n).toLocaleString("en-US");
  const tErr = (m) => (en || !m ? m || "" : m.replace(/^CLTV failed: tx locktime (\d+) < required (\d+)$/, "CLTV 失败：交易的 nLockTime $1 < 脚本要求的 $2")
    .replace("script finished but the top of the stack is false/empty", "脚本执行完毕，但栈顶为假或为空"));
  const par = (s) => (en ? ` (${s})` : `（${s}）`);

  function script() {
    const arg = kind === "cltv" ? lockAbs : DELAY;
    const op = kind === "cltv" ? B.OP.OP_CHECKLOCKTIMEVERIFY : B.OP.OP_CHECKSEQUENCEVERIFY;
    const bytes = B.concat(Uint8Array.of(B.OP.OP_IF), B.pushData(K.alice.pub), Uint8Array.of(B.OP.OP_CHECKSIG, B.OP.OP_ELSE),
      B.pushData(B.scriptNum(arg)), Uint8Array.of(op, B.OP.OP_DROP), B.pushData(K.bro.pub), Uint8Array.of(B.OP.OP_CHECKSIG, B.OP.OP_ENDIF));
    const names = ["OP_IF", "&lt;Alice pk&gt;", "OP_CHECKSIG", "OP_ELSE", `&lt;${fmtN(arg)}&gt;`, kind === "cltv" ? "OP_CHECKLOCKTIMEVERIFY" : "OP_CHECKSEQUENCEVERIFY", "OP_DROP", `&lt;${en ? "brother pk" : "哥哥 pk"}&gt;`, "OP_CHECKSIG", "OP_ENDIF"];
    return { bytes, names, arg };
  }

  // what the spender's wallet puts in the transaction
  function txFields(H) {
    let version = 2, locktime = H - 1, sequence = 0xfffffffd; // anti-fee-sniping locktime + RBF-signalling sequence
    if (spender !== "alice") {
      if (kind === "cltv") { locktime = Math.max(lockAbs, H - 1); sequence = 0xfffffffe; }
      else { sequence = DELAY; }
    }
    if (wal === "seq") sequence = SEQ_FINAL;
    if (wal === "v1") version = 1;
    if (wal === "lt0") locktime = 0;
    return { version, locktime, sequence };
  }

  function evaluate() {
    const H = +$("#tl-h").value;
    $("#tl-h-v").textContent = `${fmtN(H)}${par("≈ " + heightDate(H))}`;
    const S = script(), tx = txFields(H);
    const unlockH = kind === "cltv" ? lockAbs + 1 : hCoin + DELAY;
    drawLine(H, unlockH);
    const dim = (i) => (spender === "alice" ? i >= 4 && i <= 8 : i >= 1 && i <= 2);
    $("#tl-script").innerHTML = S.names.map((n, i) => `<span class="sm-tok ${dim(i) ? "done" : ""}">${n}</span>`).join("");

    // real signature over a digest that commits to the fields (so nobody can edit them after signing)
    const z = B.sha256(B.utf8(`spend vault coin|v${tx.version}|lt${tx.locktime}|seq${tx.sequence}`));
    const signer = K[spender];
    const sig = B.concat(B.derEncode(B.ecdsaSign(z, signer.d)), Uint8Array.of(1));
    const checkSig = (sg, pk) => { try { return B.ecdsaVerify(z, B.derDecode(sg.slice(0, -1)), B.parsePubkey(pk)); } catch { return false; } };
    const branch = spender === "alice" ? Uint8Array.of(1) : new Uint8Array(0);
    const run = B.runScript(S.bytes, { stack: [sig, branch], checkSig, locktime: tx.locktime, sequence: tx.sequence });

    // gate ①: script, including the BIP65 / BIP112 conditions the teaching interpreter does not model
    const extra = [];
    if (spender !== "alice") {
      if (kind === "cltv") {
        extra.push([(S.arg < LT_THRESHOLD) === (tx.locktime < LT_THRESHOLD), T("脚本参数与 nLockTime 同为“高度”类型", "script argument and nLockTime are both heights")]);
        extra.push([tx.sequence !== SEQ_FINAL, T(`本输入的 nSequence ≠ 0xffffffff（否则 nLockTime 被整体关掉）`, "this input's nSequence ≠ 0xffffffff (otherwise nLockTime is switched off)")]);
        extra.push([tx.locktime >= S.arg, T(`nLockTime ${fmtN(tx.locktime)} ≥ 脚本要求 ${fmtN(S.arg)}`, `nLockTime ${fmtN(tx.locktime)} ≥ required ${fmtN(S.arg)}`)]);
      } else {
        extra.push([tx.version >= 2, T(`交易 version ≥ 2（当前 ${tx.version}）`, `transaction version ≥ 2 (now ${tx.version})`)]);
        extra.push([!(tx.sequence & DISABLE), T(`nSequence 的第 31 位（禁用位）为 0`, "bit 31 (disable flag) of nSequence is 0")]);
        if (!(tx.sequence & DISABLE)) {
          extra.push([!(tx.sequence & TYPE), T(`nSequence 的第 22 位与脚本参数同为“区块数”类型`, "bit 22 of nSequence matches the argument's type (blocks)")]);
          extra.push([(tx.sequence & MASK) >= S.arg, T(`nSequence 低 16 位 ${fmtN(tx.sequence & MASK)} ≥ 脚本要求 ${fmtN(S.arg)}`, `low 16 bits of nSequence ${fmtN(tx.sequence & MASK)} ≥ required ${fmtN(S.arg)}`)]);
        }
      }
    }
    const extraOk = extra.every(([ok]) => ok);
    const g1 = run.ok && extraOk;

    // gate ②: nLockTime finality (IsFinalTx) for a block at height H
    const allFinal = tx.sequence === SEQ_FINAL;
    const g2 = tx.locktime === 0 || allFinal || (tx.locktime < LT_THRESHOLD ? tx.locktime < H : false);
    // gate ③: BIP68 relative lock on the input
    const bip68on = tx.version >= 2 && !(tx.sequence & DISABLE);
    let g3 = true, need68 = 0;
    if (bip68on) {
      if (tx.sequence & TYPE) { const secs = (tx.sequence & MASK) * 512; g3 = (H - hCoin) * 600 >= secs; need68 = secs; }
      else { need68 = hCoin + (tx.sequence & MASK); g3 = H >= need68; }
    }

    const line = (ok, txt) => `<div class="${ok ? "ok" : "bad"}">${ok ? "✓" : "✗"} ${txt}</div>`;
    let gates = line(g1, T("① 脚本：witness + 锁定脚本执行为真", "① Script: witness + locking script evaluate to true"));
    gates += extra.map(([ok, t]) => `<div class="${ok ? "ok" : "bad"}" style="padding-left:1.2em">${ok ? "·" : "✗"} ${t}</div>`).join("");
    if (!run.ok) gates += `<div class="bad" style="padding-left:1.2em">✗ ${esc(tErr(run.error))}</div>`;
    gates += line(g2, g2
      ? T(`② nLockTime = ${fmtN(tx.locktime)}：${tx.locktime === 0 ? "为 0，不限制" : allFinal ? "所有 nSequence 都是 0xffffffff，被忽略" : `小于 H = ${fmtN(H)}，交易已“最终”`}`, `② nLockTime = ${fmtN(tx.locktime)}: ${tx.locktime === 0 ? "zero, no restriction" : allFinal ? "ignored because every nSequence is 0xffffffff" : `below H = ${fmtN(H)}, the transaction is final`}`)
      : T(`② nLockTime = ${fmtN(tx.locktime)} ≥ H：最早只能进入第 ${fmtN(tx.locktime + 1)} 块`, `② nLockTime = ${fmtN(tx.locktime)} ≥ H: the earliest block it can enter is ${fmtN(tx.locktime + 1)}`));
    gates += line(g3, !bip68on
      ? T(`③ BIP68 相对锁未启用（${tx.version < 2 ? "version 1" : "禁用位为 1"}）`, `③ BIP68 relative lock not active (${tx.version < 2 ? "version 1" : "disable bit set"})`)
      : tx.sequence & TYPE
        ? T(`③ 按时间的相对锁：需要约 ${fmtN(Math.round(need68 / 86400))} 天`, `③ time-based relative lock: needs about ${fmtN(Math.round(need68 / 86400))} days`)
        : T(`③ BIP68：币在 ${fmtN(hCoin)} 确认，需要 H ≥ ${fmtN(need68)}`, `③ BIP68: coin confirmed at ${fmtN(hCoin)}, needs H ≥ ${fmtN(need68)}`));
    $("#tl-gates").innerHTML = gates;

    $("#tl-trace").innerHTML = run.steps.map((s) => `<div>${esc(s.op.padEnd(8))} → [${s.stack.map((x) => (x.length > 10 ? x.slice(0, 8) + "…" : x || "∅")).join(", ")}]${s.note ? ` <span class="${/✗|skipped/.test(s.note) ? "warn" : "ok"}">${esc(s.note.replace("skipped (inside false branch)", T("跳过（不在执行的分支里）", "skipped (branch not taken)")).replace("signature valid ✓", T("签名有效 ✓", "signature valid ✓")).replace("signature invalid ✗", T("签名无效 ✗", "signature invalid ✗")).replace("branch taken", T("进入这个分支", "branch taken")).replace("branch skipped", T("跳过这个分支", "branch skipped")))}</span>` : ""}</div>`).join("")
      + (run.ok ? "" : `<div class="bad">✗ ${esc(tErr(run.error))}</div>`);

    $("#tl-tx").innerHTML = `
      <span class="k">${T("花费交易字段", "Spending-tx fields")}</span><span class="v">version ${tx.version} · nLockTime ${fmtN(tx.locktime)} · nSequence ${hx32(tx.sequence)}</span>
      <span class="k">${T("币确认于", "Coin confirmed at")}</span><span class="v">${fmtN(hCoin)}${par("≈ " + heightDate(hCoin))}</span>
      <span class="k">${T("继承人最早可进入的区块", "Earliest block for the heir")}</span><span class="v hl">${fmtN(unlockH)}${par("≈ " + heightDate(unlockH))}</span>`;

    const ok = g1 && g2 && g3;
    const why = !g1 ? T("脚本这一关没过", "the script gate failed") : !g2 ? T("nLockTime 还没到", "nLockTime has not passed yet") : T("相对锁还没到期", "the relative lock has not matured");
    $("#tl-verdict").innerHTML = ok
      ? `<span class="pill ok">✓ ${T(`${who[spender]} 的这笔花费可以进入第 ${fmtN(H)} 块`, `${who[spender]}'s spend can enter block ${fmtN(H)}`)}</span>`
      : `<span class="pill bad">✗ ${T(`第 ${fmtN(H)} 块里不能有这笔花费：${why}`, `This spend is invalid in block ${fmtN(H)}: ${why}`)}</span>`;
  }

  function drawLine(H, unlockH) {
    const W = 680, x0 = 30, x1 = 650, lo = H0 - 2000, hi = +$("#tl-h").max;
    const X = (h) => x0 + ((Math.min(Math.max(h, lo), hi) - lo) / (hi - lo)) * (x1 - x0);
    const xc = X(hCoin), xu = X(unlockH), xh = X(H);
    $("#tl-line").innerHTML = `<div class="chart"><svg viewBox="0 0 ${W} 120" role="img" aria-label="${T("时间线", "timeline")}">
      <rect x="${xc}" y="44" width="${Math.max(0, xu - xc)}" height="22" rx="4" class="fx-bad"/>
      <rect x="${xu}" y="44" width="${Math.max(0, x1 - xu)}" height="22" rx="4" class="fx-ok"/>
      <line x1="${x0}" y1="55" x2="${x1}" y2="55" class="fx-axis"/>
      <line x1="${xc}" y1="34" x2="${xc}" y2="76" class="fx-line-blue"/><text x="${xc}" y="28" text-anchor="middle" class="fx-t-sm">${T("币确认", "coin confirmed")} ${fmtN(hCoin)}</text>
      <line x1="${xu}" y1="34" x2="${xu}" y2="76" class="fx-line-ok"/><text x="${Math.min(xu, 560)}" y="92" text-anchor="middle" class="fx-t-ok">${T("继承人解锁", "heir unlocks")} ${fmtN(unlockH)}</text>
      <line x1="${xh}" y1="18" x2="${xh}" y2="80" class="fx-line-hl"/><text x="${Math.min(Math.max(xh, 60), 620)}" y="112" text-anchor="middle" class="fx-t-hl">H = ${fmtN(H)}</text>
      <text x="${(xc + xu) / 2}" y="60" text-anchor="middle" class="fx-t-sm">${T("只有 Alice 能花", "only Alice can spend")}</text>
    </svg></div>`;
  }

  onSeg(root, "tl-kind", (v) => { kind = v; evaluate(); });
  onSeg(root, "tl-who", (v) => { spender = v; evaluate(); });
  onSeg(root, "tl-wal", (v) => { wal = v; evaluate(); });
  $("#tl-h").addEventListener("input", evaluate);
  $("#tl-jump").addEventListener("click", () => { $("#tl-h").value = kind === "cltv" ? lockAbs + 1 : hCoin + DELAY; evaluate(); });
  $("#tl-refresh").addEventListener("click", () => { const H = +$("#tl-h").value; hCoin = H; lockAbs = H + DELAY; $("#tl-h").max = Math.max(+$("#tl-h").max, H + DELAY + 8000); evaluate(); });
  $("#tl-reset").addEventListener("click", () => { hCoin = H0; lockAbs = H0 + DELAY; $("#tl-h").max = H0 + SPAN; $("#tl-h").value = H0 + 30000; evaluate(); });
  evaluate();
}
