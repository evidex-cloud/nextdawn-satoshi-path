// Main demo · psbt — Alice's real payment walks through the six BIP174 roles.
// Creator → Updater → Signer → Combiner → Finalizer → Extractor, with a real binary PSBT (magic 70736274ff, base64 "cHNidP8…")
// rebuilt at every step. The signer derives Alice's keys from the teaching mnemonic, computes the real BIP143 sighashes and
// RFC 6979 ECDSA signatures — identical to the witnesses in ALICE_TX — and the extractor reproduces txid b8f86e…a99b.
// Malware scenarios swap Bob's output or the change output; the hardware-wallet screen is where Alice can catch it.
import * as B from "./_btc.js";
import { seg, onSeg, esc } from "./_viz.js";
import { ALICE, BOB, ALICE_TX, ALICE_UTXOS, PAYMENT } from "./_cast.js";
import { aliceMaster } from "./descriptors.js";

/* ---------------- shared helpers (also used by psbt-fee-attack) ---------------- */
export const H = B.HARDENED;
export const PATHS = { in: ["m/84'/0'/0'/0/0", "m/84'/0'/0'/0/1"], change: "m/84'/0'/0'/1/0" };
export function aliceKeys() {
  const m = aliceMaster();
  return { in: PATHS.in.map((p) => B.derivePath(m, p)), change: B.derivePath(m, PATHS.change) };
}
export const MALLORY_PUB = B.pubkeyBytes(B.pointMul(B.mod(B.bytesToBig(B.sha256(B.utf8("Satoshi Path teaching key · Mallory"))), B.CURVE.n)));
export const MALLORY_ADDR = B.p2wpkhAddress(MALLORY_PUB);
// the unsigned version of Alice's real transaction (same inputs, outputs, sequences, locktime)
export function aliceUnsigned() {
  const { tx } = B.parseTx(ALICE_TX.hex);
  return { version: tx.version, locktime: tx.locktime, inputs: tx.inputs.map((i) => ({ txid: i.txid, vout: i.vout, sequence: i.sequence, scriptSig: new Uint8Array(0), witness: [] })), outputs: tx.outputs.map((o) => ({ value: o.value, script: o.script })) };
}
export const pathBytes = (fp, path) => B.concat(B.unhex(fp), ...B.parsePath(path).map((i) => { const b = new Uint8Array(4); new DataView(b.buffer).setUint32(0, i >>> 0, true); return b; }));
export function signInput(tx, idx, node, amount) {
  const sc = B.p2wpkhScriptCode(B.hash160(node.pub));
  const { hash } = B.sighashSegwitV0(tx, idx, sc, amount, 1);
  const s = B.ecdsaSign(hash, node.priv);
  return { sighash: hash, sig: B.concat(B.derEncode(s), Uint8Array.of(1)), rs: s };
}
export function verifyInput(tx, idx, pub, amount, sig) {
  const { hash } = B.sighashSegwitV0(tx, idx, B.p2wpkhScriptCode(B.hash160(pub)), amount, 1);
  try { return B.ecdsaVerify(hash, B.derDecode(sig.slice(0, -1)), B.parsePubkey(pub)); } catch { return false; }
}

/* ---------------- PSBT (BIP174 v0) serialization ---------------- */
const B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
export function base64(b) {
  let s = "";
  for (let i = 0; i < b.length; i += 3) {
    const n = (b[i] << 16) | ((b[i + 1] ?? 0) << 8) | (b[i + 2] ?? 0);
    s += B64[(n >> 18) & 63] + B64[(n >> 12) & 63] + (i + 1 < b.length ? B64[(n >> 6) & 63] : "=") + (i + 2 < b.length ? B64[n & 63] : "=");
  }
  return s;
}
const TYPE_NAMES = {
  global: { 0x00: "UNSIGNED_TX" },
  input: { 0x00: "NON_WITNESS_UTXO", 0x01: "WITNESS_UTXO", 0x02: "PARTIAL_SIG", 0x03: "SIGHASH_TYPE", 0x06: "BIP32_DERIVATION", 0x07: "FINAL_SCRIPTSIG", 0x08: "FINAL_SCRIPTWITNESS" },
  output: { 0x02: "BIP32_DERIVATION" },
};
// psbt = {global:[{type, keydata, value}], inputs:[[…]], outputs:[[…]]}
export function serializePsbt(p) {
  const pair = (kv) => { const key = B.concat(Uint8Array.of(kv.type), kv.keydata || new Uint8Array(0)); return B.concat(B.varint(key.length), key, B.varint(kv.value.length), kv.value); };
  const map = (arr) => B.concat(...arr.map(pair), Uint8Array.of(0));
  return B.concat(B.unhex("70736274ff"), map(p.global), ...p.inputs.map(map), ...p.outputs.map(map));
}
export function psbtFields(p) {
  const rows = [];
  p.global.forEach((kv) => rows.push({ map: "global", name: TYPE_NAMES.global[kv.type], kv }));
  p.inputs.forEach((m, i) => m.forEach((kv) => rows.push({ map: `in[${i}]`, name: TYPE_NAMES.input[kv.type], kv })));
  p.outputs.forEach((m, i) => m.forEach((kv) => rows.push({ map: `out[${i}]`, name: TYPE_NAMES.output[kv.type], kv })));
  return rows;
}
const witnessUtxo = (value, script) => B.concat(B.u64le(value), B.varint(script.length), script);

