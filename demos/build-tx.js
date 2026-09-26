// Main demo · build-tx — rebuild Alice's real transaction (ALICE_TX) byte for byte, one step at a time:
// mnemonic → seed → BIP84 keys → outputs → unsigned bytes → BIP143 preimage → sighash → RFC 6979 ECDSA (low-S)
// → DER + sighash byte → witness → final hex → txid / wtxid / weight. Every intermediate value is computed with _btc.js
// and checked against the published transaction in _cast.js.
import * as B from "./_btc.js";
import { seg, onSeg, tex, typeset, hexView, esc } from "./_viz.js";
import { ALICE, BOB, ALICE_UTXOS, PAYMENT, ALICE_TX } from "./_cast.js";

const short = (h, n = 10) => (h.length > 2 * n + 1 ? h.slice(0, n) + "…" + h.slice(-n) : h);
const texHex = (h, n = 8) => `\\texttt{${h.length > 2 * n ? h.slice(0, n) + "..." + h.slice(-n) : h}}`;

function build() {
  const t0 = typeof performance !== "undefined" ? performance.now() : 0;
  const seed = B.mnemonicToSeed(ALICE.mnemonic);
  const ms = typeof performance !== "undefined" ? performance.now() - t0 : 0;
  const root = B.masterFromSeed(seed);
  const keys = ALICE_UTXOS.map((u) => B.derivePath(root, u.path));
  const outputs = [
    { value: PAYMENT.amount, script: B.addressInfo(BOB.receive[0]).script, addr: BOB.receive[0] },
    { value: PAYMENT.change, script: B.addressInfo(ALICE.change[0]).script, addr: ALICE.change[0] },
  ];
  const tx = { version: 2, locktime: 0, inputs: ALICE_UTXOS.map((u) => ({ txid: u.txid, vout: u.vout, scriptSig: new Uint8Array(0), sequence: 0xfffffffd, witness: [] })), outputs: outputs.map(({ value, script }) => ({ value, script })) };
  const unsigned = B.serializeTx(tx, false);
  const txidEarly = B.txid(tx);
  const outpoint = (i) => B.concat(B.reverse(B.unhex(i.txid)), B.u32le(i.vout));
  const hashPrevouts = B.hash256(B.concat(...tx.inputs.map(outpoint)));
  const hashSequence = B.hash256(B.concat(...tx.inputs.map((i) => B.u32le(i.sequence))));
  const hashOutputs = B.hash256(B.concat(...tx.outputs.map((o) => B.concat(B.u64le(o.value), B.varint(o.script.length), o.script))));
  const ref = B.parseTx(ALICE_TX.hex).tx;
  const per = keys.map((k, i) => {
    const sc = B.p2wpkhScriptCode(B.hash160(k.pub));
    const { preimage, hash } = B.sighashSegwitV0(tx, i, sc, ALICE_UTXOS[i].value, B.SIGHASH.ALL);
    const raw = B.ecdsaSign(hash, k.priv, { lowS: false });
    const sig = B.ecdsaSign(hash, k.priv);
    const der = B.derEncode(sig);
    const item = B.concat(der, Uint8Array.of(B.SIGHASH.ALL));
    return { sc, preimage, hash, raw, sig, der, item, flipped: raw.s !== sig.s, verifies: B.ecdsaVerify(hash, sig, k.pubPt), matchesRef: B.equalBytes(item, ref.inputs[i].witness[0]) };
  });
  per.forEach((p, i) => (tx.inputs[i].witness = [p.item, keys[i].pub]));
  const full = B.serializeTx(tx, true);
  return { seed, ms, root, keys, outputs, tx, unsigned, txidEarly, hashPrevouts, hashSequence, hashOutputs, per, full, w: B.txWeight(tx) };
}

