// Main demo · covenants — Alice's vault vs. Mallory's stolen hot key, under three designs.
// Every spend attempt runs through the course's real Script interpreter (runScript) with real BIP340
// Schnorr signatures and real OP_CHECKSEQUENCEVERIFY checks. OP_CHECKTEMPLATEVERIFY (BIP119, NOT active on
// mainnet) is emulated: the opcode byte 0xb3 is run as a NOP and then its BIP119 template hash is checked here,
// computed exactly as the BIP specifies (single SHA-256 over version, locktime, counts, sequences, outputs, index).
import * as B from "./_btc.js";
import { seg, onSeg, slider, esc } from "./_viz.js";

export const SAVINGS = 50000000; // Alice's savings: 0.5 BTC
const FEE_U = 1000, FEE_R = 2000, FEE_W = 1500;
const CTV = 0xb3;

// BIP119 DefaultCheckTemplateVerifyHash. tx = {version, locktime, ins:[{sequence, scriptSig?}], outs:[{value, script}]}
export function ctvPreimage(tx, nIn = 0) {
  const parts = [B.u32le(tx.version), B.u32le(tx.locktime)];
  const hasSS = tx.ins.some((i) => i.scriptSig && i.scriptSig.length);
  if (hasSS) parts.push(B.sha256(B.concat(...tx.ins.map((i) => B.concat(B.varint((i.scriptSig || []).length), i.scriptSig || new Uint8Array(0))))));
  parts.push(
    B.u32le(tx.ins.length),
    B.sha256(B.concat(...tx.ins.map((i) => B.u32le(i.sequence)))),
    B.u32le(tx.outs.length),
    B.sha256(B.concat(...tx.outs.map((o) => B.concat(B.u64le(o.value), B.varint(o.script.length), o.script)))),
    B.u32le(nIn),
  );
  return parts;
}
export const ctvHash = (tx, nIn = 0) => B.sha256(B.concat(...ctvPreimage(tx, nIn)));

const skFrom = (label) => B.mod(B.bytesToBig(B.sha256(B.utf8(label))), B.CURVE.n - 1n) + 1n;
const pushNum = (n) => (n >= 1 && n <= 16 ? Uint8Array.of(0x50 + n) : B.pushData(B.scriptNum(n)));
const op = (...codes) => Uint8Array.from(codes);
const O = B.OP;

// readable disassembly that knows the proposed opcode
export function disasmCov(script) {
  return B.parseScript(script).map((t) => (t.data ? `<${B.short(B.hex(t.data), 6)}>` : t.op === CTV ? "OP_CHECKTEMPLATEVERIFY" : t.op >= 0x51 && t.op <= 0x60 ? String(t.op - 0x50) : t.name)).join(" ");
}

