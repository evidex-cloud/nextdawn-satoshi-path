// Inline demo · ledger-real — the first link of the real Bitcoin chain, recomputed from real bytes.
// Genesis coinbase (with the Times headline) → its txid = the genesis Merkle root → genesis header → SHA256d = block hash,
// which block 1 (mined 2009-01-09) stores in its "previous block hash" field. Edit the headline or the nonce and watch
// every downstream fingerprint change and the link to block 1 break.
import { hash256, hex, unhex, reverse, utf8, serializeHeader, bitsToTarget, bytesToBig } from "./_btc.js";
import { GENESIS } from "./_cast.js";

const BLOCK1 = { version: 1, prev: "000000000019d6689c085ae165831e934ff763ae46a2a6c172b3f1b60a8ce26f", merkleRoot: "0e3e2357e806b6cdb1f70b54c3a3a17b6714ee1f0e68bebb44a74b1efd512098", time: 1231469665, bits: 0x1d00ffff, nonce: 2573394689 };
const HEADLINE_HEX = hex(utf8(GENESIS.headline));

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const L = GENESIS.headline.length;
  root.innerHTML = `<div class="demo">
    <div class="demo-head">🔗 ${T("真实比特币的第一个链接：创世块 → 第 1 块", "The first real link: genesis → block 1")} <small>${T("全部用真实字节现场计算", "recomputed live from the real bytes")}</small></div>
    <div class="demo-grid">
      <div class="demo-block"><label class="demo-label" for="lr-head">${T(`创世币基交易里的报纸标题（${L} 个 ASCII 字符）`, `Headline inside the genesis coinbase (${L} ASCII characters)`)}</label>
        <input class="demo-inp mono" id="lr-head" maxlength="${L}" value="${GENESIS.headline}"></div>
      <div class="demo-block"><label class="demo-label" for="lr-nonce">${T("创世区块头的 nonce", "Genesis header nonce")}</label>
        <input class="demo-inp mono" id="lr-nonce" type="number" min="0" max="4294967295" value="${GENESIS.header.nonce}"></div>
    </div>
    <div class="kv" id="lr-kv"></div>
    <div id="lr-verdict"></div>
    <div class="demo-btns"><button class="demo-btn" id="lr-reset">↺ ${T("恢复 2009 年的原始数据", "Restore the original 2009 data")}</button></div>
    <p class="demo-tip">${T("把标题里的 “03” 改成 “04”：币基交易的 txid 变了 → 默克尔根变了 → 创世块哈希变了，而第 1 块头里早已写死的“上一块哈希”对不上了。只改 nonce 也一样，而且新哈希几乎一定达不到 2009 年的难度要求。", "Change “03” in the headline to “04”: the coinbase txid changes → the Merkle root changes → the genesis hash changes, and the prev-hash that block 1 carved into its header in 2009 no longer matches. Changing only the nonce does the same — and the new hash almost certainly misses the 2009 difficulty target too.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const target = bitsToTarget(0x1d00ffff);

  function run() {
    let text = $("#lr-head").value.replace(/[^\x20-\x7e]/g, "?");
    text = (text + " ".repeat(L)).slice(0, L); // keep the byte length so the script's push opcodes stay valid
    let nonce = Math.max(0, Math.min(4294967295, Math.floor(+$("#lr-nonce").value || 0)));
    const cbHex = GENESIS.coinbaseHex.replace(HEADLINE_HEX, hex(utf8(text)));
    const txid = hex(reverse(hash256(unhex(cbHex))));
    const hdr = { ...GENESIS.header, merkleRoot: txid, nonce };
    const hRaw = hash256(serializeHeader(hdr));
    const h = hex(reverse(hRaw));
    const powOk = bytesToBig(reverse(hRaw)) <= target;
    const linkOk = h === BLOCK1.prev;
    const b1 = hex(reverse(hash256(serializeHeader(BLOCK1))));
    const same = (a, b) => (a === b ? `<span class="tag ok">${T("与 2009 年相同", "same as 2009")}</span>` : `<span class="tag bad">${T("已改变", "changed")}</span>`);
    $("#lr-kv").innerHTML = `
      <span class="k">${T("① 币基交易 txid = 默克尔根", "① Coinbase txid = Merkle root")}</span><span class="v">${txid.slice(0, 32)}… ${same(txid, GENESIS.header.merkleRoot)}</span>
      <span class="k">${T("② 创世区块哈希 SHA256d(80 字节头)", "② Genesis hash SHA256d(80-byte header)")}</span><span class="v hl">${h.slice(0, 32)}… ${same(h, GENESIS.hash)}</span>
      <span class="k">${T("③ 工作量检查：哈希 ≤ 目标值 (bits 0x1d00ffff)", "③ Work check: hash ≤ target (bits 0x1d00ffff)")}</span><span class="v">${powOk ? `<span class="tag ok">✓ ${T("达标", "passes")}</span>` : `<span class="tag bad">✗ ${T("不达标", "fails")}</span>`}</span>
      <span class="k">${T("④ 第 1 块头里记着的上一块哈希", "④ Prev hash stored in block 1's header")}</span><span class="v">${BLOCK1.prev.slice(0, 32)}…</span>
      <span class="k">${T("⑤ 第 1 块自己的哈希（没变）", "⑤ Block 1's own hash (unchanged)")}</span><span class="v">${b1.slice(0, 32)}…</span>`;
    $("#lr-verdict").innerHTML = linkOk
      ? `<div class="demo-log"><div class="ok">✓ ${T("链接完好：第 1 块指向的正是这个创世块。这就是 2009 年 1 月 9 日写下的那一环。", "Link intact: block 1 points at exactly this genesis block — the link written on 9 January 2009.")}</div></div>`
      : `<div class="demo-log"><div class="bad">✗ ${T("链接断了：第 1 块指向的那个创世块已经不存在。要让链重新连上，得改第 1 块的头（它的哈希随之改变）、再改第 2 块……一路改到今天将近 97 万个块，而且每一块都要重新做工作量证明。", "Link broken: the genesis block that block 1 points to no longer exists. To reconnect, you would have to change block 1's header (which changes its hash), then block 2's… all the way to today's ~969,000 blocks — redoing the proof of work for every one.")}</div></div>`;
  }
  $("#lr-head").addEventListener("input", run);
  $("#lr-nonce").addEventListener("input", run);
  $("#lr-reset").addEventListener("click", () => { $("#lr-head").value = GENESIS.headline; $("#lr-nonce").value = GENESIS.header.nonce; run(); });
  run();
}