const CLS = (name) => /version|locktime/.test(name) ? 0 : /count|length/.test(name) ? 1 : /prev txid|prev vout/.test(name) ? 2 : /sequence|marker/.test(name) ? 4 : /value/.test(name) ? 5 : 3;
const fieldsView = (hexStr) => hexView(B.parseTx(hexStr).fields.map((f) => ({ hex: hexStr.slice(f.start * 2, f.end * 2), name: `${f.name}: ${f.value}`, cls: CLS(f.name) })));

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const R = build();
  let step = 0, inp = 0;
  const STEPS = [
    ["seed", T("① 种子", "① seed")], ["keys", T("② 私钥", "② keys")], ["outs", T("③ 输出", "③ outputs")], ["skel", T("④ 骨架", "④ skeleton")],
    ["pre", T("⑤ 原像", "⑤ preimage")], ["hash", T("⑥ 签名哈希", "⑥ sighash")], ["sign", T("⑦ 签名", "⑦ sign")], ["der", T("⑧ DER", "⑧ DER")], ["final", T("⑨ 成品", "⑨ final")],
  ];
  root.innerHTML = `<div class="demo">
    <div class="demo-head">🧩 ${T("逐字节重建 Alice 的交易", "Rebuild Alice's transaction byte by byte")} <small>${T("每一步都真算，并和已发布的交易核对", "every step computed for real and checked against the published tx")}</small></div>
    ${seg("bt-step", STEPS, "seed")}
    <div class="demo-btns" style="margin-top:8px">
      <button class="demo-btn" id="bt-prev">◀ ${T("上一步", "Back")}</button>
      <button class="demo-btn" id="bt-next">${T("下一步", "Next")} ▶</button>
      <span class="demo-meta" id="bt-pos"></span>
    </div>
    <div class="demo-block" id="bt-body"></div>
    <div class="demo-warn" style="margin-top:8px">${T("⚠️ 这是公开的教学助记词，私钥人人可见。绝不要往这些地址转真币。", "⚠️ This is a public teaching mnemonic; its private keys are visible to everyone. Never send real coins to these addresses.")}</div>
    <p class="demo-tip">${T("一路点“下一步”：第 ④ 步就能算出最终的 txid（签名还没做！）；第 ⑦ 步能看到两个原始签名的 s 都偏大，被翻成 n − s；第 ⑨ 步把 742 个十六进制字符和已发布的交易逐一比对。", "Keep clicking Next: at step ④ the final txid already exists (before any signature!); at step ⑦ both raw signatures come out with a high s and get flipped to n − s; at step ⑨ all 742 hex characters are compared with the published transaction.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const ok = (b, yes, no) => `<span class="tag ${b ? "ok" : "bad"}">${b ? "✓ " + yes : "✗ " + no}</span>`;

  function body() {
    const id = STEPS[step][0];
    const inSel = ["pre", "hash", "sign", "der"].includes(id) ? `<div style="margin-bottom:8px">${seg("bt-in", [["0", T("输入 0（80,000 聪）", "input 0 (80,000 sats)")], ["1", T("输入 1（45,000 聪）", "input 1 (45,000 sats)")]], String(inp))}</div>` : "";
    const p = R.per[inp], k = R.keys[inp];
    let h = "";
    if (id === "seed") {
      h = `<p>${T("12 个词先经 PBKDF2-HMAC-SHA512 拉伸 2,048 轮得到 64 字节种子，再用 HMAC-SHA512(“Bitcoin seed”, 种子) 得到主私钥和链码（见 BIP39、BIP32）。", "The 12 words are stretched by PBKDF2-HMAC-SHA512 for 2,048 rounds into a 64-byte seed; HMAC-SHA512(“Bitcoin seed”, seed) then gives the master key and chain code (BIP39, BIP32).")}</p>
        <div class="kv"><span class="k">${T("助记词", "mnemonic")}</span><span class="v">${esc(ALICE.mnemonic)}</span>
        <span class="k">${T("种子（64 字节）", "seed (64 bytes)")}</span><span class="v">${short(B.hex(R.seed), 16)}</span>
        <span class="k">${T("PBKDF2 用时", "PBKDF2 took")}</span><span class="v">${R.ms.toFixed(0)} ms</span>
        <span class="k">${T("主密钥指纹", "master fingerprint")}</span><span class="v hl">${B.hex(R.root.fingerprint)}</span></div>
        ${ok(B.hex(R.root.fingerprint) === ALICE.fingerprint, T("与 Alice 钱包的指纹一致", "matches Alice's wallet fingerprint"), T("指纹不符", "fingerprint differs"))}`;
    } else if (id === "keys") {
      h = `<p>${T("沿 BIP84 路径派生出两把私钥，分别对应 Alice 的两枚币。公钥是 33 字节压缩格式；HASH160(公钥) 就是地址里的 20 字节程序。", "Derive two private keys along BIP84 paths, one per coin Alice owns. Public keys are 33-byte compressed points; HASH160(pubkey) is the 20-byte program inside the address.")}</p>` +
        R.keys.map((kk, i) => `<div class="kv"><span class="k">${T("路径", "path")}</span><span class="v">${ALICE_UTXOS[i].path}</span>
          <span class="k">${T("私钥 d", "private key d")}</span><span class="v">${short(kk.priv.toString(16).padStart(64, "0"), 8)}</span>
          <span class="k">${T("公钥", "public key")}</span><span class="v">${B.hex(kk.pub)}</span>
          <span class="k">HASH160</span><span class="v hl">${B.hex(B.hash160(kk.pub))}</span>
          <span class="k">${T("地址", "address")}</span><span class="v">${B.p2wpkhAddress(kk.pub)} ${ok(B.p2wpkhAddress(kk.pub) === ALICE_UTXOS[i].address, T("与该币地址一致", "matches the coin's address"), T("不符", "differs"))}</span></div>`).join("");
    } else if (id === "outs") {
      h = `<p>${T("把地址解码回锁定脚本：P2WPKH 的脚本就是 00 14 + 20 字节公钥哈希。金额写成 8 字节小端整数。手续费不是一个字段，而是“输入减输出”的差额，所以必须在签名之前定下来。", "Decode each address back into its locking script: for P2WPKH that is 00 14 + the 20-byte key hash. Amounts become 8-byte little-endian integers. The fee is not a field — it's inputs minus outputs — so it must be fixed before signing.")}</p>` +
        R.outputs.map((o, i) => `<div class="kv"><span class="k">${i ? T("找零（Alice）", "change (Alice)") : T("付给 Bob", "to Bob")}</span><span class="v">${o.addr}</span>
          <span class="k">scriptPubKey</span><span class="v hl">${B.hex(o.script)}</span>
          <span class="k">${T("金额", "amount")}</span><span class="v">${o.value.toLocaleString("en-US")} sat → ${B.hex(B.u64le(o.value))}</span></div>`).join("") +
        `<div id="bt-f">${tex(`\\text{fee} = (80{,}000 + 45{,}000) - (100{,}000 + 23{,}955) = 1{,}045\\ \\text{sat} = 5\\ \\text{sat/vB} \\times 209\\ \\text{vB}`, true)}</div>
        ${ok(PAYMENT.inputs === R.outputs[0].value + R.outputs[1].value + PAYMENT.fee, T("输入 = 输出 + 手续费", "inputs = outputs + fee"), T("金额不平", "amounts don't balance"))}
        <p class="demo-meta">${T("签名前就要知道 209 vB：钱包按最坏情况（每个签名 72 字节）估算大小，得到的仍是 209 vB。", "The 209 vB must be known before signing: the wallet estimates the size with worst-case 72-byte signatures and still gets 209 vB.")}</p>`;
    } else if (id === "skel") {
      h = `<p>${T("把版本、输入（前一笔交易的 txid 字节倒序 + 输出序号 + 空 scriptSig + sequence）、输出和 locktime 依次拼起来，就是不含见证的 154 字节。悬停查看每个字段。", "Concatenate version, inputs (previous txid byte-reversed + output index + empty scriptSig + sequence), outputs and locktime: the 154 non-witness bytes. Hover to see each field.")}</p>
        ${fieldsView(B.hex(R.unsigned))}
        <div class="kv"><span class="k">${T("长度", "length")}</span><span class="v">${R.unsigned.length} ${T("字节", "bytes")}</span>
        <span class="k">txid = reverse(SHA256d)</span><span class="v hl">${R.txidEarly}</span></div>
        ${ok(R.txidEarly === ALICE_TX.txid, T("已经等于最终的 txid：SegWit 的 txid 不含签名", "already equals the final txid: a SegWit txid excludes signatures"), T("不符", "differs"))}`;
    } else if (id === "pre") {
      const pr = B.hex(p.preimage);
      const F = [["nVersion", 0, 4, 0], ["hashPrevouts", 4, 36, 2], ["hashSequence", 36, 68, 4], ["outpoint", 68, 104, 2], ["scriptCode", 104, 130, 3], ["amount", 130, 138, 5], ["nSequence", 138, 142, 4], ["hashOutputs", 142, 174, 1], ["nLocktime", 174, 178, 0], ["sighash type", 178, 182, 3]];
      h = inSel + `<p>${T("BIP143 规定签名要覆盖的 182 字节“原像”。三个哈希字段让每个输入都复用同一份计算；scriptCode 对 P2WPKH 来说就是等价的 P2PKH 脚本；amount 把被花的币的金额也签了进去。", "BIP143's 182-byte preimage is what the signature covers. The three hash fields let every input reuse the same work; for P2WPKH the scriptCode is the equivalent P2PKH script; amount commits to the value of the coin being spent.")}</p>
        ${hexView(F.map(([n, a, b, c]) => ({ hex: pr.slice(a * 2, b * 2), name: `${n} (${b - a} B)`, cls: c })))}
        <div class="kv"><span class="k">hashPrevouts</span><span class="v">SHA256d(outpoint₀ ‖ outpoint₁) = ${short(B.hex(R.hashPrevouts), 8)}</span>
        <span class="k">hashSequence</span><span class="v">SHA256d(fdffffff ‖ fdffffff) = ${short(B.hex(R.hashSequence), 8)}</span>
        <span class="k">hashOutputs</span><span class="v">SHA256d(${T("两个输出", "both outputs")}) = ${short(B.hex(R.hashOutputs), 8)}</span>
        <span class="k">amount</span><span class="v hl">${ALICE_UTXOS[inp].value.toLocaleString("en-US")} sat → ${B.hex(B.u64le(ALICE_UTXOS[inp].value))}</span></div>
        ${ok(p.preimage.length === 182, T("原像共 182 字节", "preimage is 182 bytes"), T("长度不对", "wrong length"))}`;
    } else if (id === "hash") {
      h = inSel + `<p>${T("把原像做两次 SHA-256，得到 32 字节的签名哈希 z。签名只签这 32 个字节。", "Hash the preimage twice with SHA-256 to get the 32-byte sighash z. The signature signs just these 32 bytes.")}</p>
        <div id="bt-f">${tex(`z_${inp} = \\operatorname{SHA256d}(\\text{preimage}_${inp}) = ${texHex(B.hex(p.hash), 10)}`, true)}</div>
        <div class="kv"><span class="k">z</span><span class="v hl">${B.hex(p.hash)}</span></div>
        ${ok(B.hex(p.hash) === ALICE_TX.sighashes[inp], T("与已发布的签名哈希一致", "matches the published sighash"), T("不符", "differs"))}`;
    } else if (id === "sign") {
      const n = B.CURVE.n;
      h = inSel + `<p>${T("RFC 6979 用 HMAC-SHA256 从私钥和 z 确定性地推出随机数 k（同样的输入永远得到同样的 k，不依赖随机数发生器）。然后按 ECDSA 计算 r 和 s；若 s 大于 n/2，就换成 n − s（low-S 规则）。", "RFC 6979 derives the nonce k deterministically from the private key and z with HMAC-SHA256 (same inputs, same k; no random-number generator involved). ECDSA then gives r and s; if s exceeds n/2 it is replaced by n − s (the low-S rule).")}</p>
        <div id="bt-f">${tex(`\\begin{aligned} k &= \\text{RFC6979}(d, z) = ${texHex(p.sig.k.toString(16).padStart(64, "0"))} \\\\ r &= (kG)_x \\bmod n = ${texHex(p.sig.r.toString(16).padStart(64, "0"))} \\\\ s_{\\text{raw}} &= k^{-1}(z + r d) \\bmod n = ${texHex(p.raw.s.toString(16).padStart(64, "0"))} \\\\ s &= ${p.flipped ? "n - s_{\\text{raw}}" : "s_{\\text{raw}}"} = ${texHex(p.sig.s.toString(16).padStart(64, "0"))} \\end{aligned}`, true)}</div>
        <div class="kv"><span class="k">${T("s_raw > n/2？", "s_raw > n/2?")}</span><span class="v ${p.flipped ? "hl" : ""}">${p.raw.s > n / 2n ? T("是 → 翻成 n − s", "yes → flip to n − s") : T("否，保持不变", "no, keep it")}</span></div>
        ${ok(p.verifies, T("用公钥验证通过", "verifies with the public key"), T("验证失败", "fails to verify"))}`;
    } else if (id === "der") {
      const d = B.hex(p.der), rl = p.der[3];
      h = inSel + `<p>${T("DER 编码：30 + 总长 + 02 + r 的长度 + r + 02 + s 的长度 + s。若 r 的最高位是 1，前面要补 00 以免被当成负数，所以 r 可能占 33 字节。最后追加 1 字节的 SIGHASH_ALL（01）。", "DER encoding: 30 + total length + 02 + len(r) + r + 02 + len(s) + s. If r's top bit is set, a 00 is prepended so it isn't read as negative, so r may take 33 bytes. Finally one SIGHASH_ALL byte (01) is appended.")}</p>
        ${hexView([{ hex: d.slice(0, 4), name: "30 + length", cls: 1 }, { hex: d.slice(4, 8), name: "02 + len(r)", cls: 1 }, { hex: d.slice(8, 8 + rl * 2), name: `r (${rl} B)`, cls: 2 }, { hex: d.slice(8 + rl * 2, 12 + rl * 2), name: "02 + len(s)", cls: 1 }, { hex: d.slice(12 + rl * 2), name: `s (${p.der[5 + rl]} B)`, cls: 4 }, { hex: "01", name: "SIGHASH_ALL", cls: 5 }])}
        <div class="kv"><span class="k">${T("DER 长度", "DER length")}</span><span class="v">${p.der.length} ${T("字节", "bytes")} ${T("（", "(")}r ${rl} + s ${p.der[5 + rl]}${T("）", ")")}</span><span class="k">${T("见证里的签名项", "witness signature item")}</span><span class="v hl">${p.item.length} ${T("字节", "bytes")}</span></div>
        ${ok(p.matchesRef, T("与 Alice 交易里的签名逐字节相同", "identical to the signature inside Alice's transaction"), T("不同", "differs"))}`;
    } else {
      const same = B.hex(R.full) === ALICE_TX.hex;
      h = `<p>${T("每个输入的见证是两项：[签名, 公钥]。插入 marker/flag（00 01）和见证后，得到完整的 371 字节。", "Each input's witness has two items: [signature, public key]. Adding the marker/flag (00 01) and the witnesses gives all 371 bytes.")}</p>
        ${fieldsView(B.hex(R.full))}
        <div class="stat-row">
          <div class="stat"><div class="k">base</div><div class="v">${R.w.base} B</div></div>
          <div class="stat"><div class="k">total</div><div class="v">${R.w.total} B</div></div>
          <div class="stat"><div class="k">weight</div><div class="v">${R.w.weight} WU</div><div class="s">3 × ${R.w.base} + ${R.w.total}</div></div>
          <div class="stat"><div class="k">vsize</div><div class="v acc">${R.w.vsize} vB</div><div class="s">${(PAYMENT.fee / R.w.vsize).toFixed(2)} sat/vB</div></div>
        </div>
        <div class="kv"><span class="k">txid</span><span class="v">${B.txid(R.tx)}</span><span class="k">wtxid</span><span class="v">${B.wtxid(R.tx)}</span></div>
        ${ok(same, T(`${R.full.length} 字节全部与 ALICE_TX 相同`, `all ${R.full.length} bytes identical to ALICE_TX`), T("与 ALICE_TX 不同", "differs from ALICE_TX"))} ${ok(B.wtxid(R.tx) === ALICE_TX.wtxid, "wtxid", "wtxid")}`;
    }
    $("#bt-body").innerHTML = h;
    $("#bt-pos").textContent = `${step + 1} / ${STEPS.length}`;
    const segIn = root.querySelector('[data-seg="bt-in"]');
    if (segIn) onSeg(root, "bt-in", (v) => { inp = +v; body(); });
    typeset($("#bt-body"));
  }
  const go = (s) => { step = Math.max(0, Math.min(STEPS.length - 1, s)); root.querySelectorAll('[data-seg="bt-step"] button').forEach((b, i) => b.classList.toggle("on", i === step)); body(); };
  onSeg(root, "bt-step", (v) => go(STEPS.findIndex((x) => x[0] === v)));
  $("#bt-prev").addEventListener("click", () => go(step - 1));
  $("#bt-next").addEventListener("click", () => go(step + 1));
  go(0);
}
