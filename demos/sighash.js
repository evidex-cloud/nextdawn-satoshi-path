// Main demo · sighash — which bytes does a signature cover? Real BIP143 digests of Alice's real transaction.
// Pick an input and a SIGHASH flag, tick edits (swap Bob's output, add an input, change locktime, lie about the amount…)
// and see, field by field, whether the digest — and therefore the signature — survives. The coverage matrix is computed
// live by hashing every edit under every flag. For flags other than ALL you can really sign with Alice's public
// teaching key (derived from the public teaching mnemonic) and verify the signature against the edited transaction.
import * as B from "./_btc.js";
import { seg, onSeg, esc } from "./_viz.js";
import { ALICE_TX, ALICE_UTXOS, teachingWallet } from "./_cast.js";

const MALLORY = B.p2wpkhScript(B.hash160(B.utf8("Mallory")));
const EXTRA_IN = B.hex(B.reverse(B.hash256(B.utf8("sighash demo: a stranger's coin"))));
const FLAGS = [[0x01, "ALL"], [0x02, "NONE"], [0x03, "SINGLE"], [0x81, "ALL|ACP"], [0x82, "NONE|ACP"], [0x83, "SINGLE|ACP"]];
const FIELDS = [["nVersion", 0, 4], ["hashPrevouts", 4, 36], ["hashSequence", 36, 68], ["outpoint", 68, 104], ["scriptCode", 104, 130], ["amount", 130, 138], ["nSequence", 138, 142], ["hashOutputs", 142, 174], ["nLockTime", 174, 178], ["sighash type", 178, 182]];

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const base = B.parseTx(ALICE_TX.hex).tx;
  const clone = (tx) => ({ ...tx, inputs: tx.inputs.map((i) => ({ ...i })), outputs: tx.outputs.map((o) => ({ ...o })) });

  const EDITS = [
    ["bobAmt", T("Bob 的输出从 100,000 改成 90,000", "Bob's output: 100,000 → 90,000"), (tx) => { tx.outputs[0].value = 90000; }],
    ["bobDest", T("Bob 的输出改成付给 Mallory", "Bob's output now pays Mallory"), (tx) => { tx.outputs[0].script = MALLORY; }],
    ["change", T("找零从 23,955 改成 13,955（多付 10,000 手续费）", "Change: 23,955 → 13,955 (10,000 more in fees)"), (tx) => { tx.outputs[1].value = 13955; }],
    ["addOut", T("末尾再加一个输出", "Append a third output"), (tx) => { tx.outputs.push({ value: 5000, script: MALLORY }); }],
    ["addIn", T("再加一个别人的输入", "Add a stranger's input"), (tx) => { tx.inputs.push({ txid: EXTRA_IN, vout: 0, scriptSig: new Uint8Array(0), sequence: 0xfffffffd, witness: [] }); }],
    ["otherSeq", T("改另一个输入的 nSequence", "Change the other input's nSequence"), (tx, idx) => { tx.inputs[1 - idx].sequence = 0xfffffffe; }],
    ["ownSeq", T("改本输入的 nSequence", "Change this input's own nSequence"), (tx, idx) => { tx.inputs[idx].sequence = 0xfffffffe; }],
    ["locktime", T("nLockTime 从 0 改成 968,645", "nLockTime: 0 → 968,645"), (tx) => { tx.locktime = 968645; }],
    ["amount", T("告诉签名者一个假金额（本输入的币值 ÷ 10）", "Tell the signer a false amount (this coin's value ÷ 10)"), null],
  ];

  root.innerHTML = `<div class="demo">
    <div class="demo-head">✍️ ${T("签名到底签了什么？Alice 真实交易的 BIP143 摘要", "What does the signature cover? BIP143 digests of Alice's real transaction")}</div>
    <div class="demo-grid">
      <div class="demo-block"><div class="demo-label">${T("签哪个输入", "Which input signs")}</div>${seg("sin", [["0", T("输入 0 · 80,000 聪", "input 0 · 80,000 sats")], ["1", T("输入 1 · 45,000 聪", "input 1 · 45,000 sats")]], "0")}</div>
      <div class="demo-block"><div class="demo-label">${T("SIGHASH 标志", "SIGHASH flag")}</div>${seg("sfl", FLAGS.map(([v, n]) => [String(v), n]), "1")}</div>
    </div>
    <div class="demo-meta" id="sh-use"></div>
    <div class="demo-block"><div class="demo-label">${T("签名之后，有人改了交易：", "After signing, someone edits the transaction:")}</div><div id="sh-edits"></div></div>
    <div id="sh-fields"></div>
    <div class="kv" id="sh-res"></div>
    <div class="demo-btns"><button class="demo-btn" id="sh-sign">🔏 ${T("用这个标志真的签一次（Alice 的教学私钥）", "Really sign with this flag (Alice's teaching key)")}</button></div>
    <div class="demo-log" id="sh-log"></div>
    <div class="demo-block"><div class="demo-label">${T("覆盖矩阵（实时计算）：🔒 = 这项改动会让签名失效；✎ = 签名不在乎", "Coverage matrix (computed live): 🔒 = this edit breaks the signature; ✎ = the signature doesn't care")}</div><div id="sh-matrix" style="overflow-x:auto"></div></div>
    <p class="demo-tip">${T("在 ALL 下随便勾一项，签名都会失效；切到 ALL|ACP，“再加一个别人的输入”就变成 ✎——这就是众筹交易的原理。再勾“假金额”：无论什么标志都是 🔒，因为 BIP143 把被花的金额写进了摘要，硬件钱包因此不会被骗着多付手续费。", "Under ALL, every edit breaks the signature. Switch to ALL|ACP and “add a stranger's input” turns into ✎ — that is how crowdfunding transactions work. Then tick “false amount”: it is 🔒 under every flag, because BIP143 puts the spent amount into the digest, so a hardware wallet cannot be tricked into overpaying fees.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let idx = 0, flag = 1;
  const on = new Set();
  const keys = {}; // derived private keys, cached per input

  const scriptCode = (i) => B.p2wpkhScriptCode(B.hash160(base.inputs[i].witness[1]));
  function digest(editSet, i, f) {
    const tx = clone(base);
    let amount = ALICE_UTXOS[i].value;
    for (const [id, , fn] of EDITS) if (editSet.has(id)) { if (fn) fn(tx, i); else amount = Math.round(amount / 10); }
    return B.sighashSegwitV0(tx, i, scriptCode(i), amount, f);
  }
  const USE = {
    1: T("ALL：锁定所有输入和所有输出。普通付款都用它（Alice 的真实签名就是 ALL）。", "ALL: fixes every input and every output. Ordinary payments use it (Alice's real signatures are ALL)."),
    2: T("NONE：锁定输入，不管输出——一张“空白支票”：谁拿到都能填收款人。几乎没人用。", "NONE: fixes the inputs, ignores the outputs — a blank cheque: whoever holds it fills in the payee. Almost never used."),
    3: T("SINGLE：只锁定与本输入同序号的那个输出，其余输出随意。", "SINGLE: fixes only the output with the same index as this input; other outputs are free."),
    0x81: T("ALL|ANYONECANPAY：锁定全部输出，但只锁定自己这个输入——别人可以往里加钱。众筹：凑够目标才有效。", "ALL|ANYONECANPAY: fixes all outputs but only this one input — others may add money. Crowdfunding: valid only once the goal is met."),
    0x82: T("NONE|ANYONECANPAY：只锁定自己这枚币——相当于把它交给任何人处置。", "NONE|ANYONECANPAY: fixes only this coin — effectively handing it to whoever wants it."),
    0x83: T("SINGLE|ANYONECANPAY：只锁定“这枚币 ↔ 那个输出”这一对。挂单、原子互换、PSBT 市场用它：“我这枚币，换那个价格”。", "SINGLE|ANYONECANPAY: fixes only the pair “this coin ↔ that output”. Used for offers, swaps and PSBT marketplaces: “my coin for that price”."),
  };

  function drawEdits() {
    $("#sh-edits").innerHTML = EDITS.map(([id, label]) => `<label class="demo-check"><input type="checkbox" data-ed="${id}" ${on.has(id) ? "checked" : ""}> ${esc(label)}</label>`).join("");
    root.querySelectorAll("[data-ed]").forEach((c) => c.addEventListener("change", () => { c.checked ? on.add(c.dataset.ed) : on.delete(c.dataset.ed); $("#sh-log").innerHTML = ""; draw(); }));
  }

  function draw() {
    $("#sh-use").textContent = USE[flag];
    const orig = digest(new Set(), idx, flag), now = digest(on, idx, flag);
    const changed = B.hex(orig.hash) !== B.hex(now.hash);
    $("#sh-fields").innerHTML = `<div class="demo-label">${T(`BIP143 原像：${now.preimage.length} 字节，10 个字段（红色 = 被改动影响的字段）`, `BIP143 preimage: ${now.preimage.length} bytes, 10 fields (red = affected by the edits)`)}</div>
      <div class="hexview">${FIELDS.map(([name, a, b]) => {
        const x = B.hex(now.preimage.slice(a, b)), y = B.hex(orig.preimage.slice(a, b));
        const zero = /^0+$/.test(x) && b - a === 32;
        return `<span class="hx ${x !== y ? "c5" : zero ? "" : "c1"}" title="${esc(name)}" style="${x !== y ? "font-weight:700" : zero ? "opacity:.45" : ""}">${x}</span> `;
      }).join("")}</div>
      <div class="demo-meta">${FIELDS.map(([name, a, b]) => { const d = B.hex(now.preimage.slice(a, b)) !== B.hex(orig.preimage.slice(a, b)); const zero = b - a === 32 && /^0+$/.test(B.hex(now.preimage.slice(a, b))); return `<span class="tag ${d ? "bad" : zero ? "" : "hl"}">${name}${zero ? T(" = 全 0（不承诺）", " = zeros (not committed)") : ""}</span>`; }).join(" ")}</div>`;
    let real = "";
    if (flag === 1) {
      const [sig, pk] = base.inputs[idx].witness;
      const ok = B.ecdsaVerify(now.hash, B.derDecode(sig.slice(0, -1)), B.parsePubkey(pk));
      real = `<span class="k">${T("Alice 真实签名（ALL）对改后的交易", "Alice's real ALL signature vs the edited tx")}</span><span class="v">${ok ? `<span class="pill ok">${T("仍然有效", "still valid")}</span>` : `<span class="pill bad">${T("失效", "invalid")}</span>`}${!on.size && B.hex(now.hash) === ALICE_TX.sighashes[idx] ? ` <span class="tag ok">${T("= _cast.js 里的真实摘要", "= the real digest in _cast.js")}</span>` : ""}</span>`;
    }
    $("#sh-res").innerHTML = `<span class="k">${T("原交易的摘要", "Digest of the original")}</span><span class="v">${B.hex(orig.hash)}</span>
      <span class="k">${T("改动后的摘要", "Digest after the edits")}</span><span class="v ${changed ? "" : "hl"}">${B.hex(now.hash)}</span>
      <span class="k">${T("结论", "Verdict")}</span><span class="v">${!on.size ? T("（还没有改动）", "(no edits yet)") : changed ? `<span class="pill bad">${T("摘要变了 → 这个标志的签名失效", "digest changed → a signature with this flag breaks")}</span>` : `<span class="pill ok">${T("摘要没变 → 签名照样有效", "digest unchanged → the signature still holds")}</span>`}</span>${real}`;
    $("#sh-sign").disabled = flag === 1;
    drawMatrix();
  }

  function drawMatrix() {
    const origs = FLAGS.map(([f]) => B.hex(digest(new Set(), idx, f).hash));
    const rows = EDITS.map(([id, label]) => `<tr><td style="text-align:left">${esc(label)}</td>${FLAGS.map(([f], j) => {
      const covered = B.hex(digest(new Set([id]), idx, f).hash) !== origs[j];
      return `<td style="${f === flag ? "background:var(--orange-soft)" : ""}">${covered ? "🔒" : "✎"}</td>`;
    }).join("")}</tr>`).join("");
    $("#sh-matrix").innerHTML = `<table class="sc" style="font-size:12.5px"><thead><tr><th style="text-align:left">${T(`输入 ${idx} 的签名 ↓ / 标志 →`, `input ${idx}'s signature ↓ / flag →`)}</th>${FLAGS.map(([f, n]) => `<th style="${f === flag ? "color:var(--orange-ink)" : ""}">${n}</th>`).join("")}</tr></thead><tbody>${rows}</tbody></table>`;
  }

  $("#sh-sign").addEventListener("click", async () => {
    const btn = $("#sh-sign"); btn.disabled = true;
    $("#sh-log").innerHTML = `<div>${T("正在从 Alice 的公开助记词派生私钥（PBKDF2，约 0.2 秒）…", "Deriving Alice's key from the public mnemonic (PBKDF2, ~0.2 s)…")}</div>`;
    await new Promise((r) => setTimeout(r, 20));
    try {
      if (!keys[idx]) { const m = await teachingWallet("Alice"); keys[idx] = B.derivePath(m, ALICE_UTXOS[idx].path); }
      const node = keys[idx];
      const pkOk = B.hex(node.pub) === B.hex(base.inputs[idx].witness[1]);
      const orig = digest(new Set(), idx, flag).hash, now = digest(on, idx, flag).hash;
      const sig = B.ecdsaSign(orig, node.priv);
      const ok = B.ecdsaVerify(now, sig, node.pubPt);
      const der = B.hex(B.derEncode(sig)) + flag.toString(16).padStart(2, "0");
      $("#sh-log").innerHTML = `<div>${T("派生出的公钥与见证里的一致：", "Derived key matches the witness key: ")}${pkOk ? "✓" : "✗"}</div>
        <div>${T("新签名（DER + 标志字节）：", "New signature (DER + flag byte): ")}<code>${der.slice(0, 24)}…${der.slice(-6)}</code></div>
        <div class="${ok ? "ok" : "bad"}">${ok ? "✓" : "✗"} ${ok ? T("在改动后的交易上验证通过——这些改动在该标志的承诺范围之外。", "verifies on the edited transaction — these edits lie outside what this flag commits to.") : T("在改动后的交易上验证失败——改动触及了该标志承诺的字段。", "fails on the edited transaction — the edits touched a field this flag commits to.")}</div>
        <div class="demo-meta">⚠️ ${T("教学私钥是公开的，永远不要往这些地址打真钱。", "Teaching keys are public: never send real coins to these addresses.")}</div>`;
    } catch (e) { $("#sh-log").innerHTML = `<div class="bad">${esc(e.message)}</div>`; }
    btn.disabled = flag === 1;
  });
  onSeg(root, "sin", (v) => { idx = +v; $("#sh-log").innerHTML = ""; draw(); });
  onSeg(root, "sfl", (v) => { flag = +v; $("#sh-log").innerHTML = ""; draw(); });
  drawEdits();
  draw();
}
