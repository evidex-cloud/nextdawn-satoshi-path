// Main demo · capstone — a full-stack explorer of Alice's REAL transaction (ALICE_TX in _cast.js).
// Pick a layer (money, keys, script, bytes, signature, fee, mempool/policy, block/PoW, confirmations,
// privacy, Lightning) and every number shown is computed live by the shared engine _btc.js:
// BIP39/BIP32 derivation, HASH160 + Bech32, a traced Script run with real ECDSA checks, BIP143 sighash,
// weight/vsize, a real Merkle proof, difficulty → expected hashes, and the whitepaper attack formula.
import * as B from "./_btc.js";
import { seg, onSeg, slider, tex, typeset, fmt, texNum, hexView, esc, lineChart } from "./_viz.js";
import { ALICE, BOB, ALICE_UTXOS, PAYMENT, ALICE_TX, NET_2026, PRICE_USD } from "./_cast.js";

const LAYERS = [
  ["money", "💵", "货币", "Money", "④"],
  ["keys", "🔑", "钥匙", "Keys", "①"],
  ["script", "🔒", "脚本", "Script", "①"],
  ["bytes", "🧱", "字节", "Bytes", "③"],
  ["sig", "✍️", "签名", "Signature", "①"],
  ["fee", "🪙", "手续费", "Fee", "④"],
  ["mempool", "📡", "交易池与政策", "Mempool & policy", "③"],
  ["block", "⛏️", "区块与工作量", "Block & PoW", "②"],
  ["conf", "⏳", "确认与攻击", "Confirmations", "② ④"],
  ["privacy", "🕵️", "隐私", "Privacy", "①"],
  ["ln", "⚡", "闪电替代", "Lightning", "① ③"],
];

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const nf = (n) => Number(n).toLocaleString("en-US");
  const tn = (n) => nf(n).replace(/,/g, "{,}"); // thousands separators inside TeX
  const usd = (sats) => (sats * PRICE_USD) / 1e8;

  // ---------- real data, computed once ----------
  const { tx, fields } = B.parseTx(ALICE_TX.hex);
  const W = B.txWeight(tx);
  const ins = tx.inputs.map((inp, i) => {
    const [sigB, pk] = inp.witness;
    const h = B.hash160(pk);
    const scriptCode = B.p2wpkhScriptCode(h);
    const sh = B.sighashSegwitV0(tx, i, scriptCode, ALICE_UTXOS[i].value, 1);
    const sig = B.derDecode(sigB.slice(0, -1));
    const Q = B.parsePubkey(pk);
    return { i, pk, h, scriptCode, sh, sigB, sig, Q, addr: B.p2wpkhAddress(pk), value: ALICE_UTXOS[i].value, ok: B.ecdsaVerify(sh.hash, sig, Q) };
  });
  const outs = tx.outputs.map((o) => ({ ...o, addr: B.segwitAddress(o.script.slice(2), 0) }));
  const sumIn = ins.reduce((a, x) => a + x.value, 0), sumOut = outs.reduce((a, o) => a + o.value, 0), fee = sumIn - sumOut;
  const who = (addr) => (addr === BOB.receive[0] ? "Bob" : ALICE.receive.includes(addr) || ALICE.change.includes(addr) ? "Alice" : "?");

  root.innerHTML = `<div class="demo">
    <div class="demo-head">🧭 ${T("Alice 的交易 · 逐层剖开", "Alice's transaction · layer by layer")} <small>txid ${B.short(ALICE_TX.txid, 8)} · ${T("全部数据由引擎现场计算", "every number computed live by the engine")}</small></div>
    <div class="demo-block">${seg("cap-layer", LAYERS.map(([id, ic, zh, e]) => [id, `${ic} ${T(zh, e)}`]), "money")}</div>
    <div id="cap-panel"></div>
    <p class="demo-tip">${T("从“货币”一路点到“闪电替代”：每一层都只相信下一层交来的数据，并且再验一遍。试试“签名”层把金额改成 80,001 聪，或在“脚本”层篡改一个签名字节，看验证怎样立刻失败。", "Click from “Money” down to “Lightning”: each layer trusts only what the layer below hands it, and checks it again. In the Signature layer, change the amount to 80,001 sats, or tamper with a signature byte in the Script layer, and watch verification fail at once.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const panel = $("#cap-panel");
  let layer = "money";
  onSeg(root, "cap-layer", (v) => { layer = v; render(); });

  const head = (id) => {
    const L = LAYERS.find((x) => x[0] === id);
    return `<div class="demo-row"><b>${L[1]} ${T(L[2], L[3])}</b><span class="tag hl">${T("钥匙", "Key")} ${L[4]}</span></div>`;
  };
  const stat = (k, v, s = "", cls = "") => `<div class="stat"><div class="k">${k}</div><div class="v ${cls}">${v}</div>${s ? `<div class="s">${s}</div>` : ""}</div>`;
  const kv = (rows) => `<div class="kv">${rows.map(([k, v, hl]) => `<span class="k">${k}</span><span class="v${hl ? " hl" : ""}">${v}</span>`).join("")}</div>`;
  const ok = (b) => (b ? `<span class="tag ok">✓</span>` : `<span class="tag bad">✗</span>`);
  const lessons = (zh, e) => `<div class="demo-meta">📚 ${T("对应课程：", "Lessons: ")}${T(zh, e)}</div>`;

  const R = {
    money() {
      return `${head("money")}
        <div class="stat-row">
          ${stat(T("付给 Bob", "Paid to Bob"), `${nf(PAYMENT.amount)} sat`, `= ${(PAYMENT.amount / 1e8).toFixed(3)} BTC ≈ USD ${usd(PAYMENT.amount).toFixed(0)}`, "acc")}
          ${stat(T("输入合计", "Inputs total"), `${nf(sumIn)} sat`, `${nf(ins[0].value)} + ${nf(ins[1].value)}`)}
          ${stat(T("找零", "Change"), `${nf(outs[1].value)} sat`, T("回到 Alice 的新地址", "back to a fresh Alice address"))}
          ${stat(T("手续费", "Fee"), `${nf(fee)} sat`, `≈ USD ${usd(fee).toFixed(2)}`)}
        </div>
        <div class="demo-grid">
          <div class="demo-block"><div class="demo-label">${T("付款前：Alice 的 UTXO", "Before: Alice's UTXOs")}</div>
            <div class="coins">${ins.map((x, i) => `<span class="coin">${nf(x.value)} sat · ${B.short(x.addr, 6)}<br><small>${en ? ALICE_UTXOS[i].story.en : ALICE_UTXOS[i].story.zh}</small></span>`).join("")}</div></div>
          <div class="demo-block"><div class="demo-label">${T("付款后：新产生的 UTXO", "After: the new UTXOs")}</div>
            <div class="coins">${outs.map((o) => `<span class="coin sel">${nf(o.value)} sat · ${B.short(o.addr, 6)}<br><small>${who(o.addr)}</small></span>`).join("")}</div></div>
        </div>
        ${tex(`\\underbrace{${tn(ins[0].value)} + ${tn(ins[1].value)}}_{\\text{${T("旧币", "old coins")}}} = \\underbrace{${tn(outs[0].value)} + ${tn(outs[1].value)}}_{\\text{${T("新币", "new coins")}}} + \\underbrace{${tn(fee)}}_{\\text{${T("手续费", "fee")}}}`, true)}
        <div class="demo-meta">${T(`示意价 1 BTC = ${nf(PRICE_USD)} 美元（仅为方便计算）。截至 ${NET_2026.asOf}，已挖出约 ${(NET_2026.supplyBTC / 1e6).toFixed(2)} M BTC；这笔付款是其中的 0.001 BTC。`, `Illustrative price 1 BTC = USD ${nf(PRICE_USD)} (for easy arithmetic only). As of ${NET_2026.asOf}, about ${(NET_2026.supplyBTC / 1e6).toFixed(2)} M BTC had been mined; this payment moves 0.001 BTC of it.`)}</div>
        ${lessons("货币是什么 · UTXO 模型 · 2100 万与减半", "What money is · The UTXO model · 21 million and the halvings")}`;
    },
    keys() {
      return `${head("keys")}
        <div class="demo-label">${T("从见证里的公钥出发（无需私钥，任何人都能算）", "Start from the public key in the witness (no private key needed; anyone can compute this)")}</div>
        ${ins.map((x) => kv([
          [T(`输入 ${x.i} 公钥 Q`, `Input ${x.i} public key Q`), B.hex(x.pk)],
          ["HASH160(Q)", B.hex(x.h)],
          [T("Bech32 地址", "Bech32 address"), `${x.addr} ${ok(x.addr === ALICE_UTXOS[x.i].address)}`, true],
        ])).join("")}
        <div class="demo-btns"><button class="demo-btn" id="cap-derive">🌱 ${T("从 Alice 的公开教学助记词真实派生（BIP39 → BIP32 → BIP84）", "Derive for real from Alice's public teaching mnemonic (BIP39 → BIP32 → BIP84)")}</button></div>
        <div id="cap-derive-out" class="demo-meta">${T("约需 0.3 秒（PBKDF2 2048 轮）。", "Takes about 0.3 s (2,048 rounds of PBKDF2).")}</div>
        <div class="demo-warn">${T("⚠️ 教学助记词是公开的，永远不要往这些地址转真钱。", "⚠️ The teaching mnemonic is public. Never send real coins to these addresses.")}</div>
        <div class="demo-meta">${tex(`Q = d \\cdot G`)} · ${T("猜中一个私钥的概率约为", "the chance of guessing a private key is about")} ${tex(`1/n \\approx 8.6 \\times 10^{-78}`)}</div>
        ${lessons("私钥、公钥与地址 · 椭圆曲线 · 助记词 · HD 钱包 · 派生路径", "Keys and addresses · Elliptic curves · Mnemonics · HD wallets · Derivation paths")}`;
    },
    script() {
      return `${head("script")}
        <div class="demo-row">${seg("cap-sin", [["0", T("输入 0（80,000 聪）", "Input 0 (80,000 sats)")], ["1", T("输入 1（45,000 聪）", "Input 1 (45,000 sats)")]], "0")}
          <label class="demo-check"><input type="checkbox" id="cap-tamper"> ${T("篡改签名的一个字节", "Tamper with one signature byte")}</label></div>
        <div id="cap-script-out"></div>
        ${lessons("Script · 地址类型 · 隔离见证", "Script · Address types · SegWit")}`;
    },
    bytes() {
      const cls = (n) => (/version|locktime/.test(n) ? 0 : /marker/.test(n) ? 5 : /witness/.test(n) ? 4 : /^out/.test(n) ? 2 : /^in/.test(n) ? 1 : 3);
      const fs = fields.filter((f) => f.end > f.start);
      return `${head("bytes")}
        <div class="demo-label">${T("点任意一段字节，看它是什么", "Click any run of bytes to see what it is")}</div>
        ${hexView(fs.map((f) => ({ hex: ALICE_TX.hex.slice(2 * f.start, 2 * f.end), name: f.name, cls: cls(f.name) })))}
        <div id="cap-field" class="detail">${T("蓝 = 输入，绿 = 输出，青 = 见证，橙 = 版本/锁定时间，紫 = 计数，红 = SegWit 标记", "blue = inputs, green = outputs, teal = witness, orange = version/locktime, purple = counts, red = SegWit marker")}</div>
        <div class="stat-row">
          ${stat(T("基础字节", "Base bytes"), W.base)}
          ${stat(T("总字节", "Total bytes"), W.total)}
          ${stat(T("重量", "Weight"), `${W.weight} WU`, `3 × ${W.base} + ${W.total}`, "acc")}
          ${stat("vsize", `${W.vsize} vB`, `⌈${W.weight} / 4⌉`)}
        </div>
        ${kv([["txid", `${B.txid(tx)} ${ok(B.txid(tx) === ALICE_TX.txid)}`, true], ["wtxid", B.wtxid(tx)]])}
        <div class="demo-meta">${T("txid = 基础字节的 SHA256d，再把字节反过来显示；见证不参与 txid，所以签名编码改不动它。", "txid = SHA256d of the base bytes, displayed byte-reversed; the witness is excluded, so re-encoding a signature can't change it.")}</div>
        ${lessons("逐字节读懂一笔交易 · 数学工具箱 · 手续费", "Reading a transaction byte by byte · The math toolkit · Fees")}`;
    },
    sig() {
      return `${head("sig")}
        <div class="demo-row">${seg("cap-gin", [["0", T("输入 0", "Input 0")], ["1", T("输入 1", "Input 1")]], "0")}</div>
        <div class="demo-block">${slider("cap-amt", T("签名时声明的币金额（聪）", "Amount of the coin as signed (sats)"), 0, 2, 1, 1)}</div>
        <div id="cap-sig-out"></div>
        ${lessons("数字签名 · 签名哈希 · 隔离见证", "Digital signatures · Sighash · SegWit")}`;
    },
    fee() {
      return `${head("fee")}
        <div class="demo-block">${slider("cap-rate", T("费率（聪/vB）", "Fee rate (sat/vB)"), 0.1, 50, 0.1, 5)}</div>
        <div id="cap-fee-out"></div>
        ${lessons("手续费 · 交易池 · Alice 付款给 Bob", "Fees · The mempool · Alice pays Bob")}`;
    },
    mempool() {
      const dustP2WPKH = (31 + (32 + 4 + 1 + Math.floor(107 / 4) + 4)) * 3;
      const rows = [
        [T("输入存在且未被花费", "Inputs exist and are unspent"), T("在教学 UTXO 集里", "present in the teaching UTXO set"), true, "c"],
        [T("两个签名都有效", "Both signatures valid"), ins.map((x) => (x.ok ? "✓" : "✗")).join(" "), ins.every((x) => x.ok), "c"],
        [T("输入 ≥ 输出", "Inputs ≥ outputs"), `${nf(sumIn)} ≥ ${nf(sumOut)}`, sumIn >= sumOut, "c"],
        [T("锁定时间已到", "Locktime reached"), `nLockTime = ${tx.locktime}`, tx.locktime === 0, "c"],
        [T("标准输出类型", "Standard output types"), outs.map(() => "P2WPKH").join(", "), outs.every((o) => o.script.length === 22 && o.script[0] === 0 && o.script[1] === 20), "p"],
        [T("没有粉尘输出", "No dust outputs"), `min ${nf(Math.min(...outs.map((o) => o.value)))} ≥ ${dustP2WPKH}`, outs.every((o) => o.value >= dustP2WPKH), "p"],
        [T("费率 ≥ 最低转发费", "Fee rate ≥ min relay fee"), `${(fee / W.vsize).toFixed(2)} ≥ 0.1 sat/vB`, fee / W.vsize >= 0.1, "p"],
        [T("重量 ≤ 400,000 WU", "Weight ≤ 400,000 WU"), `${W.weight} WU`, W.weight <= 400000, "p"],
      ];
      const rbf = tx.inputs.some((i) => i.sequence < 0xfffffffe);
      return `${head("mempool")}
        <div class="demo-log">${rows.map(([k, v, good, kind]) => `<div class="${good ? "ok" : "bad"}">${good ? "✓" : "✗"} <b>${k}</b> · ${v} <span class="tag ${kind === "c" ? "hl" : ""}">${kind === "c" ? T("共识", "consensus") : T("政策", "policy")}</span></div>`).join("")}
          <div class="warn">ℹ️ nSequence = 0x${tx.inputs[0].sequence.toString(16)} → ${rbf ? T("发出了 BIP125 可替换信号；而且自 Core 29.0 起完全 RBF 无条件生效", "signals BIP125 replaceability; and since Core 29.0 full RBF applies unconditionally anyway") : ""}</div></div>
        <div class="demo-block">${slider("cap-backlog", T("交易池积压（百万 vB）", "Mempool backlog (million vB)"), 0.5, 30, 0.5, 4)}</div>
        <div id="cap-mp-out"></div>
        ${lessons("P2P 网络 · 交易池 · 政策 ≠ 共识", "The P2P network · The mempool · Policy ≠ consensus")}`;
    },
    block() {
      return `${head("block")}
        <div class="demo-block">${slider("cap-ntx", T("区块里的交易数", "Transactions in the block"), 2, 4000, 1, 4000)}</div>
        <div id="cap-blk-out"></div>
        ${lessons("默克尔树 · 区块头 · 目标值与难度 · 币基交易", "Merkle trees · The block header · Target and difficulty · The coinbase")}`;
    },
    conf() {
      return `${head("conf")}
        <div class="demo-grid">
          <div class="demo-block">${slider("cap-q", T("Mallory 的算力占比 q（%）", "Mallory's hashrate share q (%)"), 1, 49, 1, 10)}</div>
          <div class="demo-block">${slider("cap-z", T("Bob 等待的确认数 z", "Confirmations Bob waits for, z"), 0, 10, 1, 1)}</div>
        </div>
        <div id="cap-conf-out"></div>
        ${lessons("最长链、重组与 51% 攻击 · 出块的随机性 · 博弈论 · 安全预算", "Most work wins · The randomness of blocks · Game theory · The security budget")}`;
    },
    privacy() {
      const round = (v) => v % 1000 === 0;
      const reuse = outs.some((o) => ins.some((x) => x.addr === o.addr));
      const maxCoin = Math.max(...ins.map((x) => x.value));
      return `${head("privacy")}
        <div class="demo-log">
          <div class="bad">🔗 ${T("共同输入：", "Common inputs: ")}${ins.map((x) => B.short(x.addr, 6)).join(" + ")} → ${T("被归为同一主人", "grouped as one owner")}</div>
          <div class="warn">🧮 ${T("能否只用一枚币付款？", "Could one coin have paid alone?")} ${nf(maxCoin)} &lt; ${nf(PAYMENT.amount + fee)} → ${T("不能，只好合并", "no, so they had to be merged")}</div>
          ${outs.map((o) => `<div class="${round(o.value) ? "ok" : "warn"}">🎯 ${nf(o.value)} sat · ${round(o.value) ? T("整数 → 像付款", "round → looks like the payment") : T("零头 → 像找零", "odd → looks like change")} <span class="tag">${who(o.addr)}</span></div>`).join("")}
          <div class="${reuse ? "bad" : "ok"}">♻️ ${T("地址复用：", "Address reuse: ")}${reuse ? T("有", "yes") : T("没有", "none")}</div>
          <div class="warn">🧬 ${T("钱包指纹：", "Wallet fingerprint: ")}version ${tx.version} · nLockTime ${tx.locktime} · nSequence 0x${tx.inputs[0].sequence.toString(16)} · ${T("两个输出同为 P2WPKH", "both outputs P2WPKH")}</div>
        </div>
        <label class="demo-check"><input type="checkbox" id="cap-payjoin"> ${T("改用 PayJoin：Bob 也拿出一枚自己的币（示意 30,000 聪）", "Use PayJoin instead: Bob also contributes one of Bob's own coins (illustrative 30,000 sats)")}</label>
        <div id="cap-pj-out" class="detail"></div>
        ${lessons("链上隐私 · 隐私工具", "On-chain privacy · Privacy tools")}`;
    },
    ln() {
      return `${head("ln")}
        <div class="demo-grid-3">
          <div class="demo-block">${slider("cap-base", T("基础费（聪）", "Base fee (sats)"), 0, 10, 1, 1)}</div>
          <div class="demo-block">${slider("cap-ppm", T("比例费（ppm）", "Proportional fee (ppm)"), 0, 2000, 10, 100)}</div>
          <div class="demo-block">${slider("cap-hops", T("中间节点数", "Intermediate nodes"), 1, 4, 1, 1)}</div>
        </div>
        <div id="cap-ln-out"></div>
        <div class="demo-btns"><button class="demo-btn" id="cap-inv">🧾 ${T("Bob 生成新发票（真实 SHA-256）", "Bob creates a new invoice (real SHA-256)")}</button></div>
        <div id="cap-inv-out" class="kv"></div>
        ${lessons("支付通道 · 闪电网络 · 二层信任光谱", "Payment channels · The Lightning Network · The L2 trust spectrum")}`;
    },
  };

  // ---------- interactive parts ----------
  function wire() {
    if (layer === "keys") {
      $("#cap-derive").addEventListener("click", async () => {
        const btn = $("#cap-derive"); btn.disabled = true;
        $("#cap-derive-out").textContent = T("派生中…", "Deriving…");
        await new Promise((r) => setTimeout(r, 20));
        const m = B.masterFromSeed(B.mnemonicToSeed(ALICE.mnemonic));
        const paths = ["m/84'/0'/0'/0/0", "m/84'/0'/0'/0/1", "m/84'/0'/0'/1/0"];
        const rows = paths.map((p) => { const n = B.derivePath(m, p); return [p, n]; });
        if (!root.isConnected || layer !== "keys") return;
        $("#cap-derive-out").innerHTML = `<div class="kv">${[
          [T("助记词", "Mnemonic"), ALICE.mnemonic.split(" ").slice(0, 3).join(" ") + " …"],
          [T("主密钥指纹", "Master fingerprint"), B.hex(B.hash160(B.pubkeyBytes(m.pubPt)).slice(0, 4))],
          ...rows.map(([p, n]) => [p, `${B.p2wpkhAddress(n.pub)} ${ok([...ALICE.receive, ...ALICE.change].includes(B.p2wpkhAddress(n.pub)))}<br><small>d = ${n.priv.toString(16).padStart(64, "0").slice(0, 6)}… · Q = ${B.hex(n.pub).slice(0, 12)}…</small>`]),
        ].map(([k, v]) => `<span class="k">${k}</span><span class="v">${v}</span>`).join("")}</div>
        <div class="demo-meta">${T("输入 0 的公钥与 /0/0 派生结果一致：", "Input 0's public key matches the /0/0 derivation: ")}${ok(B.hex(rows[0][1].pub) === B.hex(ins[0].pk))} · ${T("输入 1 与 /0/1 一致：", "input 1 matches /0/1: ")}${ok(B.hex(rows[1][1].pub) === B.hex(ins[1].pk))} · ${T("找零地址来自 /1/0（找零链）。", "the change address comes from /1/0 (the change chain).")}</div>`;
        btn.disabled = false;
      });
    }
    if (layer === "script") {
      let sel = 0;
      const run = () => {
        const x = ins[sel], tamper = $("#cap-tamper").checked;
        const sig = Uint8Array.from(x.sigB); if (tamper) sig[10] ^= 0x01;
        const lock = B.p2wpkhScript(x.h);
        const res = B.runScript(B.parseScript(x.scriptCode), {
          stack: [sig, x.pk],
          checkSig: (s, pk) => { try { return B.ecdsaVerify(x.sh.hash, B.derDecode(s.slice(0, -1)), B.parsePubkey(pk)); } catch { return false; } },
        });
        $("#cap-script-out").innerHTML = `${kv([
          [T("被花的币的锁（scriptPubKey）", "Lock on the coin being spent (scriptPubKey)"), `${B.hex(lock)} = ${B.disasm(lock)}`],
          [T("见证 = 钥匙", "Witness = key"), `&lt;sig ${sig.length} B&gt; &lt;pubkey 33 B&gt;`],
          [T("第 1 步：HASH160(公钥) = 程序？", "Step 1: HASH160(pubkey) = program?"), ok(B.hex(B.hash160(x.pk)) === B.hex(lock.slice(2)))],
          [T("第 2 步：按 P2PKH 模板执行", "Step 2: run as the P2PKH template"), B.disasm(x.scriptCode)],
        ])}
        <div class="stepper">${res.steps.map((s, k) => `<div class="step done"><div class="sn">${k + 1}</div><div><div class="st">${esc(s.op)}</div><div class="sd">${T("栈（顶在右）：", "stack (top at right): ")}${s.stack.map((h) => (h.length > 16 ? h.slice(0, 8) + "…" : h || "∅")).join(" | ") || "∅"}${s.note ? ` · ${esc(s.note)}` : ""}</div></div></div>`).join("")}</div>
        <div class="demo-log"><div class="${res.ok ? "ok" : "bad"}">${res.ok ? T("✓ 脚本成功：这枚币可以被花", "✓ Script succeeds: the coin may be spent") : T("✗ 脚本失败：", "✗ Script fails: ") + (res.ok ? "" : esc(res.error || ""))}</div></div>`;
      };
      onSeg(root, "cap-sin", (v) => { sel = +v; run(); });
      $("#cap-tamper").addEventListener("change", run);
      $("#cap-tamper").addEventListener("click", run);
      run();
    }
    if (layer === "bytes") {
      const box = root.querySelector(".hexview");
      box.addEventListener("click", (e) => {
        const sp = e.target.closest(".hx"); if (!sp) return;
        box.querySelectorAll(".hx").forEach((x) => x.classList.toggle("on", x === sp));
        const f = fields.filter((q) => q.end > q.start)[+sp.dataset.i];
        $("#cap-field").innerHTML = `<b>${esc(f.name)}</b> · ${T("字节", "bytes")} ${f.start}–${f.end - 1} (${f.end - f.start} B)<br><span class="dk">${T("值：", "value: ")}</span><span class="addr">${esc(String(f.value).length > 70 ? String(f.value).slice(0, 70) + "…" : f.value)}</span>`;
      });
    }
    if (layer === "sig") {
      let sel = 0;
      const run = () => {
        const x = ins[sel];
        const k = +$("#cap-amt").value, amt = x.value + (k - 1);
        $("#cap-amt-v").textContent = nf(amt) + (k === 1 ? T("（真实金额）", " (the real amount)") : T("（被改过）", " (altered)"));
        const sh = B.sighashSegwitV0(tx, sel, x.scriptCode, amt, 1);
        const p = B.hex(sh.preimage);
        const parts = [["nVersion", 4], ["hashPrevouts", 32], ["hashSequence", 32], ["outpoint", 36], ["scriptCode", 26], [T("金额 amount", "amount"), 8], ["nSequence", 4], ["hashOutputs", 32], ["nLockTime", 4], ["sighash type", 4]];
        let o = 0;
        const rows = parts.map(([n, len]) => { const h = p.slice(2 * o, 2 * (o + len)); o += len; return [`${n} (${len} B)`, h.length > 24 ? h.slice(0, 24) + "…" : h, /amount/.test(n)]; });
        const z = B.bytesToBig(sh.hash), n = B.CURVE.n, sInv = B.modInv(x.sig.s, n);
        const u1 = B.mod(z * sInv, n), u2 = B.mod(x.sig.r * sInv, n);
        const P = B.pointAddFast(B.pointMul(u1), B.pointMul(u2, x.Q));
        const good = P && B.mod(P.x, n) === x.sig.r;
        $("#cap-sig-out").innerHTML = `<div class="demo-label">${T(`BIP143 原像（${sh.preimage.length} 字节）`, `BIP143 preimage (${sh.preimage.length} bytes)`)}</div>${kv(rows)}
          ${kv([["z = SHA256d(preimage)", B.hex(sh.hash), true], ["r", x.sig.r.toString(16).slice(0, 24) + "…"], ["s", `${x.sig.s.toString(16).slice(0, 24)}… · low-S ${ok(x.sig.s <= n / 2n)}`], ["u₁ = z·s⁻¹ mod n", u1.toString(16).slice(0, 24) + "…"], ["u₂ = r·s⁻¹ mod n", u2.toString(16).slice(0, 24) + "…"], ["(u₁G + u₂Q)ₓ mod n", (P ? B.mod(P.x, n).toString(16).slice(0, 24) : "∞") + "…"]])}
          ${tex(`(u_1 G + u_2 Q)_x \\bmod n ${good ? "=" : "\\neq"} r`, true)}
          <div class="demo-log"><div class="${good ? "ok" : "bad"}">${good ? T("✓ 签名有效：摘要与签名吻合", "✓ Valid: the digest matches the signature") : T("✗ 签名无效：金额一变，摘要 z 就变了，原签名作废", "✗ Invalid: change the amount and the digest z changes, so the old signature is void")}</div></div>
          <div class="demo-meta">${T("金额写进了摘要：硬件钱包因此能确信自己签的是多少钱（这是 BIP143 相对旧算法的改进之一）。", "The amount is inside the digest, so a hardware wallet knows exactly how much it is signing (one of BIP143's improvements over the legacy algorithm).")}</div>`;
        typeset($("#cap-sig-out"));
      };
      onSeg(root, "cap-gin", (v) => { sel = +v; run(); });
      $("#cap-amt").addEventListener("input", run);
      run();
    }
    if (layer === "fee") {
      const run = () => {
        const r = +$("#cap-rate").value;
        $("#cap-rate-v").textContent = r.toFixed(1) + " sat/vB";
        const f = Math.ceil(r * W.vsize);
        const legacyV = B.VSIZE.overhead.P2PKH + 2 * B.VSIZE.input.P2PKH + 2 * B.VSIZE.output.P2PKH;
        const trV = Math.ceil(B.VSIZE.overhead.P2TR + 2 * B.VSIZE.input.P2TR + 2 * B.VSIZE.output.P2TR);
        $("#cap-fee-out").innerHTML = `
          ${tex(`\\text{fee} = ${r.toFixed(1)}\\ \\tfrac{\\text{sat}}{\\text{vB}} \\times ${W.vsize}\\ \\text{vB} = ${tn(f)}\\ \\text{sat} \\approx \\text{USD}\\ ${usd(f).toFixed(2)}`, true)}
          <div class="stat-row">
            ${stat(T("Alice 实际付", "Alice actually paid"), `${nf(fee)} sat`, `${(fee / W.vsize).toFixed(2)} sat/vB`, "acc")}
            ${stat(T("最低转发费下限", "Minimum relay floor"), `≈ ${Math.ceil(0.1 * W.vsize)} sat`, "0.1 sat/vB × 209 vB")}
            ${stat(T("若用 P2PKH（约 " + legacyV + " vB）", "If P2PKH (~" + legacyV + " vB)"), `${nf(Math.ceil(r * legacyV))} sat`, T("旧地址更贵", "legacy costs more"), "neg")}
            ${stat(T("若用 P2TR（约 " + trV + " vB）", "If P2TR (~" + trV + " vB)"), `${nf(Math.ceil(r * trV))} sat`, T("输入更小、输出更大", "smaller inputs, bigger outputs"))}
          </div>
          <div class="demo-meta">${T("手续费没有专门字段：它是输入减输出。截至 2026 年 9 月，Core 默认最低转发费 0.1 聪/vB；排队位置取决于你相对别人的费率。", "The fee has no field of its own: it is inputs minus outputs. As of Sept 2026, Core's default minimum relay fee is 0.1 sat/vB; your place in the queue depends on your rate relative to everyone else's.")}</div>`;
        typeset($("#cap-fee-out"));
      };
      $("#cap-rate").addEventListener("input", run);
      run();
    }
    if (layer === "mempool") {
      const run = () => {
        const mvb = +$("#cap-backlog").value;
        $("#cap-backlog-v").textContent = mvb.toFixed(1) + " MvB";
        // a seeded, log-normal fee-rate mempool of the chosen size (vsizes 140–600 vB)
        const r = B.rng(42), total = mvb * 1e6;
        let used = 0, ahead = 0;
        while (used < total) {
          const v = 140 + Math.floor(r() * 460);
          const z = Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
          const rate = Math.exp(Math.log(3) + 1.0 * z);
          used += v; if (rate > 5) ahead += v;
        }
        const blocks = Math.floor(ahead / 1e6);
        $("#cap-mp-out").innerHTML = `<div class="stat-row">
            ${stat(T("费率高于 Alice 的积压", "Backlog paying more than Alice"), `${(ahead / 1e6).toFixed(2)} MvB`)}
            ${stat(T("排在 Alice 前面的区块数", "Blocks ahead of Alice"), blocks, T("每块约 1 MvB", "≈ 1 MvB per block"))}
            ${stat(T("预计等待", "Expected wait"), `≈ ${(blocks + 1) * 10} ${T("分钟", "min")}`, T("假设没有新交易插队", "if no new transactions cut in"), blocks ? "neg" : "pos")}
          </div><div class="demo-meta">${T("模拟的交易池：费率服从对数正态分布（中位数 3 聪/vB），固定随机种子。真实交易池见 mempool.space。", "Simulated mempool: log-normal fee rates (median 3 sat/vB), fixed random seed. For the real thing, see mempool.space.")}</div>`;
      };
      $("#cap-backlog").addEventListener("input", run);
      run();
    }
    if (layer === "block") {
      const run = () => {
        const N = +$("#cap-ntx").value;
        $("#cap-ntx-v").textContent = nf(N);
        const ids = [];
        for (let k = 0; k < N; k++) ids.push(B.hex(B.sha256(B.utf8("tx #" + k))));
        const pos = Math.max(1, Math.floor(N / 2));
        ids[pos] = ALICE_TX.txid;
        const rootH = B.merkleRoot(ids), proof = B.merkleProof(ids, pos), good = B.verifyMerkleProof(ALICE_TX.txid, proof, rootH);
        const D = NET_2026.difficultyT * 1e12, E = B.expectedHashes(D), secs = E / (NET_2026.hashrateEH * 1e18);
        const sub = B.subsidy(NET_2026.height), fees = 2200000;
        $("#cap-blk-out").innerHTML = `
          <div class="stat-row">
            ${stat(T("Alice 在第几笔", "Alice's position"), `#${pos}`, T("第 0 笔是币基", "tx #0 is the coinbase"))}
            ${stat(T("默克尔证明", "Merkle proof"), `${proof.length} ${T("个哈希", "hashes")}`, `${32 * proof.length} ${T("字节", "bytes")} = 32 × ⌈log₂ ${nf(N)}⌉`, "acc")}
            ${stat(T("证明验证", "Proof verifies"), good ? "✓" : "✗", `root ${rootH.slice(0, 10)}…`, good ? "pos" : "neg")}
            ${stat(T("占区块重量", "Share of block weight"), `${((W.weight / 4e6) * 100).toFixed(4)}%`, `${W.weight} / 4,000,000 WU`)}
          </div>
          ${tex(`\\mathbb{E}[\\text{${T("哈希次数", "hashes")}}] \\approx D \\times 2^{32} = ${texNum(D)} \\times 2^{32} \\approx ${texNum(E)} \\approx 2^{${Math.log2(E).toFixed(1)}}`, true)}
          <div class="stat-row">
            ${stat(T(`全网 ${NET_2026.hashrateEH} EH/s 下`, `At ${NET_2026.hashrateEH} EH/s`), `≈ ${(secs / 60).toFixed(1)} ${T("分钟", "min")}`, T("平均出一块", "per block on average"))}
            ${stat(T("区块补贴", "Block subsidy"), `${sub / 1e8} BTC`, T(`高度 ${nf(NET_2026.height)}`, `height ${nf(NET_2026.height)}`))}
            ${stat(T("Alice 的手续费占整块收入", "Alice's fee share of block income"), `${((fee / (sub + fees)) * 100).toFixed(5)}%`, T("按每块约 0.022 BTC 手续费", "assuming ≈ 0.022 BTC fees per block"))}
          </div>
          <div class="demo-meta">${T(`难度与算力为 ${NET_2026.asOf} 的快照。其他交易的 txid 是示意用的伪数据；Alice 的 txid 是真的。`, `Difficulty and hashrate are a ${NET_2026.asOf} snapshot. The other txids are placeholders; Alice's is real.`)}</div>`;
        typeset($("#cap-blk-out"));
      };
      $("#cap-ntx").addEventListener("change", run);
      $("#cap-ntx").addEventListener("input", () => { $("#cap-ntx-v").textContent = nf(+$("#cap-ntx").value); });
      run();
    }
    if (layer === "conf") {
      const run = () => {
        const q = +$("#cap-q").value / 100, z = +$("#cap-z").value;
        $("#cap-q-v").textContent = Math.round(q * 100) + "%"; $("#cap-z-v").textContent = z;
        const P = B.attackerSuccess(q, z);
        const blockBTC = (B.subsidy(NET_2026.height) + 2200000) / 1e8;
        const risk = (z + 1) * blockBTC;
        const pts = []; for (let k = 0; k <= 10; k++) pts.push([k, Math.max(B.attackerSuccess(q, k), 1e-12)]);
        $("#cap-conf-out").innerHTML = `
          <div class="stat-row">
            ${stat(T("Mallory 最终追上的概率", "Chance Mallory ever catches up"), P >= 0.001 ? (P * 100).toFixed(2) + "%" : P.toExponential(2), `q = ${Math.round(q * 100)}%, z = ${z}`, P < 0.001 ? "pos" : P > 0.1 ? "neg" : "acc")}
            ${stat(T("等 z 个确认的平均时间", "Average wait for z confirmations"), `${10 * z} ${T("分钟", "min")}`)}
            ${stat(T("冒险押上的出块奖励（粗算）", "Block rewards put at risk (rough)"), `≈ ${risk.toFixed(1)} BTC`, `≈ USD ${nf(Math.round(risk * PRICE_USD))} vs USD 100`)}
          </div>
          ${lineChart({ series: [{ points: pts, cls: 0, dots: true, label: T("P(q, z)，对数刻度", "P(q, z), log scale") }], xmin: 0, xmax: 10, logY: true, ymin: 1e-12, ymax: 1, H: 220, xstep: 1, xfmt: (v) => String(v), yfmt: (v) => (v >= 0.01 ? (v * 100).toFixed(0) + "%" : v.toExponential(0)), markers: [{ x: z, label: `z = ${z}` }], xlabel: T("确认数 z", "confirmations z") })}
          ${tex(`P(q,z) = 1 - \\sum_{k=0}^{z} \\frac{\\lambda^k e^{-\\lambda}}{k!}\\left(1 - (q/p)^{z-k}\\right),\\quad \\lambda = z\\,q/p`, true)}
          <div class="demo-meta">${q >= 0.5 ? "" : T("白皮书第 11 节的公式。算力占比 q 一旦达到 50%，追上的概率就是 1。", "The formula from section 11 of the whitepaper. Once q reaches 50%, catching up becomes certain.")}</div>`;
        typeset($("#cap-conf-out"));
      };
      $("#cap-q").addEventListener("input", run); $("#cap-z").addEventListener("input", run);
      run();
    }
    if (layer === "privacy") {
      const run = () => {
        const pj = $("#cap-payjoin").checked;
        $("#cap-pj-out").innerHTML = pj
          ? T("PayJoin 后：输入 = Alice 的 80,000 + 45,000 + <b>Bob 的 30,000</b>；输出 = Bob 130,000 + Alice 找零 23,955。Eve 仍会按“共同输入”把三枚币归给同一人，于是<b>推断错了</b>；付款金额也不再是一眼可见的 100,000。", "After PayJoin: inputs = Alice's 80,000 + 45,000 + <b>Bob's 30,000</b>; outputs = Bob 130,000 + Alice's change 23,955. Eve still lumps all three coins together by the common-input rule, so <b>Eve's inference is now wrong</b>, and the payment amount is no longer an obvious 100,000.")
          : T("普通付款：Eve 的两条经验法则都猜对了。", "Ordinary payment: both of Eve's rules of thumb guess right.");
      };
      $("#cap-payjoin").addEventListener("change", run);
      $("#cap-payjoin").addEventListener("click", run);
      run();
    }
    if (layer === "ln") {
      const run = () => {
        const base = +$("#cap-base").value, ppm = +$("#cap-ppm").value, hops = +$("#cap-hops").value;
        $("#cap-base-v").textContent = base; $("#cap-ppm-v").textContent = ppm; $("#cap-hops-v").textContent = hops;
        const per = base + (ppm * PAYMENT.amount) / 1e6, lnFee = Math.ceil(hops * per);
        $("#cap-ln-out").innerHTML = `${tex(`\\text{fee} \\approx ${hops} \\times \\left(${base} + ${ppm} \\times \\frac{${tn(PAYMENT.amount)}}{10^6}\\right) \\approx ${tn(lnFee)}\\ \\text{sat}`, true)}
          <div class="stat-row">
            ${stat(T("闪电路由费", "Lightning routing fee"), `${nf(lnFee)} sat`, T("几秒到账", "settles in seconds"), "pos")}
            ${stat(T("链上手续费", "On-chain fee"), `${nf(fee)} sat`, T("平均约 10 分钟出第一个确认", "≈ 10 min to the first confirmation"))}
            ${stat(T("比例", "Ratio"), lnFee ? `${(fee / lnFee).toFixed(0)}×` : "∞", T("链上 / 闪电", "on-chain / Lightning"))}
          </div>
          <div class="demo-meta">${T("费用参数是示意值。代价：开关通道本身是链上交易；要管理流动性、保持在线；路由可能失败。截至 2026 年 8 月底，公开通道容量约 3,700–3,800 BTC。", "Fee settings are illustrative. The price: opening and closing channels are on-chain transactions; you manage liquidity and stay online; routes can fail. As of end of Aug 2026, public channel capacity was about 3,700–3,800 BTC.")}</div>`;
        typeset($("#cap-ln-out"));
      };
      const invoice = () => {
        const pre = B.randomBytes(32), ph = B.sha256(pre);
        $("#cap-inv-out").innerHTML = `<span class="k">${T("原像（Bob 保密）", "Preimage (Bob keeps secret)")}</span><span class="v">${B.hex(pre)}</span><span class="k">${T("支付哈希 = SHA-256(原像)", "Payment hash = SHA-256(preimage)")}</span><span class="v hl">${B.hex(ph)}</span><span class="k">${T("含义", "Meaning")}</span><span class="v">${T("路径上每个 HTLC 都锁在这个哈希上；Bob 揭示原像才能收钱，原像沿路返回就是付款收据。", "Every HTLC on the route is locked to this hash; Bob reveals the preimage to get paid, and the preimage flowing back is the receipt.")}</span>`;
      };
      ["#cap-base", "#cap-ppm", "#cap-hops"].forEach((s) => $(s).addEventListener("input", run));
      $("#cap-inv").addEventListener("click", invoice);
      run(); invoice();
    }
  }

  function render() {
    panel.innerHTML = `<div class="scn">${R[layer]()}</div>`;
    wire();
    typeset(panel);
  }
  render();
}
