// Main demo · script — a real, traced Script interpreter (runScript from _btc.js) with REAL signature checks.
// Cases: block 170's P2PK spend (Satoshi → Hal, 2009, legacy sighash), a legacy P2PKH spend signed with Alice's
// public teaching key, Alice's real P2WPKH input (BIP143 sighash), a hashlock and an arithmetic puzzle.
// Toggles break things on purpose: Mallory swaps an output after signing, or a different public key is presented.
import * as B from "./_btc.js";
import { seg, onSeg, esc } from "./_viz.js";
import { ALICE_TX, ALICE_UTXOS, BLOCK170_TX } from "./_cast.js";

// A legacy P2PKH teaching transaction: spends a fictional 60,000-sat coin locked to Alice's first key as a 1… address
// (19WG9Q9hViXnGqqDUMtQFdNKoSY5XzYFYs) and pays 59,055 sats to Bob. Signed with the PUBLIC teaching key (RFC 6979);
// the signature is verified live below. Never send real coins to teaching keys.
const P2PKH_TX = "020000000181e5b56f3c8a3991b6e53ac3337009cb6b786c953bdf721b5ded0ec87e958eba000000006b483045022100c4098795cdb95e95aea8ba92275b9dfe718a275288a602596d40552bf9b65afb02204ab7af75f7bbcc2c02a9e798c9e43931075934ce592c44bf42f7888b05de7e32012102945066885dffd573b10f4f272f66b5172acb5c443a0cddc7357213375415665efdffffff01afe6000000000000160014f186e130671fdf5038f7bea102d4503ce19a83fe00000000";
const BOB_PUB = "03a68a6214be592c9b2cad50e5650dd5269b144e6c838b0971accfa69d0fe14eca";
const MALLORY_LOCK = B.p2wpkhScript(B.hash160(B.utf8("Mallory")));
const SECRET = "camera receipt #42";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);

  // ---------- case builders: each returns {unlock, lock, unlockName, lockName, sigInfo?} ----------
  function withTamper(tx, on) {
    if (!on) return tx;
    return { ...tx, outputs: tx.outputs.map((o, k) => (k === 0 ? { ...o, script: MALLORY_LOCK } : o)) };
  }
  function sigChecker(kind, tx, idx, scriptCode, amount) {
    const digest = () => (kind === "legacy" ? B.sighashLegacy(tx, idx, scriptCode, 1) : B.sighashSegwitV0(tx, idx, scriptCode, amount, 1).hash);
    const z = digest();
    return {
      z,
      check: (sig, pk) => { try { return B.ecdsaVerify(z, B.derDecode(sig.slice(0, -1)), B.parsePubkey(pk)); } catch (e) { return false; } },
    };
  }
  const CASES = {
    p2pk: (o) => {
      const { tx } = B.parseTx(BLOCK170_TX.hex);
      const lockBytes = B.unhex(BLOCK170_TX.prevScriptHex);
      const sc = sigChecker("legacy", withTamper(tx, o.tamper), 0, lockBytes);
      return { unlock: B.parseScript(tx.inputs[0].scriptSig), lock: B.parseScript(lockBytes), lockBytes, unlockName: "scriptSig", sc, digestName: T("旧式签名哈希（legacy）", "legacy sighash"),
        about: T("2009 年 1 月 12 日，区块 170：中本聪把 10 BTC 付给 Hal Finney。被花的币锁在一个裸公钥上（P2PK）：锁 = <公钥> OP_CHECKSIG，钥匙 = <签名>。下面的签名检查用的是真实的 2009 年字节。", "12 Jan 2009, block 170: Satoshi pays Hal Finney 10 BTC. The coin being spent is locked to a bare public key (P2PK): lock = <pubkey> OP_CHECKSIG, key = <signature>. The signature check below runs on the real 2009 bytes.") };
    },
    p2pkh: (o) => {
      const { tx } = B.parseTx(P2PKH_TX);
      const parts = B.parseScript(tx.inputs[0].scriptSig);
      const pk = parts[1].data;
      const lockBytes = B.p2pkhScript(B.hash160(pk));
      const unlock = o.wrongKey ? [parts[0], { op: 33, name: "PUSH", data: B.unhex(BOB_PUB) }] : parts;
      const sc = sigChecker("legacy", withTamper(tx, o.tamper), 0, lockBytes);
      return { unlock, lock: B.parseScript(lockBytes), lockBytes, unlockName: "scriptSig", sc, digestName: T("旧式签名哈希（legacy）", "legacy sighash"),
        about: T("经典的 1… 地址：锁里只放公钥的 20 字节指纹 HASH160(公钥)。钥匙要同时交出公钥和签名，节点先核对指纹，再验签。（这是一笔用公开教学私钥真实签名的教学交易。）", "The classic 1… address: the lock holds only a 20-byte fingerprint of the key, HASH160(pubkey). The key must hand over both the public key and a signature; the node checks the fingerprint first, then the signature. (A teaching transaction, really signed with the public teaching key.)") };
    },
    p2wpkh: (o) => {
      const { tx } = B.parseTx(ALICE_TX.hex);
      const [sig, pk] = tx.inputs[0].witness;
      const code = B.p2wpkhScriptCode(B.hash160(pk));
      const unlock = [{ op: sig.length, name: "PUSH", data: sig }, { op: 33, name: "PUSH", data: o.wrongKey ? B.unhex(BOB_PUB) : pk }];
      const sc = sigChecker("bip143", withTamper(tx, o.tamper), 0, code, ALICE_UTXOS[0].value);
      return { unlock, lock: B.parseScript(code), lockBytes: code, unlockName: T("见证（witness）", "witness"), sc, digestName: "BIP143 sighash",
        about: T("Alice 真实交易的第 0 个输入（80,000 聪那枚币）。链上的锁只有 OP_0 <20 字节哈希>；节点认出这是 P2WPKH，就把见证里的两项放上栈，再运行隐含的 P2PKH 模板。签名覆盖 BIP143 摘要。", "Input 0 of Alice's real transaction (the 80,000-sat coin). The lock on chain is just OP_0 <20-byte hash>; a node recognises P2WPKH, puts the two witness items on the stack and runs the implied P2PKH template. The signature covers the BIP143 digest.") };
    },
    hash: (o) => {
      const H = B.sha256(B.utf8(SECRET));
      const lockBytes = B.concat(Uint8Array.of(B.OP.OP_SHA256), B.pushData(H), Uint8Array.of(B.OP.OP_EQUAL));
      return { unlock: [{ op: 1, name: "PUSH", data: B.utf8(o.secret) }], lock: B.parseScript(lockBytes), lockBytes, unlockName: "scriptSig",
        about: T(`哈希锁：谁能交出一段数据，使它的 SHA-256 等于锁里的 H，谁就能花。H 是 “${SECRET}” 的哈希。（真实使用时一定还要再加签名检查，否则矿工看到原像就能抢先花掉。）`, `A hashlock: whoever reveals data whose SHA-256 equals the H in the lock can spend. H is the hash of “${SECRET}”. (Real uses always add a signature check too; otherwise a miner who sees the preimage could spend it first.)`) };
    },
    math: (o) => {
      const lockBytes = B.assemble("OP_2DUP OP_ADD 10 OP_EQUALVERIFY OP_SUB 4 OP_EQUAL");
      const push = (v) => B.parseScript(B.assemble(String(v)))[0];
      return { unlock: [push(o.x), push(o.y)], lock: B.parseScript(lockBytes), lockBytes, unlockName: "scriptSig",
        about: T("一道算术谜题：找两个数 x、y，使 x + y = 10 且 x − y = 4。它能跑，但任何看到答案的人都能照抄——没有签名的锁不属于任何人。", "An arithmetic puzzle: find x and y with x + y = 10 and x − y = 4. It runs, but anyone who sees the answer can copy it — a lock without a signature belongs to no one.") };
    },
  };

  root.innerHTML = `<div class="demo">
    <div class="demo-head">⚙️ ${T("Script 栈机器：逐条执行，真签名真验证", "The Script stack machine: step by step, real signatures")}</div>
    <div class="demo-block">${seg("case", [["p2pk", T("P2PK · 区块 170", "P2PK · block 170")], ["p2pkh", "P2PKH · 1…"], ["p2wpkh", T("P2WPKH · Alice 真实输入", "P2WPKH · Alice's real input")], ["hash", T("哈希锁", "Hashlock")], ["math", T("算术谜题", "Math puzzle")]], "p2pkh")}</div>
    <div class="demo-meta" id="sc-about"></div>
    <div class="demo-block" id="sc-opts"></div>
    <div class="sm-script" id="sc-toks"></div>
    <div class="demo-grid">
      <div><div class="demo-label">${T("栈（上面是栈顶）", "Stack (top of stack at the top)")}</div><div class="sm-stack" id="sc-stack"></div></div>
      <div><div class="demo-label">${T("这一步做了什么", "What this step did")}</div><div class="demo-log" id="sc-note"></div></div>
    </div>
    <div class="demo-btns">
      <button class="demo-btn" id="sc-step">▶ ${T("执行一步", "Step")}</button>
      <button class="demo-btn" id="sc-all">⏭ ${T("全部执行", "Run all")}</button>
      <button class="demo-btn" id="sc-reset">⟲ ${T("回到开头", "Rewind")}</button>
    </div>
    <div class="kv" id="sc-sig"></div>
    <p class="demo-tip">${T("先把 P2PKH 一步步跑完，看公钥指纹和签名各自在哪一步被检查；再勾上“Mallory 改了输出”——签名本身一个字节没动，却在 OP_CHECKSIG 失败了，因为它签的是交易内容。换成“出示别人的公钥”，失败会提前到 OP_EQUALVERIFY。", "Step through P2PKH first and note where the key fingerprint and the signature are each checked. Then tick “Mallory swaps an output”: the signature bytes are untouched, yet OP_CHECKSIG fails, because the signature commits to the transaction. Switch to “present someone else's key” and the failure moves earlier, to OP_EQUALVERIFY.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let kase = "p2pkh", k = 0, built = null, res = null;
  const opt = { tamper: false, wrongKey: false, secret: SECRET, x: 7, y: 3 };

  function drawOpts() {
    const sigCase = ["p2pk", "p2pkh", "p2wpkh"].includes(kase);
    let h = "";
    if (sigCase) {
      h += `<label class="demo-check"><input type="checkbox" id="sc-tamper" ${opt.tamper ? "checked" : ""}> ${T("签名之后，Mallory 把第一个输出改成付给自己", "After signing, Mallory changes the first output to pay Mallory")}</label>`;
      if (kase !== "p2pk") h += `<label class="demo-check"><input type="checkbox" id="sc-wrong" ${opt.wrongKey ? "checked" : ""}> ${T("出示别人的公钥（Bob 的），签名不变", "Present someone else's public key (Bob's), same signature")}</label>`;
    } else if (kase === "hash") {
      h += `<label class="demo-label" for="sc-secret">${T("你交出的原像（试着改一个字符）", "The preimage you reveal (try changing one character)")}</label><input class="demo-inp mono" id="sc-secret" value="${esc(opt.secret)}">`;
    } else {
      h += `<div class="demo-grid"><div><label class="demo-label" for="sc-x">x</label><input class="demo-inp mono" id="sc-x" type="number" min="-100" max="100" value="${opt.x}"></div>
        <div><label class="demo-label" for="sc-y">y</label><input class="demo-inp mono" id="sc-y" type="number" min="-100" max="100" value="${opt.y}"></div></div>`;
    }
    $("#sc-opts").innerHTML = h;
    const on = (id, ev, f) => { const el = $(id); if (el) el.addEventListener(ev, f); };
    on("#sc-tamper", "change", (e) => { opt.tamper = e.target.checked; rebuild(); });
    on("#sc-wrong", "change", (e) => { opt.wrongKey = e.target.checked; rebuild(); });
    on("#sc-secret", "input", (e) => { opt.secret = e.target.value; rebuild(); });
    on("#sc-x", "input", (e) => { opt.x = Math.max(-100, Math.min(100, Math.round(+e.target.value || 0))); rebuild(); });
    on("#sc-y", "input", (e) => { opt.y = Math.max(-100, Math.min(100, Math.round(+e.target.value || 0))); rebuild(); });
  }

  function label(t) {
    if (!t.data) return t.name;
    const d = t.data, n = d.length;
    if (n === 0) return "OP_0";
    if (n >= 70 && n <= 73 && d[0] === 0x30) return `<sig ${n}B>`;
    if ((n === 33 && (d[0] === 2 || d[0] === 3)) || (n === 65 && d[0] === 4)) return `<pubkey ${n}B>`;
    if (n === 20) return `<hash160 ${B.hex(d).slice(0, 6)}…>`;
    if (n === 32) return `<sha256 ${B.hex(d).slice(0, 6)}…>`;
    if (n <= 4) return `<${B.decodeScriptNum(d)}>`;
    const txt = new TextDecoder().decode(d);
    return /^[\x20-\x7e]+$/.test(txt) ? `<"${txt.length > 18 ? txt.slice(0, 18) + "…" : txt}">` : `<${n}B>`;
  }
  function cell(h) {
    if (h === "") return T("空（= 假）", "empty (= false)");
    if (h === "01") return T("01（= 真）", "01 (= true)");
    const n = h.length / 2;
    if (n <= 4) return `${h} (= ${B.decodeScriptNum(B.unhex(h))})`;
    return `${h.slice(0, 10)}…${h.slice(-6)} · ${n}B`;
  }

  function rebuild() {
    built = CASES[kase](opt);
    const toks = [...built.unlock, ...built.lock];
    res = B.runScript(toks, { checkSig: built.sc ? built.sc.check : () => false });
    k = 0;
    $("#sc-about").textContent = built.about;
    const sig = built.sc;
    if (sig) {
      const sigTok = built.unlock[0].data, pkTok = built.unlock[built.unlock.length - 1].data;
      const pk = kase === "p2pk" ? built.lock[0].data : pkTok;
      const ok = sig.check(sigTok, pk);
      $("#sc-sig").innerHTML = `<span class="k">${T("签名覆盖的摘要 z", "Digest z the signature covers")} (${built.digestName})</span><span class="v">${B.hex(sig.z)}</span>
        <span class="k">${T("签名类型字节", "Sighash byte")}</span><span class="v">0x${sigTok[sigTok.length - 1].toString(16).padStart(2, "0")} (SIGHASH_ALL)</span>
        <span class="k">${T("ECDSA 验证 (secp256k1)", "ECDSA verification (secp256k1)")}</span><span class="v">${ok ? `<span class="pill ok">${T("通过", "valid")}</span>` : `<span class="pill bad">${T("失败", "invalid")}</span>`}</span>`;
    } else $("#sc-sig").innerHTML = `<span class="k">${T("锁定脚本字节", "Locking script bytes")}</span><span class="v">${B.hex(built.lockBytes)}</span>`;
    draw();
  }

  function draw() {
    const nU = built.unlock.length, toks = [...built.unlock, ...built.lock], steps = res.steps;
    const failAt = !res.ok && steps.length < toks.length ? steps.length : -1;
    const done = k >= steps.length;
    const tok = (t, i) => {
      const cls = i < k - 1 ? "done" : i === k - 1 ? "active" : "";
      const bad = done && i === failAt ? ` style="border-color:var(--red);color:var(--red)"` : "";
      return `<span class="sm-tok ${cls}"${bad}>${esc(label(t))}</span>`;
    };
    $("#sc-toks").innerHTML = `<span class="sm-tok" style="border:none;background:none">🔑 ${esc(built.unlockName)}</span>${built.unlock.map((t, i) => tok(t, i)).join("")}
      <span class="sm-tok" style="border:none;background:none">🔒 ${kase === "p2wpkh" ? T("隐含的 P2PKH 模板", "implied P2PKH template") : "scriptPubKey"}</span>${built.lock.map((t, i) => tok(t, i + nU)).join("")}`;
    const stack = k === 0 ? [] : steps[k - 1].stack;
    $("#sc-stack").innerHTML = stack.length ? stack.map((h) => `<div class="sm-cell">${esc(cell(h))}</div>`).join("") : `<div class="demo-meta">${T("（空栈）", "(empty stack)")}</div>`;
    let note = k === 0 ? T("还没开始。先压入钥匙，再执行锁。", "Not started. The key's items go first, then the lock runs.") : `<div><b>${esc(steps[k - 1].op)}</b> ${esc(explain(steps[k - 1]))}</div>`;
    if (done) {
      note += res.ok
        ? `<div class="ok">✓ ${T("执行完毕，栈顶为真：锁打开了，这个输入有效。", "Finished with true on top: the lock opens, this input is valid.")}</div>`
        : `<div class="bad">✗ ${T("失败：", "Failed: ")}${esc(zhNote(res.error))}</div>`;
    }
    $("#sc-note").innerHTML = note;
    $("#sc-step").disabled = done;
  }
  function explain(s) {
    const op = s.op;
    const m = {
      OP_DUP: T("复制栈顶。", "duplicates the top item."),
      OP_HASH160: T("把栈顶换成 RIPEMD160(SHA256(x))，也就是公钥指纹。", "replaces the top with RIPEMD160(SHA256(x)) — the key's fingerprint."),
      OP_EQUALVERIFY: T("弹出两项比较，相等才继续，否则立即失败。", "pops two items and compares them; continues only if equal, otherwise fails at once."),
      OP_EQUAL: T("弹出两项比较，相等压入 1，否则压入空。", "pops two items; pushes 1 if equal, empty otherwise."),
      OP_CHECKSIG: T("弹出公钥和签名，用 secp256k1 验证签名是否覆盖这笔交易的摘要。", "pops a public key and a signature and checks, on secp256k1, that the signature covers this transaction's digest."),
      OP_SHA256: T("把栈顶换成它的 SHA-256。", "replaces the top with its SHA-256."),
      OP_2DUP: T("复制栈顶两项。", "duplicates the top two items."),
      OP_ADD: T("弹出两个数，压入它们的和。", "pops two numbers, pushes their sum."),
      OP_SUB: T("弹出 b 和 a，压入 a − b。", "pops b then a, pushes a − b."),
    }[op];
    const base = m || (op.startsWith("<") || /^OP_\d+$/.test(op) ? T("把这项数据压入栈顶。", "pushes this item onto the stack.") : "");
    return s.note ? `${base} (${zhNote(s.note)})` : base;
  }
  // the engine speaks English; translate the messages this demo can produce
  function zhNote(msg) {
    if (en) return msg;
    const map = [
      [/^signature valid ✓$/, "签名有效 ✓"], [/^signature invalid ✗$/, "签名无效 ✗"], [/^equal ✓$/, "相等 ✓"],
      [/^OP_EQUALVERIFY failed.*/, "OP_EQUALVERIFY 失败：栈顶两项不相等"],
      [/^script finished but the top of the stack is false\/empty$/, "脚本跑完了，但栈顶是假或空"],
      [/^stack underflow$/, "栈里的数据不够（下溢）"],
    ];
    for (const [re, zh] of map) if (re.test(msg)) return zh;
    return msg;
  }

  onSeg(root, "case", (v) => { kase = v; opt.wrongKey = false; opt.tamper = false; drawOpts(); rebuild(); });
  $("#sc-step").addEventListener("click", () => { if (k < res.steps.length) k++; draw(); });
  $("#sc-all").addEventListener("click", () => { k = res.steps.length; draw(); });
  $("#sc-reset").addEventListener("click", () => { k = 0; draw(); });
  drawOpts();
  rebuild();
}