/* ---------------- the pipeline ---------------- */
// scenario: "honest" | "swap" (Bob's output → Mallory) | "change" (change output → Mallory)
export function runPipeline(scenario, approve = true) { // approve=false → stops after the signer step, unsigned
  const K = aliceKeys();
  const tx = aliceUnsigned();
  if (scenario === "swap") tx.outputs[0].script = B.p2wpkhScript(B.hash160(MALLORY_PUB));
  if (scenario === "change") tx.outputs[1].script = B.p2wpkhScript(B.hash160(MALLORY_PUB));
  const stages = [];
  const snap = (p) => JSON.parse(JSON.stringify(p, (k, v) => (v instanceof Uint8Array ? { __b: B.hex(v) } : v)), (k, v) => (v && v.__b !== undefined ? B.unhex(v.__b) : v));
  // 1 creator
  const p = { global: [{ type: 0x00, value: B.serializeTx(tx, false) }], inputs: [[], []], outputs: [[], []] };
  stages.push(snap(p));
  // 2 updater: witness UTXOs + key origins (the change output also gets its derivation path)
  ALICE_UTXOS.forEach((u, i) => {
    p.inputs[i].push({ type: 0x01, value: witnessUtxo(u.value, B.p2wpkhScript(B.hash160(K.in[i].pub))) });
    p.inputs[i].push({ type: 0x06, keydata: K.in[i].pub, value: pathBytes(ALICE.fingerprint, PATHS.in[i]) });
  });
  p.outputs[1].push({ type: 0x02, keydata: K.change.pub, value: pathBytes(ALICE.fingerprint, PATHS.change) });
  stages.push(snap(p));
  // 3 signer: the device's own checks, then (if approved) real signatures
  const changeScriptExpected = B.p2wpkhScript(B.hash160(K.change.pub));
  const screen = tx.outputs.map((o, i) => {
    const claimsChange = p.outputs[i].some((kv) => kv.type === 0x02);
    const isChange = claimsChange && B.equalBytes(o.script, changeScriptExpected);
    return { value: o.value, addr: B.segwitAddress(o.script.slice(2), 0), isChange, claimedButFake: claimsChange && !isChange };
  });
  const fee = ALICE_UTXOS.reduce((a, u) => a + u.value, 0) - tx.outputs.reduce((a, o) => a + o.value, 0);
  const sigs = approve ? K.in.map((n, i) => signInput(tx, i, n, ALICE_UTXOS[i].value)) : null;
  if (sigs) sigs.forEach((s, i) => p.inputs[i].push({ type: 0x02, keydata: K.in[i].pub, value: s.sig }));
  stages.push(snap(p));
  // 4 combiner: one signer → nothing to merge
  stages.push(snap(p));
  // 5 finalizer: build the witness, strip everything the network does not need
  let final = null;
  if (sigs) {
    p.inputs = p.inputs.map((m, i) => {
      const wit = [sigs[i].sig, K.in[i].pub];
      const ser = B.concat(B.varint(wit.length), ...wit.map((w) => B.concat(B.varint(w.length), w)));
      return [m.find((kv) => kv.type === 0x01), { type: 0x08, value: ser }];
    });
    stages.push(snap(p));
    // 6 extractor
    const signed = { ...tx, inputs: tx.inputs.map((inp, i) => ({ ...inp, witness: [sigs[i].sig, K.in[i].pub] })) };
    final = { hex: B.hex(B.serializeTx(signed, true)), txid: B.txid(signed), weight: B.txWeight(signed) };
    stages.push(snap(p));
  }
  return { tx, stages, screen, fee, sigs, final, keys: K };
}

