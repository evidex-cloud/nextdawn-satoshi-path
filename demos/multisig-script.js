// Inline demo · multisig-script — a REAL 2-of-3 P2WSH spend, checked by OP_CHECKMULTISIG in the traced interpreter.
// Keys: Alice's savings set (BIP48 m/48'/0'/0'/2'/0/0 from three public teaching seeds, same as the descriptors demo).
// The spending transaction's BIP143 sighash (scriptCode = the witness script, amount = 1,000,000 sat) is signed with real
// RFC 6979 ECDSA; choose which keys sign, their order, and whether the dummy element is present, then run the script.
import * as B from "./_btc.js";
import { esc } from "./_viz.js";
import { ALICE } from "./_cast.js";
import { savingsMasters, SAVINGS_PATH, SAVINGS_LABELS } from "./descriptors.js";

export default async function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">✍️ ${T("真正跑一次 2-of-3：OP_CHECKMULTISIG", "Run a real 2-of-3: OP_CHECKMULTISIG")}</div>
    <div id="mx-keys">${T("正在派生三把钥匙…", "Deriving the three keys…")}</div>
    <div class="demo-block">
      <div class="demo-label">${T("谁来签名？", "Who signs?")}</div>
      <label class="demo-check"><input type="checkbox" id="mx-k0" checked> ${T("钥匙", "Key")} 1 · ${SAVINGS_LABELS[0][en ? "en" : "zh"]}</label>
      <label class="demo-check"><input type="checkbox" id="mx-k1"> ${T("钥匙", "Key")} 2 · ${SAVINGS_LABELS[1][en ? "en" : "zh"]}</label>
      <label class="demo-check"><input type="checkbox" id="mx-k2" checked> ${T("钥匙", "Key")} 3 · ${SAVINGS_LABELS[2][en ? "en" : "zh"]}</label>
      <label class="demo-check"><input type="checkbox" id="mx-rev"> ${T("把签名顺序颠倒", "Put the signatures in reverse order")}</label>
      <label class="demo-check"><input type="checkbox" id="mx-dummy" checked> ${T("包含开头的空占位元素（差一错误）", "Include the leading empty dummy element (the off-by-one)")}</label>
    </div>
    <div id="mx-res"></div>
    <div id="mx-trace"></div>
    <p class="demo-tip">${T("默认是钥匙 1 + 钥匙 3 签名：通过。只留一把：失败。颠倒顺序：失败，因为 OP_CHECKMULTISIG 只沿着公钥列表往前找，不回头。去掉空占位元素：栈不够弹，脚本出错。", "By default keys 1 and 3 sign: it passes. Keep just one: it fails. Reverse the order: it fails, because OP_CHECKMULTISIG only walks forward through the key list and never looks back. Remove the dummy element: the stack runs out and the script errors.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  await new Promise((r) => setTimeout(r));
  const keys = savingsMasters().map((m, i) => { const node = B.derivePath(m, SAVINGS_PATH + "/0/0"); return { i, node, fp: B.hex(m.fingerprint), pubHex: B.hex(node.pub) }; });
  const sorted = [...keys].sort((a, b) => (a.pubHex < b.pubHex ? -1 : 1));
  const ws = B.multisigScript(2, sorted.map((k) => k.node.pub));
  const addr = B.p2wshAddress(ws);
  const AMOUNT = 1000000, FEE = 730;
  const tx = {
    version: 2, locktime: 0,
    inputs: [{ txid: B.hex(B.sha256(B.utf8("Satoshi Path · fictional funding of Alice's 2-of-3 savings"))), vout: 0, sequence: 0xfffffffd, witness: [] }],
    outputs: [{ value: AMOUNT - FEE, script: B.addressInfo(ALICE.receive[0]).script }],
  };
  const { hash: z } = B.sighashSegwitV0(tx, 0, ws, AMOUNT, 1);
  const sigOf = keys.map((k) => B.concat(B.derEncode(B.ecdsaSign(z, k.node.priv)), Uint8Array.of(1)));
  const checkSig = (sig, pk) => { if (!sig.length) return false; try { return B.ecdsaVerify(z, B.derDecode(sig.slice(0, -1)), B.parsePubkey(pk)); } catch { return false; } };
  $("#mx-keys").innerHTML = `<div class="kv">
    <span class="k">${T("见证脚本", "Witness script")} (${ws.length} B)</span><span class="v">OP_2 ${sorted.map((k) => `&lt;${T("钥匙", "key")} ${k.i + 1}&gt;`).join(" ")} OP_3 OP_CHECKMULTISIG</span>
    <span class="k">${T("公钥排序", "Key order")}</span><span class="v">${T("按字节排序（sortedmulti / BIP67）：", "sorted by bytes (sortedmulti / BIP67): ")}${sorted.map((k) => `${k.i + 1}=${k.pubHex.slice(0, 8)}…`).join(" · ")}</span>
    <span class="k">P2WSH ${T("地址", "address")}</span><span class="v hl">${addr}</span>
    <span class="k">${T("花费交易的签名哈希", "Spend's sighash")} (BIP143)</span><span class="v">${B.hex(z).slice(0, 32)}…</span></div>`;

  function run() {
    const chosen = keys.filter((k) => $("#mx-k" + k.i).checked);
    let order = sorted.filter((k) => chosen.includes(k));
    const extra = order.length > 2;
    if (extra) order = order.slice(0, 2); // a wallet uses exactly m signatures: a 3rd would break segwit's clean-stack rule
    if ($("#mx-rev").checked) order = order.reverse();
    const stack = [...($("#mx-dummy").checked ? [new Uint8Array(0)] : []), ...order.map((k) => sigOf[k.i])];
    const r = B.runScript(B.parseScript(ws), { stack, checkSig });
    const witness = [...stack, ws];
    const wsize = witness.reduce((a, it) => a + B.varint(it.length).length + it.length, B.varint(witness.length).length);
    const signedTx = { ...tx, inputs: [{ ...tx.inputs[0], witness }] };
    const w = B.txWeight(signedTx);
    const zhNote = (n) => (en || !n ? n : n.replace(/(\d+)\/(\d+) signatures matched.*$/, "$1/$2 个签名匹配（另弹出一个占位元素：差一错误）"));
    $("#mx-res").innerHTML = `<div class="stat-row">
      <div class="stat"><div class="k">${T("结果", "Result")}</div><div class="v ${r.ok ? "pos" : "neg"}">${r.ok ? T("✓ 可以花", "✓ spendable") : T("✗ 被拒绝", "✗ rejected")}</div><div class="s">${r.ok ? "" : esc(r.error)}</div></div>
      <div class="stat"><div class="k">${T("见证大小", "Witness size")}</div><div class="v">${wsize} B</div><div class="s">${T("每字节 1 WU", "1 WU per byte")}</div></div>
      <div class="stat"><div class="k">${T("整笔交易", "Whole transaction")}</div><div class="v acc">${w.vsize} vB</div><div class="s">${w.weight} WU · ${T("1 入 1 出", "1 in, 1 out")}</div></div></div>
      <div class="demo-meta">${T("见证栈（自底向上）：", "Witness stack (bottom → top): ")}${stack.map((it) => (it.length ? `<code>&lt;sig ${T("钥匙", "key")} ${keys.find((k) => sigOf[k.i] === it).i + 1}&gt;</code>` : "<code>&lt;&gt;</code>")).join(" ")} <code>&lt;${T("见证脚本", "witness script")}&gt;</code></div>` +
      (extra ? `<div class="demo-meta">${T("三把都签了也只用两个签名：多塞一个会在栈上留下垃圾，违反隔离见证的“干净栈”规则。钱包只会放恰好 m 个签名。", "All three signed, but only two signatures are used: an extra one would leave junk on the stack and break SegWit's clean-stack rule. Wallets include exactly m signatures.")}</div>` : "");
    $("#mx-trace").innerHTML = `<div class="table-wrap"><table><tr><th>#</th><th>${T("操作", "Op")}</th><th>${T("栈（右为栈顶）", "Stack (top at right)")}</th><th>${T("说明", "Note")}</th></tr>` +
      r.steps.map((s, i) => `<tr><td>${i + 1}</td><td><code>${esc(s.op)}</code></td><td><code>${s.stack.map((h) => (h === "" ? "∅" : h.length > 16 ? h.slice(0, 6) + "…" : h)).join(" ") || "—"}</code></td><td>${esc(zhNote(s.note || ""))}</td></tr>`).join("") + `</table></div>`;
  }
  ["#mx-k0", "#mx-k1", "#mx-k2", "#mx-rev", "#mx-dummy"].forEach((s) => $(s).addEventListener("change", run));
  run();
}
