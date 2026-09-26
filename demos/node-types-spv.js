// Inline demo · node-types-spv — what a light (SPV) client can and cannot check, with real hashes.
// A toy block of 8 transactions includes Alice's real txid. The SPV wallet gets the 80-byte header plus a
// 3-hash Merkle branch and verifies inclusion with real SHA256d. Mallory can slip an invalid transaction into the
// same block: the Merkle proof still verifies, so the SPV wallet can't tell — only a full node that checks every tx can.
import { merkleRoot, merkleProof, verifyMerkleProof, hash256, utf8, hex, reverse, short } from "./_btc.js";
import { ALICE_TX } from "./_cast.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const fake = (s) => hex(reverse(hash256(utf8(s))));
  const others = ["coinbase · Carol", "tx · exchange batch", "tx · coffee", "tx · consolidation", "tx · Lightning open", "tx · rent", "tx · payroll"].map(fake);
  const ALICE_I = 2, BAD_I = 5;

  root.innerHTML = `<div class="demo">
    <div class="demo-head">🔍 ${T("SPV 钱包能验证什么？", "What can an SPV wallet verify?")} <small>${T("真实的 SHA256d 默克尔证明", "a real SHA256d Merkle proof")}</small></div>
    <div class="demo-btns">
      <label class="demo-check"><input type="checkbox" id="ns-bad"> ${T("Mallory 在同一个区块里塞进一笔凭空造币的无效交易", "Mallory slips an invalid, coin-creating transaction into the same block")}</label>
      <label class="demo-check"><input type="checkbox" id="ns-tamper"> ${T("服务器篡改证明里的一个哈希", "The server alters one hash in the proof")}</label>
    </div>
    <div class="demo-out" id="ns-out"></div>
    <div class="stat-row" id="ns-s"></div>
    <p class="demo-tip">${T("勾上第一个框：区块里多了一笔无效交易，默克尔根变了，但证明仍然对得上——SPV 钱包只能确认“Alice 的交易在这个块里”，确认不了“这个块是合规的”。勾上第二个框：证明立刻失败，篡改瞒不过哈希。", "Tick the first box: an invalid transaction joins the block, the Merkle root changes, yet the proof still checks out — the SPV wallet can confirm “Alice's transaction is in this block”, not “this block is valid”. Tick the second: the proof fails at once; hashes don't let tampering slide.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  function run() {
    const bad = $("#ns-bad").checked, tamper = $("#ns-tamper").checked;
    const txids = [others[0], others[1], ALICE_TX.txid, others[2], others[3], others[4], others[5], others[6]];
    if (bad) txids[BAD_I] = fake("Mallory · creates 100 BTC from nothing");
    const rootHex = merkleRoot(txids);
    const proof = merkleProof(txids, ALICE_I).map((p) => ({ ...p }));
    if (tamper) proof[1].hash = proof[1].hash.slice(0, 63) + (proof[1].hash[63] === "0" ? "1" : "0");
    const ok = verifyMerkleProof(ALICE_TX.txid, proof, rootHex);
    const lines = txids.map((t, i) => `${i === ALICE_I ? "▶" : " "} #${i} ${short(t, 10)}${i === ALICE_I ? T("  ← Alice 的交易", "  ← Alice's tx") : ""}${bad && i === BAD_I ? T("  ← 无效！", "  ← invalid!") : ""}`);
    $("#ns-out").innerHTML = `<b>${T("区块里的 8 笔交易（txid）", "The block's 8 transactions (txids)")}</b><br><span style="font-family:var(--mono);font-size:12px;white-space:pre">${lines.join("\n")}</span>
      <br><b>${T("区块头里的默克尔根", "Merkle root in the header")}</b>: <code>${short(rootHex, 12)}</code>
      <br><b>${T("服务器发来的证明（3 个哈希）", "Proof sent by the server (3 hashes)")}</b>:<br><span style="font-family:var(--mono);font-size:12px">${proof.map((p, k) => `${k + 1}. ${p.side === "left" ? T("左", "left ") : T("右", "right")} ${short(p.hash, 10)}${tamper && k === 1 ? " ✎" : ""}`).join("<br>")}</span>
      <br><br><span class="pill ${ok ? "ok" : "bad"}">${ok ? T("✓ 证明有效：Alice 的交易在这个区块里", "✓ Proof valid: Alice's transaction is in this block") : T("✗ 证明无效：算出的根和区块头对不上", "✗ Proof invalid: the computed root doesn't match the header")}</span>
      ${bad ? `<br><br><span class="pill bad">${T("但这个区块含有无效交易：全节点会整块拒绝，SPV 钱包却看不见", "But this block holds an invalid transaction: a full node rejects the whole block, the SPV wallet cannot see it")}</span>` : ""}`;
    const spvBytes = 80 + 32 * 3 + ALICE_TX.total;
    $("#ns-s").innerHTML = `
      <div class="stat"><div class="k">${T("SPV 下载的数据", "SPV downloaded")}</div><div class="v acc">${spvBytes} B</div><div class="s">${T("区块头 80 + 证明 96 + 交易 371", "header 80 + proof 96 + tx 371")}</div></div>
      <div class="stat"><div class="k">${T("全节点下载的数据", "A full node downloads")}</div><div class="v">≈ 1.6 MB</div><div class="s">${T("一个典型的满区块", "a typical full block")}</div></div>
      <div class="stat"><div class="k">${T("证明长度", "Proof length")}</div><div class="v">⌈log₂ 8⌉ = 3</div><div class="s">${T("4,000 笔交易也只要 12 个", "only 12 even for 4,000 txs")}</div></div>`;
  }
  ["#ns-bad", "#ns-tamper"].forEach((s) => { $(s).addEventListener("change", run); $(s).addEventListener("click", run); });
  run();
}