const ROLES = [
  { zh: ["创建者 Creator", "联网电脑上的钱包软件", "写出一笔“空白”交易：花哪两枚币、付给谁、找零多少。没有签名，也没有任何金额以外的上下文。"], en: ["Creator", "wallet software on the online computer", "Writes a blank transaction: which two coins to spend, who gets paid, how much change. No signatures and no context yet."] },
  { zh: ["更新者 Updater", "同一个钱包软件（它知道描述符）", "给每个输入补上被花的币（金额 + 锁定脚本）和密钥来源 [0f8847fa/84h/0h/0h/…]；给找零输出也标上派生路径，让设备能认出“这是我自己的钱”。"], en: ["Updater", "the same wallet software (it knows the descriptor)", "Adds, for each input, the coin being spent (amount + locking script) and its key origin [0f8847fa/84h/0h/0h/…]; tags the change output with its path too, so the device can recognize its own money."] },
  { zh: ["签名者 Signer", "Alice 的硬件钱包（离线）", "自己重算手续费，自己派生找零地址核对，把收款地址和金额显示在自己的屏幕上。Alice 确认后，用真 BIP143 签名哈希和 RFC 6979 ECDSA 签名。"], en: ["Signer", "Alice's hardware wallet (offline)", "Recomputes the fee itself, re-derives the change address itself, and shows each destination and amount on its own screen. After Alice approves, it signs with the real BIP143 sighash and RFC 6979 ECDSA."] },
  { zh: ["合并者 Combiner", "协调软件", "把多个签名者分别返回的 PSBT 合并成一份。单签钱包只有一个签名者，这一步什么也不做；多签时它最忙。"], en: ["Combiner", "the coordinator", "Merges PSBTs returned by different signers into one. A single-sig wallet has only one signer, so nothing happens here; in multisig this step matters."] },
  { zh: ["最终化者 Finalizer", "协调软件", "把部分签名装配成最终见证 [签名, 公钥]，然后删掉路径、部分签名这些网络不需要的信息。"], en: ["Finalizer", "the coordinator", "Assembles the partial signatures into the final witness [signature, pubkey], then deletes paths, partial signatures and other data the network doesn't need."] },
  { zh: ["提取者 Extractor", "协调软件 → 节点", "从 PSBT 里取出一笔完整的网络格式交易，交给节点广播。"], en: ["Extractor", "coordinator → node", "Pulls a complete network-format transaction out of the PSBT and hands it to a node to broadcast."] },
];