// run a spend: real runScript, with CTV emulated as described above
export function runCov(script, witness, spendTx, age, checkSig) {
  const toks = B.parseScript(script).map((t) => (!t.data && t.op === CTV ? { op: 0x61, name: "OP_NOP", ctv: true } : t));
  const r = B.runScript(toks, { stack: witness, checkSig, sequence: Math.min(age, 0xffff) });
  const want = spendTx ? B.hex(ctvHash(spendTx)) : null;
  for (let i = 0; i < r.steps.length; i++) {
    const s = r.steps[i];
    if (s.op !== "OP_NOP") continue;
    s.op = "OP_CHECKTEMPLATEVERIFY";
    if (/^skipped/.test(s.note)) continue;
    const committed = s.stack[s.stack.length - 1];
    if (committed !== want) {
      s.note = "ctv-bad";
      return { ok: false, error: "ctv-bad", steps: r.steps.slice(0, i + 1), committed, want };
    }
    s.note = "ctv-ok";
  }
  return { ...r, want };
}

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const sats = (v) => Number(v).toLocaleString("en-US") + T(" 聪", " sats");

  root.innerHTML = `<div class="demo">
    <div class="demo-head">🏦 ${T("Alice 的金库 vs. Mallory", "Alice's vault vs. Mallory")} <small>${T("0.5 BTC 储蓄 · 真实脚本解释器 + 真实 Schnorr 签名 · CTV 为模拟（未在主网激活）", "0.5 BTC of savings · real Script interpreter + real Schnorr signatures · CTV emulated (not active on mainnet)")}</small></div>
    <div class="demo-block"><div class="demo-label">${T("储蓄用哪种锁？", "How are the savings locked?")}</div>
      ${seg("cv-mode", [["none", T("单把热钥匙", "Single hot key")], ["csv", T("只加时间锁（今天可做）", "Timelock only (possible today)")], ["ctv", T("契约金库（需 CTV）", "Covenant vault (needs CTV)")]], "ctv")}</div>
    <div class="demo-block"><div class="demo-label">${T("情景", "Scenario")}</div>
      ${seg("cv-scn", [["attack", T("Mallory 偷到了热钥匙", "Mallory stole the hot key")], ["normal", T("Alice 正常取钱", "Alice withdraws normally")], ["amount", T("存错金额", "Wrong-amount deposit")]], "attack")}</div>
    <div class="demo-grid">
      <div class="demo-block">${slider("cv-delay", T("延时 Δ（区块）", "Delay Δ (blocks)"), 6, 1008, 6, 144)}</div>
      <div class="demo-block">${slider("cv-react", T("Alice 的反应时间（区块）", "Alice's reaction time (blocks)"), 1, 400, 1, 12)}</div>
    </div>
    <div class="demo-block" id="cv-agebox">${slider("cv-age", T("币已存了多久（天）", "How long the coins have sat there (days)"), 0, 60, 1, 30)}</div>
    <div class="demo-label">${T("锁定脚本", "Locking script(s)")}</div>
    <div class="demo-out demo-out-sm" id="cv-scripts"></div>
    <div id="cv-timeline"></div>
    <div class="demo-log" id="cv-log"></div>
    <div class="stat-row" id="cv-stats"></div>
    <div class="demo-label">${T("决定胜负那一步的脚本执行轨迹", "Execution trace of the decisive spend")}</div>
    <div class="demo-out demo-out-sm" id="cv-trace"></div>
    <p class="demo-tip">${T("先选“只加时间锁”：币存了 30 天，144 块的延时早已过期，Mallory 当场卷走——而且链上没有任何警报。再切到“契约金库”：Mallory 只能先广播解锁交易，时钟从这一刻重新开始，Alice 只要在 Δ 块内反应就能把币收回冷钱包。把反应时间拖到超过 Δ，看看结局怎样翻转。", "Pick “Timelock only” first: the coins have sat for 30 days, the 144-block delay expired long ago, and Mallory sweeps them at once — with no alarm on chain. Then switch to “Covenant vault”: Mallory must first broadcast the unvault transaction, the clock restarts at that moment, and Alice recovers everything to cold storage by reacting within Δ blocks. Drag the reaction time past Δ and watch the outcome flip.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  // keys (teaching keys derived from public labels — never use for real funds)
  const hotSk = skFrom("Satoshi Path · Alice vault hot key · teaching only");
  const coldSk = skFrom("Satoshi Path · Alice vault cold key · teaching only");
  const malSk = skFrom("Satoshi Path · Mallory · teaching only");
  const pk = (d) => B.xonly(B.pointMul(d));
  const hotPk = pk(hotSk), coldPk = pk(coldSk), malPk = pk(malSk);
  const sigCache = new Map();
  const msgOf = (label) => B.sha256(B.utf8("sighash stand-in · " + label));
  const sign = (label, d) => { const k = label + "|" + d; if (!sigCache.has(k)) sigCache.set(k, B.schnorrSign(msgOf(label), d)); return sigCache.get(k); };
  const checker = (label) => (sig, p) => p.length === 32 && sig.length === 64 && B.schnorrVerify(msgOf(label), p, sig);

  let mode = "ctv", scn = "attack";
  onSeg(root, "cv-mode", (v) => { mode = v; run(); });
  onSeg(root, "cv-scn", (v) => { scn = v; run(); });
  ["#cv-delay", "#cv-react", "#cv-age"].forEach((s) => $(s).addEventListener("input", run));

  const trEn = (s) => s;
  const trZh = (s) => String(s)
    .replace("skipped (inside false branch)", "（在未执行的分支里，跳过）").replace("branch taken", "进入该分支").replace("branch skipped", "跳过该分支")
    .replace("signature valid ✓", "签名有效 ✓").replace("signature invalid ✗", "签名无效 ✗")
    .replace(/relative age (\d+) ≥ (\d+) ✓/, "相对年龄 $1 ≥ $2 ✓").replace(/CSV failed: input age (\d+) < required (\d+)/, "CSV 失败：这个币只存在了 $1 块，要求至少 $2 块")
    .replace("script finished but the top of the stack is false/empty", "脚本跑完了，但栈顶为假或为空");
  const trNote = (s) => (s === "ctv-ok" ? T("模板哈希一致 ✓", "template hash matches ✓") : s === "ctv-bad" ? T("模板哈希不一致 ✗", "template hash mismatch ✗") : en ? trEn(s) : trZh(s));
  const errText = (r) => (r.error === "ctv-bad" ? T("OP_CHECKTEMPLATEVERIFY 失败：这笔交易不是契约规定的那一笔", "OP_CHECKTEMPLATEVERIFY failed: this is not the transaction the covenant allows") : trNote(r.error || ""));

  function run() {
    const D = +$("#cv-delay").value, react = +$("#cv-react").value, ageDays = +$("#cv-age").value;
    const A = ageDays * 144;
    $("#cv-delay-v").textContent = `${D} ${T("块", "blocks")} ≈ ${(D / 6).toFixed(D % 6 ? 1 : 0)} ${T("小时", "h")}`;
    $("#cv-react-v").textContent = `${react} ${T("块", "blocks")} ≈ ${(react / 6).toFixed(1)} ${T("小时", "h")}`;
    $("#cv-age-v").textContent = `${ageDays} ${T("天", "days")} = ${A.toLocaleString("en-US")} ${T("块", "blocks")}`;
    $("#cv-agebox").style.display = mode === "csv" ? "" : "none";

    const log = [];
    const L = (cls, t, text) => log.push({ cls, t, text });
    let decisive = null, outcome = "", events = [];
    const toMal = { value: SAVINGS - FEE_W, script: B.p2trScript(malPk) };
    const toAlice = { value: SAVINGS - FEE_W, script: B.p2trScript(pk(skFrom("Satoshi Path · Alice spending wallet")) ) };

    // ---------- scripts ----------
    const lockNone = B.concat(B.pushData(hotPk), op(O.OP_CHECKSIG));
    const lockCsv = B.concat(op(O.OP_IF), pushNum(D), op(O.OP_CHECKSEQUENCEVERIFY, O.OP_DROP), B.pushData(hotPk), op(O.OP_CHECKSIG, O.OP_ELSE), B.pushData(coldPk), op(O.OP_CHECKSIG, O.OP_ENDIF));
    const R = { version: 2, locktime: 0, ins: [{ sequence: 0xffffffff }], outs: [{ value: SAVINGS - FEE_U - FEE_R, script: B.p2trScript(coldPk) }] };
    const Hrec = ctvHash(R);
    const unvault = B.concat(op(O.OP_IF), pushNum(D), op(O.OP_CHECKSEQUENCEVERIFY, O.OP_DROP), B.pushData(hotPk), op(O.OP_CHECKSIG, O.OP_ELSE), B.pushData(Hrec), op(CTV, O.OP_ENDIF));
    const U = { version: 2, locktime: 0, ins: [{ sequence: 0xffffffff }], outs: [{ value: SAVINGS - FEE_U, script: B.p2wshScript(B.sha256(unvault)) }] };
    const Hunv = ctvHash(U);
    const vault = B.concat(B.pushData(Hunv), op(CTV));

    let scriptsHtml = "";
    if (mode === "none") scriptsHtml = `<b>${T("输出", "Output")}:</b> ${esc(disasmCov(lockNone))}`;
    else if (mode === "csv") scriptsHtml = `<b>${T("输出", "Output")}:</b> ${esc(disasmCov(lockCsv))}<br><small>${T("热钥匙路径：币的年龄 ≥ Δ；冷钥匙路径：随时", "hot path: coin age ≥ Δ · cold path: any time")}</small>`;
    else scriptsHtml = `<b>${T("① 金库输出", "① Vault output")}:</b> ${esc(disasmCov(vault))}<br><small>${T("只允许花成解锁交易 U，其模板哈希 = ", "may only be spent by the unvault tx U, template hash = ")}${B.short(B.hex(Hunv), 8)}</small><br><b>${T("② 解锁输出（U 创建）", "② Unvault output (created by U)")}:</b> ${esc(disasmCov(unvault))}<br><small>${T("Δ 块后热钥匙可取；随时可走恢复交易 R（发往冷钥匙，模板哈希 = ", "hot key after Δ blocks · recovery tx R (to the cold key, template hash = ")}${B.short(B.hex(Hrec), 8)}${T("），R 不需要任何签名", ") at any time, and R needs no signature")}</small>`;
    $("#cv-scripts").innerHTML = scriptsHtml;

    const attempt = (who, t, label, script, witness, tx, age, keep = true) => {
      const r = runCov(script, witness, tx, age, checker(label));
      if (keep) decisive = { who, label, r };
      return r;
    };
    const say = (r) => (r.ok ? T("通过 ✓", "valid ✓") : T("被拒 ✗ — ", "rejected ✗ — ") + errText(r));

    if (scn === "amount") {
      if (mode !== "ctv") {
        L("ok", 0, T("钥匙型的锁不在乎金额：往同一个地址再存 0.3 BTC 或 0.6 BTC，都能照常花。", "Key-based locks don't care about amounts: a second deposit of 0.3 or 0.6 BTC to the same address spends normally."));
        const r = attempt("Alice", 0, "normal-none", mode === "none" ? lockNone : lockCsv, mode === "none" ? [sign("normal-none", hotSk)] : [sign("normal-none", coldSk), new Uint8Array(0)], null, A);
        L(r.ok ? "ok" : "bad", 0, T("Alice 花掉第二笔存款：", "Alice spends the second deposit: ") + say(r));
        outcome = "ok"; events = [{ t: 0, label: T("花费", "spend"), cls: "ok" }];
      } else {
        const need = SAVINGS - FEE_U;
        L("warn", 0, T(`契约把 U 的输出写死为 ${sats(need)}。有人往同一个金库地址又存了一笔：`, `The covenant fixes U's output at ${sats(need)}. Someone sends another deposit to the same vault address:`));
        for (const dep of [30000000, 60000000]) {
          const r = attempt("Alice", 0, "amount", vault, [], U, 0);
          if (dep < need) L("bad", 0, T(`存入 ${sats(dep)}：模板仍匹配（${r.ok ? "✓" : "✗"}），但输出 ${sats(need)} 大于输入，这笔 U 永远无效——币被永久卡住。`, `Deposit ${sats(dep)}: the template still matches (${r.ok ? "✓" : "✗"}), but the output ${sats(need)} exceeds the input, so U is invalid forever — the coins are stuck for good.`));
          else L("warn", 0, T(`存入 ${sats(dep)}：U 有效，但多出来的 ${sats(dep - need)} 全部变成矿工费。`, `Deposit ${sats(dep)}: U is valid, but the extra ${sats(dep - need)} all goes to the miner as a fee.`));
        }
        L("warn", 0, T("这就是纯模板契约的“地址复用陷阱”：金额必须在建库时就精确确定。OP_VAULT、OP_CCV 这类提案想解决的正是这个问题。", "This is the template covenant's address-reuse trap: amounts must be fixed exactly when the vault is built. Proposals such as OP_VAULT and OP_CCV set out to fix exactly this."));
        outcome = "stuck"; events = [{ t: 0, label: T("误存", "bad deposit"), cls: "bad" }];
      }
    } else if (mode === "none") {
      if (scn === "attack") {
        const r = attempt("Mallory", 0, "mal-none", lockNone, [sign("mal-none", hotSk)], null, A);
        L("bad", 0, T("Mallory 用偷来的热钥匙签名，把 0.5 BTC 发往自己的地址：", "Mallory signs with the stolen hot key and sends the 0.5 BTC to an address of their own: ") + say(r));
        L("bad", 0, T("Alice 最多只能拿同一把钥匙发一笔更高手续费的交易去抢——一场拍卖，不是保护。", "At best Alice can race with a higher-fee transaction signed by the same key — an auction, not a defense."));
        outcome = "stolen"; events = [{ t: 0, label: T("被盗", "stolen"), cls: "bad" }];
      } else {
        const r = attempt("Alice", 0, "alice-none", lockNone, [sign("alice-none", hotSk)], null, A);
        L("ok", 0, T("Alice 签名即可花费：", "Alice signs and spends: ") + say(r) + T("（方便，但谁拿到钥匙谁就能花）", " (convenient — but whoever holds the key can spend)"));
        outcome = "ok"; events = [{ t: 0, label: T("取出", "withdrawn"), cls: "ok" }];
      }
    } else if (mode === "csv") {
      if (scn === "attack") {
        const wait = Math.max(0, D - A);
        L("warn", -A, T(`时间锁的时钟从存入那一刻开始：币已存在 ${A.toLocaleString("en-US")} 块。`, `A relative timelock's clock starts at the deposit: the coin is already ${A.toLocaleString("en-US")} blocks old.`));
        if (wait > 0) {
          const r0 = attempt("Mallory", 0, "mal-csv", lockCsv, [sign("mal-csv", hotSk), Uint8Array.of(1)], null, A, false);
          L("warn", 0, T("Mallory 现在就试：", "Mallory tries right away: ") + say(r0));
          L("warn", 0, T(`被拒的交易不会上链，也不会留下任何公开警报。Mallory 只需安静等 ${wait} 块。`, `A rejected transaction never reaches the chain and raises no public alarm. Mallory just waits quietly for ${wait} blocks.`));
        }
        const r = attempt("Mallory", wait, "mal-csv", lockCsv, [sign("mal-csv", hotSk), Uint8Array.of(1)], null, A + wait);
        L("bad", wait, T(`第 ${wait} 块：Mallory 走热钥匙路径：`, `Block ${wait}: Mallory takes the hot-key path: `) + say(r));
        L("bad", wait, T("Alice 手里的冷钥匙本可以随时救场，但 Alice 根本不知道出事了——除非碰巧自己发现钥匙被盗。", "Alice's cold key could have rescued the coins at any time, but nothing warned Alice — unless Alice happened to notice the stolen key some other way."));
        outcome = "stolen"; events = [{ t: -Math.min(A, D * 2), shown: -A, label: T("存入", "deposit"), cls: "blue" }, { t: wait, label: T("被盗", "stolen"), cls: "bad" }];
      } else {
        const wait = Math.max(0, D - A);
        const r = attempt("Alice", wait, "alice-csv", lockCsv, [sign("alice-csv", hotSk), Uint8Array.of(1)], null, A + wait);
        L("ok", wait, (wait ? T(`再等 ${wait} 块后，`, `After ${wait} more blocks, `) : T("币早就够老了，", "The coin is old enough already, so ")) + T("Alice 用热钥匙取钱：", "Alice withdraws with the hot key: ") + say(r));
        L("warn", wait, T("注意：一旦币的年龄超过 Δ，这把“锁”对小偷和对 Alice 一样形同虚设。", "Note: once the coin is older than Δ, this lock stops Mallory no better than it stops Alice."));
        outcome = "ok"; events = [{ t: wait, label: T("取出", "withdrawn"), cls: "ok" }];
      }
    } else { // ctv
      const W = (dest) => ({ version: 2, locktime: 0, ins: [{ sequence: D }], outs: [dest] });
      if (scn === "attack") {
        const M = { version: 2, locktime: 0, ins: [{ sequence: 0xfffffffd }], outs: [toMal] };
        const r1 = attempt("Mallory", 0, "mal-direct", vault, [], M, 0, false);
        L("bad", 0, T("Mallory 想直接把金库里的币发给自己：", "Mallory tries to send the vault's coins straight to themself: ") + say(r1));
        const r2 = attempt("Mallory", 0, "trigger", vault, [], U, 0, false);
        L("warn", 0, T("Mallory 只能广播契约允许的唯一一笔：解锁交易 U。", "The only spend the covenant allows is the unvault tx U, so Mallory broadcasts it: ") + say(r2) + T(" 这笔交易公开上链，警报响了。", " It lands on chain in public: the alarm goes off."));
        const r3 = attempt("Mallory", 1, "mal-hot", unvault, [sign("mal-hot", hotSk), Uint8Array.of(1)], W(toMal), 1, false);
        L("warn", 1, T("第 1 块：Mallory 用热钥匙从解锁输出取钱：", "Block 1: Mallory tries the hot-key path on the unvault output: ") + say(r3));
        if (react < D) {
          const rr = attempt("Alice", react, "recover", unvault, [new Uint8Array(0)], R, react);
          L("ok", react, T(`第 ${react} 块：Alice 的监控服务广播恢复交易 R（走 ELSE 分支，无需签名）：`, `Block ${react}: Alice's watchtower broadcasts recovery tx R (ELSE branch, no signature needed): `) + say(rr));
          L("ok", react, T(`${sats(SAVINGS - FEE_U - FEE_R)} 回到冷钥匙。等到第 ${D} 块时间锁到期，解锁输出早已花掉，Mallory 什么也拿不到。`, `${sats(SAVINGS - FEE_U - FEE_R)} is back under the cold key. When the delay expires at block ${D}, the unvault output is long gone and Mallory gets nothing.`));
          outcome = "recovered";
          events = [{ t: 0, label: T("U 上链", "U confirms"), cls: "blue" }, { t: react, label: T("收回", "recovered"), cls: "ok" }, { t: D, label: T("热钥匙解锁", "hot key unlocks"), cls: "bad" }];
        } else {
          const rm = attempt("Mallory", D, "mal-hot2", unvault, [sign("mal-hot2", hotSk), Uint8Array.of(1)], W(toMal), D);
          L("bad", D, T(`第 ${D} 块：延时到期，Alice 还没反应。Mallory 的热钥匙取款：`, `Block ${D}: the delay expires before Alice reacts. Mallory's hot-key withdrawal: `) + say(rm));
          L("bad", react, T(`第 ${react} 块：Alice 的恢复交易来晚了——它要花的输出已经不存在。`, `Block ${react}: Alice's recovery comes too late — the output it spends no longer exists.`));
          outcome = "stolen";
          events = [{ t: 0, label: T("U 上链", "U confirms"), cls: "blue" }, { t: D, label: T("被盗", "stolen"), cls: "bad" }, { t: react, label: T("太迟", "too late"), cls: "muted" }];
        }
      } else {
        attempt("Alice", 0, "trigger", vault, [], U, 0, false);
        L("ok", 0, T("Alice 广播解锁交易 U，开始提款。", "Alice broadcasts the unvault tx U to start a withdrawal."));
        const early = Math.max(1, D - 1);
        const r1 = attempt("Alice", early, "alice-early", unvault, [sign("alice-early", hotSk), Uint8Array.of(1)], W(toAlice), early, false);
        L("warn", early, T(`第 ${early} 块就想取：`, `At block ${early} Alice tries early: `) + say(r1));
        const r2 = attempt("Alice", D, "alice-ok", unvault, [sign("alice-ok", hotSk), Uint8Array.of(1)], W(toAlice), D);
        L("ok", D, T(`第 ${D} 块：`, `At block ${D}: `) + say(r2) + T(`。代价：每次取钱都要等 Δ 块（约 ${(D / 6).toFixed(0)} 小时），并多付一笔交易的手续费。`, `. The price: every withdrawal waits Δ blocks (about ${(D / 6).toFixed(0)} hours) and pays for one extra transaction.`));
        outcome = "ok"; events = [{ t: 0, label: T("U 上链", "U confirms"), cls: "blue" }, { t: D, label: T("取出", "withdrawn"), cls: "ok" }];
      }
    }

    $("#cv-log").innerHTML = log.map((x) => `<div class="${x.cls === "bad" ? "bad" : x.cls === "ok" ? "ok" : "warn"}">${esc(x.text)}</div>`).join("");
    drawTimeline(events, D);

    const res = { stolen: [T("被盗 ✗", "Stolen ✗"), "neg"], recovered: [T("已收回 ✓", "Recovered ✓"), "pos"], ok: [T("取款成功", "Withdrawn"), "pos"], stuck: [T("金额陷阱", "Amount trap"), "neg"] }[outcome];
    const windowBlocks = mode === "ctv" ? D - react : mode === "csv" ? Math.max(0, D - A) : 0;
    $("#cv-stats").innerHTML = `
      <div class="stat"><div class="k">${T("结局", "Outcome")}</div><div class="v ${res[1]}">${res[0]}</div></div>
      <div class="stat"><div class="k">${T("Alice 的余量", "Alice's margin")}</div><div class="v ${scn !== "attack" ? "" : windowBlocks > 0 ? "pos" : "neg"}">${scn !== "attack" ? "—" : windowBlocks + " " + T("块", "blocks")}</div><div class="s">${mode === "ctv" ? T("Δ − 反应时间", "Δ − reaction time") : T("没有链上警报", "no on-chain alarm")}</div></div>
      <div class="stat"><div class="k">${T("链上交易数（正常取款）", "On-chain txs per withdrawal")}</div><div class="v">${mode === "ctv" ? 2 : 1}</div><div class="s">${mode === "ctv" ? T("U + 取款", "U + withdrawal") : T("直接花", "direct spend")}</div></div>`;

    const d = decisive;
    if (!d) { $("#cv-trace").innerHTML = T("（这一情景没有需要展示的轨迹）", "(no trace for this scenario)"); return; }
    const rows = d.r.steps.map((s) => `<tr><td>${esc(s.op)}</td><td>${s.stack.length ? esc(s.stack.slice(-2).map((h) => (h === "" ? "∅" : B.short(h, 5))).join("  ")) : "∅"}</td><td>${esc(trNote(s.note || ""))}</td></tr>`).join("");
    $("#cv-trace").innerHTML = `<div>${esc(d.who)} · ${d.r.ok ? T("通过 ✓", "valid ✓") : T("失败 ✗：", "failed ✗: ") + esc(errText(d.r))}</div>
      <div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:12px"><tr><th style="text-align:left">${T("操作", "op")}</th><th style="text-align:left">${T("栈顶两项", "top of stack")}</th><th style="text-align:left">${T("说明", "note")}</th></tr>${rows}</table></div>`;
  }

  function drawTimeline(events, D) {
    const ts = events.map((e) => e.t).concat([0, D]);
    const lo = Math.min(...ts), hi = Math.max(...ts);
    const span = Math.max(hi - lo, 1);
    const W = 640, x0 = 40, x1 = 600;
    const X = (t) => x0 + ((t - lo) / span) * (x1 - x0);
    const cls = { ok: ["fx-fill-green", "fx-t-ok"], bad: ["fx-fill-red", "fx-t-bad"], blue: ["fx-fill-blue", "fx-t-blue"], muted: ["fx-fill-muted", "fx-t-sm"] };
    let g = `<line x1="${x0}" y1="60" x2="${x1}" y2="60" class="fx-axis"/>`;
    if (mode === "ctv" && scn !== "amount") g += `<rect x="${X(0)}" y="52" width="${Math.max(2, X(D) - X(0))}" height="16" rx="3" class="fx-hl"/><text x="${(X(0) + X(D)) / 2}" y="86" text-anchor="middle" class="fx-t-sm">${T("延时 Δ：只有恢复路径可用", "delay Δ: only the recovery path works")}</text>`;
    events.forEach((e, i) => {
      const [c, tc] = cls[e.cls] || cls.muted;
      const y = i % 2 ? 36 : 24;
      g += `<circle cx="${X(e.t).toFixed(1)}" cy="60" r="6" class="${c}"/><text x="${X(e.t).toFixed(1)}" y="${y}" text-anchor="middle" class="${tc}">${esc(e.label)} · ${e.shown ?? e.t}</text>`;
    });
    $("#cv-timeline").innerHTML = `<div class="chart"><svg viewBox="0 0 ${W} 96" role="img" aria-label="${T("时间线", "timeline")}">${g}</svg></div>`;
  }
  run();
}
