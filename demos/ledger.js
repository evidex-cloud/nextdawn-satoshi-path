// Main demo · ledger — tamper with a chain of real block headers.
// Each block is a real 80-byte header (version, prev hash, "Merkle root" = SHA-256 of the block's text, time, bits, nonce)
// hashed with SHA256d exactly like Bitcoin. Proof of work is a toy target of k leading zero bits (Bitcoin today ≈ 79).
// Edit a block → its hash changes → the next block's "prev" no longer matches. Re-mine to repair, and count the hashes it costs.
import { hash256, sha256, utf8, hex, reverse, serializeHeader, targetToBits } from "./_btc.js";
import { slider, fmt } from "./_viz.js";

const N = 5;
const lz = (d) => { let n = 0; for (let i = 31; i >= 0; i--) { const x = d[i]; if (x === 0) { n += 8; continue; } n += Math.clz32(x) - 24; break; } return n; }; // leading zero bits of the displayed (byte-reversed) hash
const REAL_HASHES_PER_BLOCK = 5.7e23; // ≈ D × 2^32 with D ≈ 132.76 T (Sept 2026)
const SUP = { "-": "⁻", 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };
const sci = (v) => { if (!isFinite(v) || v <= 0) return "—"; if (v < 1000) return String(+v.toPrecision(3)); const [m, e] = v.toExponential(1).split("e"); return `${m}×10${String(+e).replace(/./g, (c) => SUP[c])}`; };

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const texts = en
    ? ["Genesis: the ledger opens", "Alice ← exchange: 80,000 sats\nAlice ← Alice's brother: 45,000 sats", "Alice → Bob: 100,000 sats (camera)\nAlice → Alice (change): 23,955 sats", "Bob → Carol: 30,000 sats", "Carol → Dave: 12,000 sats"]
    : ["创世：账本开张", "交易所 → Alice：80,000 聪\n哥哥 → Alice：45,000 聪", "Alice → Bob：100,000 聪（相机）\nAlice → Alice（找零）：23,955 聪", "Bob → Carol：30,000 聪", "Carol → Dave：12,000 聪"];

  root.innerHTML = `<div class="demo">
    <div class="demo-head">⛓️ ${T("篡改一条真的哈希链", "Tamper with a real hash chain")} <small>${T("每块都是真实的 80 字节区块头，用 SHA256d 计算", "every block is a real 80-byte header hashed with SHA256d")}</small></div>
    <div class="demo-block">${slider("lg-k", T("玩具难度：哈希至少要有 k 个前导零比特", "Toy difficulty: the hash needs at least k leading zero bits"), 8, 20, 1, 14)}
      <div class="demo-meta" id="lg-kinfo"></div></div>
    <div class="bc-chain" id="lg-chain"></div>
    <div class="demo-btns">
      <button class="demo-btn" id="lg-fixall">⛏️ ${T("像 Mallory 一样：把断掉的块全部重挖", "Be Mallory: re-mine every broken block")}</button>
      <button class="demo-btn" id="lg-reset">↺ ${T("恢复原始账本", "Restore the original ledger")}</button>
    </div>
    <div class="stat-row" id="lg-stats"></div>
    <div class="demo-log" id="lg-log"></div>
    <p class="demo-tip">${T("改动第 2 块里的一个数字：它的哈希立刻变样，第 3 块记着的“上一块哈希”对不上，后面整条链变红。点“重挖”修复它，看看花了多少次哈希；再把难度往右拉几格，成本每格翻倍。真实比特币每块约要 5.7×10²³ 次。", "Change one digit in block 2: its hash changes at once, block 3's stored “previous hash” no longer matches, and everything after turns red. Re-mine to repair it and note the hash count; then raise the difficulty a few notches — each notch doubles the cost. Real Bitcoin needs about 5.7×10²³ hashes per block.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const chainEl = $("#lg-chain");

  let k = 14, spent = 0, busy = false, rate = 0;
  const blocks = [];
  for (let i = 0; i < N; i++) {
    const el = document.createElement("div");
    el.className = "bc-block";
    el.innerHTML = `<div class="bc-h"><span><b>${T("区块", "Block")} #${i}</b></span><span class="lg-tags"></span></div>
      <textarea class="bc-data" rows="2" aria-label="${T("区块内容", "block contents")} #${i}"></textarea>
      <div class="bc-hash">${T("上一块哈希（记在本块头里）", "prev hash (stored in this header)")}: <span class="lg-prev"></span></div>
      <div class="bc-hash">nonce: <span class="lg-nonce"></span> · ${T("内容指纹", "contents fingerprint")}: <span class="lg-mr"></span></div>
      <div class="bc-hash">${T("本块哈希", "this block's hash")}: <b class="lg-hash"></b></div>
      <div class="demo-btns" style="margin:8px 0 0"><button class="demo-btn lg-mine" data-i="${i}">⛏️ ${T("重挖这一块", "Re-mine this block")}</button></div>`;
    chainEl.appendChild(el);
    const ta = el.querySelector("textarea");
    ta.value = texts[i];
    ta.addEventListener("input", () => { blocks[i].text = ta.value; render(); });
    el.querySelector(".lg-mine").addEventListener("click", () => mineRange([i]));
    blocks.push({ el, ta, text: texts[i], prev: "0".repeat(64), nonce: 0 });
  }

  const target = () => (1n << BigInt(256 - k)) - 1n;
  const header = (i) => ({ version: 1, prev: blocks[i].prev, merkleRoot: hex(sha256(utf8(blocks[i].text))), time: 1767225600 + 600 * i, bits: targetToBits(target()), nonce: blocks[i].nonce });
  const hashOf = (i) => { const d = hash256(serializeHeader(header(i))); return { disp: hex(reverse(d)), zeros: lz(d) }; };

  function log(html, cls = "") { const l = $("#lg-log"); l.insertAdjacentHTML("afterbegin", `<div class="${cls}">${html}</div>`); while (l.children.length > 5) l.lastChild.remove(); }

  function status() {
    const out = []; let brokenBefore = false;
    for (let i = 0; i < N; i++) {
      const h = hashOf(i);
      const linkOk = i === 0 ? blocks[0].prev === "0".repeat(64) : blocks[i].prev === out[i - 1].hash;
      const workOk = h.zeros >= k;
      const ok = linkOk && workOk && !brokenBefore;
      out.push({ hash: h.disp, zeros: h.zeros, linkOk, workOk, ok, inherited: brokenBefore && linkOk && workOk });
      if (!ok) brokenBefore = true;
    }
    return out;
  }

  function render() {
    $("#lg-k-v").textContent = k;
    $("#lg-kinfo").textContent = T(`目标值 T = 2^${256 - k} − 1，紧凑编码 bits = 0x${targetToBits(target()).toString(16).padStart(8, "0")}；平均每块要试 2^${k} ≈ ${fmt(2 ** k)} 次。`, `Target T = 2^${256 - k} − 1, compact bits = 0x${targetToBits(target()).toString(16).padStart(8, "0")}; a block takes 2^${k} ≈ ${fmt(2 ** k)} tries on average.`);
    const st = status();
    st.forEach((s, i) => {
      const b = blocks[i];
      b.el.classList.toggle("broken", !s.ok);
      const zhex = Math.floor(s.zeros / 4);
      b.el.querySelector(".lg-hash").innerHTML = `<span style="color:var(--green)">${s.hash.slice(0, zhex)}</span>${s.hash.slice(zhex, 24)}… <small>(${s.zeros} ${T("个零比特", "zero bits")})</small>`;
      b.el.querySelector(".lg-prev").textContent = i === 0 ? T("全是 0（创世块没有上一块）", "all zeros (genesis has no parent)") : b.prev.slice(0, 24) + "…";
      b.el.querySelector(".lg-nonce").textContent = b.nonce.toLocaleString("en-US");
      b.el.querySelector(".lg-mr").textContent = hex(sha256(utf8(b.text))).slice(0, 16) + "…";
      const tag = (ok, yes, no) => `<span class="tag ${ok ? "ok" : "bad"}">${ok ? "✓ " + yes : "✗ " + no}</span>`;
      b.el.querySelector(".lg-tags").innerHTML =
        (i === 0 ? "" : tag(s.linkOk, T("链接对得上", "link matches"), T("链接断了", "link broken")) + " ") +
        tag(s.workOk, T("工作量达标", "work OK"), T("工作量不达标", "work fails")) +
        (s.inherited ? ` <span class="tag bad">${T("前面有坏块", "sits on a bad block")}</span>` : "");
    });
    const bad = st.filter((s) => !s.ok).length;
    const secs = rate ? (bad * REAL_HASHES_PER_BLOCK) / rate : 0;
    $("#lg-stats").innerHTML = `
      <div class="stat"><div class="k">${T("无效的块", "Invalid blocks")}</div><div class="v ${bad ? "neg" : "pos"}">${bad} / ${N}</div></div>
      <div class="stat"><div class="k">${T("Mallory 已花的哈希次数", "Hashes Mallory has spent")}</div><div class="v acc">${spent.toLocaleString("en-US")}</div></div>
      <div class="stat"><div class="k">${T("你这台设备的速度", "Your device's speed")}</div><div class="v">${rate ? fmt(rate) + " H/s" : "—"}</div></div>
      <div class="stat"><div class="k">${T("在真实难度下修好这些块", "Repairing these at real difficulty")}</div><div class="v">${bad && rate ? sci(secs / 3.156e7) + T(" 年", " yr") : "—"}</div><div class="s">${T("≈ 坏块数 × 5.7×10²³ 次哈希 ÷ 你的速度", "≈ bad blocks × 5.7×10²³ hashes ÷ your speed")}</div></div>`;
  }

  async function mineOne(i, silent) {
    const b = blocks[i];
    if (i > 0) b.prev = hashOf(i - 1).disp;
    const bytes = serializeHeader(header(i));
    const dv = new DataView(bytes.buffer, bytes.byteOffset, 80);
    let n = 0, tries = 0; const t0 = performance.now();
    while (root.isConnected) {
      for (let j = 0; j < 4000; j++, n++) {
        dv.setUint32(76, n >>> 0, true); tries++;
        if (lz(hash256(bytes)) >= k) { b.nonce = n >>> 0; spent += silent ? 0 : tries; const dt = (performance.now() - t0) / 1000; if (dt > 0.05) rate = tries / dt; return tries; }
      }
      render();
      await new Promise((r) => setTimeout(r));
    }
    return tries;
  }

  async function mineRange(list, silent = false) {
    if (busy) return; busy = true;
    root.querySelectorAll("button").forEach((x) => (x.disabled = true));
    for (const i of list) {
      const tries = await mineOne(i, silent);
      if (!root.isConnected) return;
      if (!silent) log(T(`第 ${i} 块重挖完成：试了 ${tries.toLocaleString("en-US")} 次（期望约 ${fmt(2 ** k)} 次）。`, `Block ${i} re-mined: ${tries.toLocaleString("en-US")} tries (expected ≈ ${fmt(2 ** k)}).`), "ok");
      render();
    }
    root.querySelectorAll("button").forEach((x) => (x.disabled = false));
    busy = false;
    const st = status();
    if (!silent && st.some((s) => !s.ok)) log(T("还有红色的块：修好一块之后，它后面那一块记着的是旧哈希，也得重挖。", "Some blocks are still red: once you repair a block, the next one still stores the old hash, so it needs re-mining too."), "warn");
  }

  $("#lg-k").addEventListener("input", () => { k = +$("#lg-k").value; render(); });
  $("#lg-k").addEventListener("change", () => { k = +$("#lg-k").value; render(); if (status().some((s) => !s.workOk)) log(T("难度变了：原来的 nonce 大多不再达标。真实网络每 2016 块才调一次难度，旧块按它们当时的目标检查。", "The difficulty changed, so most old nonces no longer qualify. (The real network retargets only every 2016 blocks, and old blocks are checked against the target of their own time.)"), "warn"); });
  $("#lg-fixall").addEventListener("click", () => { const st = status(); const first = st.findIndex((s) => !s.ok); if (first < 0) { log(T("整条链都有效，没什么要修的。先去改一块试试。", "The whole chain is valid; nothing to repair. Edit a block first."), ""); return; } mineRange([...Array(N).keys()].slice(first)); });
  $("#lg-reset").addEventListener("click", async () => {
    if (busy) return;
    blocks.forEach((b, i) => { b.text = texts[i]; b.ta.value = texts[i]; b.prev = "0".repeat(64); b.nonce = 0; });
    spent = 0; $("#lg-log").innerHTML = "";
    await mineRange([...Array(N).keys()], true);
    log(T("原始账本已按当前难度重新挖好，5 块全部有效。", "The original ledger has been mined at the current difficulty; all 5 blocks are valid."), "ok");
  });
  render();
  mineRange([...Array(N).keys()], true).then(() => { if (root.isConnected) { render(); log(T("账本已就绪：5 个块首尾相连，全部有效。改动任意一块的文字试试。", "Ledger ready: 5 linked blocks, all valid. Try editing the text of any block."), "ok"); } });
}