export default async function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">📦 ${T("PSBT 流水线：Alice 付给 Bob", "The PSBT pipeline: Alice pays Bob")} <small>${T("真实字节 · 真实签名", "real bytes · real signatures")}</small></div>
    <div class="demo-block">
      <div class="demo-label">${T("联网电脑的状况", "State of the online computer")}</div>
      ${seg("scn", [["honest", T("干净", "Clean")], ["swap", T("恶意软件换掉 Bob 的地址", "Malware swaps Bob's address")], ["change", T("恶意软件换掉找零地址", "Malware swaps the change address")]], "honest")}
    </div>
    <div class="stepper" id="ps-steps"></div>
    <div class="demo-btns"><button class="demo-btn" id="ps-back">← ${T("上一步", "Back")}</button><button class="demo-btn" id="ps-next">${T("下一步", "Next")} →</button></div>
    <div id="ps-body">${T("正在从教学助记词派生 Alice 的密钥…", "Deriving Alice's keys from the teaching mnemonic…")}</div>
    <p class="demo-tip">${T("先用“干净”走完六步：最后的 txid 与课程里 Alice 的真实交易完全一致。再选“恶意软件换掉 Bob 的地址”：电脑屏幕照旧显示 Bob 的地址，只有硬件钱包的屏幕说了实话。", "Walk all six steps in “Clean” first: the final txid matches Alice's real transaction from the course exactly. Then pick “Malware swaps Bob's address”: the computer screen still shows Bob's address, and only the hardware wallet's screen tells the truth.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let scn = "honest", step = 0, decision = null, run = null;
  await new Promise((r) => setTimeout(r));
  const ref = B.parseTx(ALICE_TX.hex).tx;

  function recompute() { run = runPipeline(scn, decision === "approve"); }
  function render() {
    const maxStep = decision === "reject" ? 2 : 5;
    step = Math.min(step, maxStep);
    $("#ps-steps").innerHTML = ROLES.map((r, i) => `<div class="step ${i === step ? "active" : i < step ? "done" : ""}"><div class="sn">${i + 1}</div><div><div class="st">${en ? r.en[0] : r.zh[0]} <small class="tag">${en ? r.en[1] : r.zh[1]}</small></div>${i === step ? `<div class="sd">${en ? r.en[2] : r.zh[2]}</div>` : ""}</div></div>`).join("");
    $("#ps-back").disabled = step === 0;
    $("#ps-next").disabled = step >= maxStep || (step === 2 && !decision);
    const st = run.stages[Math.min(step, run.stages.length - 1)];
    const prev = step > 0 ? run.stages[Math.min(step - 1, run.stages.length - 1)] : null;
    const prevKeys = new Set(prev ? psbtFields(prev).map((f) => f.map + f.kv.type + B.hex(f.kv.keydata || new Uint8Array(0)) + B.hex(f.kv.value)) : []);
    const bytes = serializePsbt(st), b64 = base64(bytes);
    let html = "";
    if (step === 2) html += deviceScreen();
    if (step === 5 && run.final) html += extractView();
    html += `<div class="stat-row">
      <div class="stat"><div class="k">${T("PSBT 大小", "PSBT size")}</div><div class="v">${bytes.length} B</div></div>
      <div class="stat"><div class="k">${T("字段数", "Fields")}</div><div class="v">${psbtFields(st).length}</div></div>
      <div class="stat"><div class="k">${T("开头的魔数", "Magic prefix")}</div><div class="v acc">70736274ff</div><div class="s">"psbt" + 0xff</div></div></div>`;
    html += `<div class="table-wrap"><table><tr><th>${T("映射", "Map")}</th><th>${T("类型", "Type")}</th><th>${T("值（节选）", "Value (excerpt)")}</th></tr>` +
      psbtFields(st).map((f) => { const isNew = prev && !prevKeys.has(f.map + f.kv.type + B.hex(f.kv.keydata || new Uint8Array(0)) + B.hex(f.kv.value)); return `<tr${isNew ? ' style="background:var(--orange-soft)"' : ""}><td>${f.map}</td><td><code>0x${f.kv.type.toString(16).padStart(2, "0")} ${f.name}</code>${isNew ? ` <span class="tag hl">${T("新", "new")}</span>` : ""}</td><td><code>${describe(f)}</code></td></tr>`; }).join("") + `</table></div>`;
    html += `<div class="demo-label">Base64 (${b64.length} ${T("字符", "chars")})</div><div class="demo-out demo-out-sm">${b64.slice(0, 120)}…</div>`;
    $("#ps-body").innerHTML = html;
    root.querySelectorAll("[data-decide]").forEach((b) => b.addEventListener("click", () => { decision = b.dataset.decide; recompute(); render(); }));
  }
  function describe(f) {
    const v = f.kv.value;
    if (f.name === "UNSIGNED_TX") return `${v.length} B · ${T("2 入 2 出，签名位是空的", "2 in, 2 out, signature slots empty")}`;
    if (f.name === "WITNESS_UTXO") { const val = Number(new DataView(v.buffer, v.byteOffset).getBigUint64(0, true)); return `${val.toLocaleString()} sat · ${B.segwitAddress(v.slice(11), 0).slice(0, 14)}…`; }
    if (f.name === "BIP32_DERIVATION") { const dv = new DataView(v.buffer, v.byteOffset); const path = []; for (let o = 4; o < v.length; o += 4) { const i = dv.getUint32(o, true); path.push(i >= H ? i - H + "h" : String(i)); } return `pub ${B.hex(f.kv.keydata).slice(0, 10)}… ← [${B.hex(v.slice(0, 4))}/${path.join("/")}]`; }
    if (f.name === "PARTIAL_SIG") return `${v.length} B · ${B.hex(v).slice(0, 16)}…01`;
    if (f.name === "FINAL_SCRIPTWITNESS") return `${v.length} B · [sig, pubkey]`;
    return B.hex(v).slice(0, 24) + "…";
  }
  function deviceScreen() {
    const rows = run.screen.map((o, i) => {
      if (o.isChange) return `<div class="ok">↩︎ ${T("找零", "Change")} ${o.value.toLocaleString()} sat → ${T("本设备派生的 m/84'/0'/0'/1/0 ✓（不单独询问）", "re-derived by this device at m/84'/0'/0'/1/0 ✓ (not asked about)")}</div>`;
      const bob = BOB.receive[0], match = o.addr === bob && i === 0;
      return `<div class="${match ? "" : "bad"}">➡️ ${T("发送", "Send")} <b>${o.value.toLocaleString()} sat</b> ${T("到", "to")}<br><code style="font-size:15px">${o.addr}</code>${o.claimedButFake ? `<br>⚠️ ${T("自称找零，但与本设备派生的找零地址不符：按外部付款显示", "claims to be change, but does not match the change address this device derives: shown as an outside payment")}` : ""}</div>`;
    }).join("");
    const pc = `<div class="demo-meta">🖥️ ${T("电脑屏幕显示：", "Computer screen says: ")}${T("付给 Bob", "pay Bob")} <code>${BOB.receive[0]}</code> · ${T("找零", "change")} 23,955 sat · ${T("手续费", "fee")} 1,045 sat</div>`;
    const inv = `<div class="demo-meta">🧾 ${T("Bob 手机上的收款码（Alice 当面核对）：", "Bob's invoice on Bob's phone (Alice checks in person): ")}<code>${BOB.receive[0]}</code></div>`;
    const btns = decision ? "" : `<div class="demo-btns"><button class="demo-btn" data-decide="approve">✅ ${T("在设备上确认", "Approve on device")}</button><button class="demo-btn" data-decide="reject">🛑 ${T("拒绝", "Reject")}</button></div>`;
    let verdict = "";
    if (decision === "reject") verdict = `<div class="demo-log"><div class="${scn === "honest" ? "warn" : "ok"}">${scn === "honest" ? T("什么也没签。交易是干净的，Alice 可以回到第 3 步重新确认。", "Nothing was signed. This transaction was clean; Alice can go back and approve it.") : T("✓ 拒绝得对：没有产生任何签名，Mallory 拿到的 PSBT 一文不值。Alice 应该换一台干净的电脑重新发起。", "✓ Right call: no signature exists, so the PSBT Mallory holds is worthless. Alice should start again from a clean computer.")}</div></div>`;
    if (decision === "approve" && run.sigs) {
      const same = run.sigs.map((s, i) => B.equalBytes(s.sig, ref.inputs[i].witness[0]));
      verdict = `<div class="demo-log">${run.sigs.map((s, i) => `<div>${T("输入", "Input")} ${i}: sighash <code>${B.hex(s.sighash).slice(0, 16)}…</code> ${B.hex(s.sighash) === ALICE_TX.sighashes[i] ? `<span class="tag ok">= ALICE_TX</span>` : `<span class="tag bad">${T("≠ 原交易", "≠ original")}</span>`} · ${T("签名", "sig")} ${s.sig.length} B ${same[i] ? `<span class="tag ok">${T("与 ALICE_TX 逐字节相同", "byte-identical to ALICE_TX")}</span>` : ""}</div>`).join("")}${scn !== "honest" ? `<div class="bad">${T("签名完全有效——网络无从分辨。钱会流向 Mallory。", "The signatures are perfectly valid — the network cannot tell. The money goes to Mallory.")}</div>` : `<div class="ok">${T("RFC 6979 让签名是确定性的：同样的钥匙签同样的交易，得到同样的字节。", "RFC 6979 makes signatures deterministic: same key, same transaction, same bytes.")}</div>`}</div>`;
    }
    return `${pc}<div class="scn" style="border-color:var(--orange-line)"><div class="scn-q">🔒 ${T("硬件钱包屏幕", "Hardware-wallet screen")}</div><div class="demo-log">${rows}<div>💸 ${T("手续费", "Fee")} ${run.fee.toLocaleString()} sat (${(run.fee / PAYMENT.vsize).toFixed(0)} sat/vB)</div></div>${inv}${btns}${verdict}</div>`;
  }
  function extractView() {
    const f = run.final, ok = f.hex === ALICE_TX.hex;
    return `<div class="kv"><span class="k">txid</span><span class="v hl">${f.txid}</span><span class="k">${T("重量 / vsize", "Weight / vsize")}</span><span class="v">${f.weight.weight} WU / ${f.weight.vsize} vB</span></div>
      <div class="demo-log"><div class="${ok ? "ok" : "bad"}">${ok ? T("✓ 与课程里 Alice 的真实交易逐字节一致（txid b8f86e…a99b）。", "✓ Byte-for-byte identical to Alice's real transaction in the course (txid b8f86e…a99b).") : T("✗ 这不是 Alice 想发的交易：输出被换过，但签名有效。", "✗ This is not the transaction Alice meant to send: an output was swapped, yet the signatures are valid.")}</div></div>
      <div class="demo-out demo-out-sm">${f.hex.slice(0, 180)}…</div>`;
  }
  onSeg(root, "scn", (v) => { scn = v; decision = null; step = Math.min(step, 2); recompute(); render(); });
  $("#ps-next").addEventListener("click", () => { step++; render(); });
  $("#ps-back").addEventListener("click", () => { if (step > 0) step--; if (step < 2) decision = null; recompute(); render(); });
  recompute();
  render();
}
