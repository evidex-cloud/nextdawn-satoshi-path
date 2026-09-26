// Inline demo · raw-transaction-txid — how txid and wtxid are computed from Alice's real bytes, step by step.
// txid = reverse(SHA256d(serialization WITHOUT marker/flag and witness)); wtxid = reverse(SHA256d(full serialization)).
// Two real edits: malleate input 0's ECDSA signature (s → n − s, still valid) and move 1 sat between the outputs.
// The signature check is real: BIP143 sighash recomputed + ecdsaVerify.
import * as B from "./_btc.js";
import { ALICE_TX, ALICE_UTXOS } from "./_cast.js";
import { tex, typeset } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const orig = B.parseTx(ALICE_TX.hex).tx;
  root.innerHTML = `<div class="demo">
    <div class="demo-head">🪪 ${T("txid 与 wtxid 是怎样算出来的", "How txid and wtxid are computed")} <small>${T("Alice 的真实交易", "Alice's real transaction")}</small></div>
    <div class="demo-btns">
      <button class="demo-btn" id="tx-mal">🎭 ${T("改写签名：s → n − s（签名依然有效）", "Rewrite the signature: s → n − s (still valid)")}</button>
      <button class="demo-btn" id="tx-amt">✏️ ${T("从找零挪 1 聪给 Bob", "Move 1 sat from change to Bob")}</button>
      <button class="demo-btn" id="tx-reset">↺ ${T("还原", "Reset")}</button>
    </div>
    <div class="stepper" id="tx-steps"></div>
    <div class="stat-row" id="tx-stats"></div>
    <div id="tx-f"></div>
    <p class="demo-tip">${T("先点“改写签名”：签名仍然验证通过，wtxid 变了，txid 纹丝不动，因为 txid 根本不看见证区。再点“挪 1 聪”：两个 ID 都变，而且原签名立刻失效。", "Click “Rewrite the signature” first: the signature still verifies, the wtxid changes, and the txid does not move, because the txid never looks at the witness. Then “Move 1 sat”: both IDs change and the old signature instantly becomes invalid.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let tx = orig, mal = false, moved = false;

  function build() {
    tx = {
      ...orig,
      inputs: orig.inputs.map((inp, k) => {
        if (k || !mal) return inp;
        const sig = B.derDecode(inp.witness[0].slice(0, -1));
        return { ...inp, witness: [B.concat(B.derEncode({ r: sig.r, s: B.CURVE.n - sig.s }), Uint8Array.of(1)), inp.witness[1]] };
      }),
      outputs: orig.outputs.map((o, k) => (moved ? { ...o, value: o.value + (k === 0 ? 1 : -1) } : o)),
    };
  }
  const short = (h, n = 20) => h.slice(0, n) + "…" + h.slice(-8);

  function render() {
    build();
    const full = B.serializeTx(tx, true), base = B.serializeTx(tx, false);
    const h1 = B.sha256(base), h2 = B.sha256(h1), id = B.hex(B.reverse(h2));
    const wid = B.hex(B.reverse(B.hash256(full)));
    const inp = tx.inputs[0];
    const z = B.sighashSegwitV0(tx, 0, B.p2wpkhScriptCode(B.hash160(inp.witness[1])), ALICE_UTXOS[0].value, 1).hash;
    const ok = B.ecdsaVerify(z, B.derDecode(inp.witness[0].slice(0, -1)), B.parsePubkey(inp.witness[1]));
    const step = (n, t, d) => `<div class="step done"><div class="sn">${n}</div><div><div class="st">${t}</div><div class="sd" style="font-family:var(--mono);word-break:break-all">${d}</div></div></div>`;
    $("#tx-steps").innerHTML =
      step(1, T(`完整字节：${full.length} 字节`, `Full bytes: ${full.length} bytes`), short(B.hex(full), 40)) +
      step(2, T(`去掉 marker/flag（2 字节）和见证区（${full.length - base.length - 2} 字节）→ ${base.length} 字节`, `Drop marker/flag (2 bytes) and the witness (${full.length - base.length - 2} bytes) → ${base.length} bytes`), short(B.hex(base), 40)) +
      step(3, T("SHA-256 一次", "SHA-256 once"), B.hex(h1)) +
      step(4, T("再 SHA-256 一次（SHA256d）", "SHA-256 again (SHA256d)"), B.hex(h2)) +
      step(5, T("字节倒序 → 浏览器里看到的 txid", "Reverse the bytes → the txid explorers show"), `<b style="color:var(--orange-ink)">${id}</b>`);
    const same = id === ALICE_TX.txid, wsame = wid === ALICE_TX.wtxid;
    $("#tx-stats").innerHTML = `
      <div class="stat"><div class="k">txid</div><div class="v ${same ? "pos" : "neg"}">${same ? T("没变", "unchanged") : T("变了", "changed")}</div><div class="s">${id.slice(0, 12)}…</div></div>
      <div class="stat"><div class="k">wtxid</div><div class="v ${wsame ? "pos" : "neg"}">${wsame ? T("没变", "unchanged") : T("变了", "changed")}</div><div class="s">${wid.slice(0, 12)}…</div></div>
      <div class="stat"><div class="k">${T("输入 0 的签名", "Input 0's signature")}</div><div class="v ${ok ? "pos" : "neg"}">${ok ? T("有效 ✓", "valid ✓") : T("无效 ✗", "invalid ✗")}</div><div class="s">${T("真实 BIP143 + ECDSA 验证", "real BIP143 + ECDSA check")}</div></div>
      <div class="stat"><div class="k">${T("大小", "Size")}</div><div class="v">${base.length} / ${full.length}</div><div class="s">${T("基础 / 总字节", "base / total bytes")}</div></div>`;
    $("#tx-f").innerHTML = tex(`\\text{txid} = \\operatorname{rev}\\big(\\operatorname{SHA256}(\\operatorname{SHA256}(\\underbrace{\\text{${en ? "base bytes" : "基础字节"}}}_{${base.length}\\ \\text{B}}))\\big) \\quad \\text{wtxid} = \\operatorname{rev}\\big(\\operatorname{SHA256d}(\\underbrace{\\text{${en ? "all bytes" : "全部字节"}}}_{${full.length}\\ \\text{B}})\\big)`, true)
      + (mal ? `<div class="demo-meta">${T("n − s 是一个“高 S”值：共识规则认它有效，但多年来节点的中继政策只接受“低 S”签名，正是为了堵住这种改写。SegWit 让它连 txid 都碰不到。", "n − s is a “high-S” value: consensus accepts it, but node relay policy has insisted on low-S signatures for years precisely to block this rewrite. SegWit makes it unable to touch the txid at all.")}</div>` : "");
    typeset($("#tx-f"));
  }
  $("#tx-mal").addEventListener("click", () => { mal = !mal; render(); });
  $("#tx-amt").addEventListener("click", () => { moved = !moved; render(); });
  $("#tx-reset").addEventListener("click", () => { mal = false; moved = false; render(); });
  render();
}
