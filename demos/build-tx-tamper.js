// Inline demo · build-tx-tamper — change one thing in Alice's signed transaction and re-run the checks a node would run:
// parse, txid/wtxid, BIP143 signature check of each input against the REAL coin amounts, low-S policy, value balance,
// minimum relay fee. Shows what a signature protects (hashOutputs, hashSequence, amount…) and what SegWit keeps out of the txid.
import * as B from "./_btc.js";
import { seg, onSeg, hexView, esc } from "./_viz.js";
import { ALICE, ALICE_UTXOS, ALICE_TX } from "./_cast.js";

const N = B.CURVE.n;
const clone = (tx) => ({ ...tx, inputs: tx.inputs.map((i) => ({ ...i, witness: i.witness.map((w) => Uint8Array.from(w)) })), outputs: tx.outputs.map((o) => ({ ...o, script: Uint8Array.from(o.script) })) });

function check(tx) {
  const out = [];
  let reason = null;
  const coins = ALICE_UTXOS;
  tx.inputs.forEach((inp, i) => {
    const c = coins.find((u) => u.txid === inp.txid && u.vout === inp.vout);
    if (!c) { out.push(["bad", `in[${i}]`, "missing-inputs"]); reason = reason || "missing-inputs"; return; }
    const prog = B.addressInfo(c.address).program;
    const [sig, pub] = inp.witness;
    let d, pt, e = null;
    try { d = B.derDecode(sig.slice(0, -1)); pt = B.parsePubkey(pub); } catch { e = "Non-canonical DER signature"; }
    if (!e && !B.equalBytes(B.hash160(pub), prog)) e = "Witness program hash mismatch";
    let hi = false;
    if (!e) {
      const { hash } = B.sighashSegwitV0(tx, i, B.p2wpkhScriptCode(prog), c.value, sig[sig.length - 1]);
      if (!B.ecdsaVerify(hash, d, pt)) e = "Signature must be zero for failed CHECK(MULTI)SIG operation";
      hi = d.s > N / 2n;
    }
    if (e) { out.push(["bad", `in[${i}]`, e]); reason = reason || "mandatory-script-verify-flag-failed (" + e + ")"; }
    else if (hi) { out.push(["warn", `in[${i}]`, "S value is unnecessarily high"]); reason = reason || "non-mandatory-script-verify-flag (Non-canonical signature: S value is unnecessarily high)"; }
    else out.push(["ok", `in[${i}]`, "sig ✓"]);
  });
  const sumIn = coins.reduce((a, u) => a + u.value, 0), sumOut = tx.outputs.reduce((a, o) => a + o.value, 0);
  const fee = sumIn - sumOut, vs = B.txWeight(tx).vsize;
  if (fee < 0) reason = reason || "bad-txns-in-belowout";
  else if (fee < Math.ceil(vs * 0.1)) reason = reason || "min relay fee not met";
  return { rows: out, reason, fee, vs };
}

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const orig = B.parseTx(ALICE_TX.hex).tx;
  const origFields = new Map(B.parseTx(ALICE_TX.hex).fields.map((f) => [f.name, ALICE_TX.hex.slice(f.start * 2, f.end * 2)]));
  let aliceKey0 = null;
  const key0 = () => aliceKey0 || (aliceKey0 = B.derivePath(B.masterFromSeed(B.mnemonicToSeed(ALICE.mnemonic)), ALICE_UTXOS[0].path));
  const malloryProg = B.hash160(B.utf8("Mallory's key (made up for this demo)"));

  const MUT = {
    none: [T("原样", "unchanged"), (t) => t, T("原封不动的交易：两个签名都有效，手续费 1,045 聪。", "The untouched transaction: both signatures valid, fee 1,045 sats.")],
    bob: [T("Bob 的金额 +1 聪", "Bob's amount +1 sat"), (t) => { t.outputs[0].value += 1; return t; }, T("只改了 1 聪，两个签名就都失效了：hashOutputs 覆盖了所有输出，而每个输入的签名都包含它。", "A single sat breaks both signatures: hashOutputs covers every output, and every input's signature includes it.")],
    mallory: [T("把 Bob 换成 Mallory", "Swap Bob for Mallory"), (t) => { t.outputs[0].script = B.p2wpkhScript(malloryProg); return t; }, T("恶意软件最想做的事就是换收款地址。签名同样覆盖了输出脚本，所以换了地址，交易就作废了。硬件钱包在屏幕上显示地址，就是为了让你在签名之前发现这种调包。", "Swapping the payee is what malware most wants to do. The signature covers the output scripts too, so the swapped transaction is dead. Hardware wallets show the address on their screen so you can catch such a swap before signing.")],
    seq: [T("sequence 改成 ffffffff", "sequence → ffffffff"), (t) => { t.inputs[0].sequence = 0xffffffff; return t; }, T("sequence 也在签名范围内（hashSequence 和 nSequence），改动会让签名失效，而且 txid 也跟着变了。", "The sequence is signed as well (hashSequence and nSequence), so both signatures fail — and the txid changes too.")],
    lock: [T("locktime 改成 968,645", "locktime → 968,645"), (t) => { t.locktime = 968645; return t; }, T("真实钱包常把 locktime 设成当前高度来防“费用狙击”，但这必须在签名前定好；签完再改，签名就失效了。", "Real wallets often set locktime to the current height against fee sniping, but that must be decided before signing; changing it afterwards breaks the signatures.")],
    flip: [T("签名 0 翻转 1 比特", "flip 1 bit of sig 0"), (t) => { t.inputs[0].witness[0][10] ^= 1; return t; }, T("见证里的签名坏了，第 0 个输入验证失败。注意 txid 没变：签名不在 txid 的计算范围里，只有 wtxid 变了。", "The signature in the witness is broken, so input 0 fails. Note the txid is unchanged: signatures aren't part of the txid; only the wtxid changes.")],
    highs: [T("签名 1 换成 n − s", "sig 1 → (r, n − s)"), (t) => { const w = t.inputs[1].witness[0]; const d = B.derDecode(w.slice(0, -1)); t.inputs[1].witness[0] = B.concat(B.derEncode({ r: d.r, s: N - d.s }), Uint8Array.of(1)); return t; }, T("(r, n − s) 在数学上同样是有效签名，共识规则也接受；但节点的政策要求 low-S，所以不会转发。这正是 SegWit 之前的“交易延展性”：任何人都能这样改签名，改完 txid 就变了。SegWit 之后 txid 不变，只有 wtxid 变。", "(r, n − s) is mathematically just as valid and consensus accepts it, but node policy requires low-S, so it won't be relayed. This is pre-SegWit malleability: anyone could tweak a signature like this and change the txid. After SegWit the txid stays put; only the wtxid changes.")],
    lie: [T("签名时谎报金额", "signer told the wrong amount"), (t) => { const k = key0(); const { hash } = B.sighashSegwitV0(t, 0, B.p2wpkhScriptCode(B.hash160(k.pub)), 90000, 1); t.inputs[0].witness[0] = B.concat(B.derEncode(B.ecdsaSign(hash, k.priv)), Uint8Array.of(1)); return t; }, T("恶意软件告诉签名设备：输入 0 值 90,000 聪（实际 80,000）。设备据此签名，可 BIP143 把金额签了进去，节点用真实金额验证时签名对不上，交易作废。设备因此不会被骗去多付手续费。", "Malware tells the signing device that input 0 is worth 90,000 sats (it's really 80,000). The device signs accordingly — but BIP143 commits to the amount, so when a node checks against the real amount the signature fails and the transaction is dead. The device can't be tricked into overpaying the fee.")],
  };

  root.innerHTML = `<div class="demo">
    <div class="demo-head">🔧 ${T("动一个字节试试：节点会怎么判？", "Change one thing: what would a node say?")}</div>
    ${seg("tp-m", Object.entries(MUT).map(([k, v]) => [k, v[0]]), "none")}
    <div id="tp-hex" style="margin-top:10px"></div>
    <div class="demo-log" id="tp-log"></div>
    <div class="demo-meta" id="tp-why"></div>
    <p class="demo-tip">${T("红色是被改动的字段。对比“翻转签名比特”和“Bob 的金额 +1 聪”：前者只改了见证，txid 不变；后者改了签名覆盖的内容，两个签名一起失效。", "Red fields are the ones that changed. Compare “flip 1 bit of sig 0” with “Bob's amount +1 sat”: the first only touches the witness, so the txid stays the same; the second changes signed content, so both signatures fail at once.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  onSeg(root, "tp-m", (v) => run(v));

  function run(m) {
    const [, f, why] = MUT[m];
    const tx = f(clone(orig));
    const hexStr = B.hex(B.serializeTx(tx, true));
    const fields = B.parseTx(hexStr).fields;
    $("#tp-hex").innerHTML = hexView(fields.map((x) => { const hx = hexStr.slice(x.start * 2, x.end * 2), ch = origFields.get(x.name) !== hx; return { hex: hx, name: `${x.name}${ch ? " ✎" : ""}`, cls: ch ? 5 : 1 }; }));
    const c = check(tx), id = B.txid(tx), wid = B.wtxid(tx);
    const L = [];
    L.push(["ok", T("解析", "parse"), T("格式正确", "well-formed")]);
    L.push([id === ALICE_TX.txid ? "ok" : "warn", "txid", id === ALICE_TX.txid ? T("不变", "unchanged") : T("变了 → ", "changed → ") + id.slice(0, 16) + "…"]);
    L.push([wid === ALICE_TX.wtxid ? "ok" : "warn", "wtxid", wid === ALICE_TX.wtxid ? T("不变", "unchanged") : T("变了 → ", "changed → ") + wid.slice(0, 16) + "…"]);
    for (const r of c.rows) L.push(r);
    L.push([c.fee >= 0 ? "ok" : "bad", T("手续费", "fee"), `${c.fee.toLocaleString("en-US")} sat · ${(c.fee / c.vs).toFixed(2)} sat/vB`]);
    $("#tp-log").innerHTML = L.map(([cls, k, v]) => `<div class="${cls}">${cls === "ok" ? "✓" : cls === "bad" ? "✗" : "!"} <b>${esc(k)}</b>: ${esc(v)}</div>`).join("") +
      `<div class="${c.reason ? "bad" : "ok"}"><b>${T("结论", "verdict")}</b>: ${c.reason ? esc(T("拒绝 — ", "rejected — ") + c.reason) : T("接受（共识和政策都通过）", "accepted (consensus and policy both pass)")}</div>`;
    $("#tp-why").textContent = why;
  }
  run("none");
}
