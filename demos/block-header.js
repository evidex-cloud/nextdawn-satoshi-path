// Main demo · block-header — the real genesis header, live.
// Edit any of the six fields, see the 80 serialized bytes (coloured by field), the real SHA256d hash, and the
// "hash ≤ target" test. Then mine a toy version of the header yourself at an easy target.
import { serializeHeader, hash256, hex, reverse, bitsToTarget } from "./_btc.js";
import { hexView, slider, typeset, fmt, esc } from "./_viz.js";
import { GENESIS } from "./_cast.js";

const lzBits = (displayHex) => { let n = 0; for (const c of displayHex) { const v = parseInt(c, 16); if (v === 0) { n += 4; continue; } n += Math.clz32(v) - 28; break; } return n; };

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const G = GENESIS.header;
  const FIELDS = [
    { k: "version", zh: "版本 version", en: "version", ph: "1" },
    { k: "prev", zh: "前一区块哈希 prev（显示顺序）", en: "previous block hash (display order)", ph: "64 hex" },
    { k: "merkleRoot", zh: "默克尔根 Merkle root（显示顺序）", en: "Merkle root (display order)", ph: "64 hex" },
    { k: "time", zh: "时间 time（Unix 秒）", en: "time (Unix seconds)", ph: "1231006505" },
    { k: "bits", zh: "目标 bits（十六进制）", en: "bits (hex)", ph: "1d00ffff" },
    { k: "nonce", zh: "随机数 nonce", en: "nonce", ph: "2083236893" },
  ];
  root.innerHTML = `<div class="demo">
    <div class="demo-head">🧱 ${T("创世区块头实验台", "Genesis header workbench")} <small>${T("真实的 80 字节 · 真实的 SHA256d", "the real 80 bytes · real SHA256d")}</small></div>
    <div class="demo-grid">
      ${FIELDS.map((f) => `<div><label class="demo-label" for="bh-${f.k}">${T(f.zh, f.en)}</label><input class="demo-inp mono" id="bh-${f.k}" data-k="${f.k}" spellcheck="false" autocomplete="off" placeholder="${f.ph}"></div>`).join("")}
    </div>
    <div class="demo-btns" style="margin-top:12px">
      <button class="demo-btn" id="bh-reset">↺ ${T("恢复创世区块", "Restore genesis")}</button>
      <button class="demo-btn" id="bh-inc">＋1 nonce</button>
      <button class="demo-btn" id="bh-tx">✏️ ${T("改动一笔交易（默克尔根变）", "Edit one transaction (root changes)")}</button>
    </div>
    <div class="demo-block">
      <div class="demo-label">${T("序列化后的 80 字节（小端序，悬停看字段）", "The 80 serialized bytes (little-endian; hover for the field)")}</div>
      <div id="bh-hex"></div>
      <div class="demo-meta" id="bh-legend"></div>
    </div>
    <div class="kv" id="bh-kv"></div>
    <div id="bh-verdict"></div>
    <div class="demo-block" style="border-top:1px dashed var(--line);padding-top:14px">
      <div class="demo-label">⛏️ ${T("自己挖一个：把目标放宽到“至少 k 个前导零比特”，从 nonce = 0 开始逐个尝试（真算 SHA256d）", "Mine one yourself: loosen the target to “at least k leading zero bits” and try nonces from 0 upward (real SHA256d)")}</div>
      ${slider("bh-k", T("玩具目标：前导零比特数 k", "Toy target: leading zero bits k"), 8, 24, 1, 16)}
      <div class="demo-btns">
        <button class="demo-btn" id="bh-mine">▶ ${T("开始挖矿", "Start mining")}</button>
        <button class="demo-btn" id="bh-stop">■ ${T("停止", "Stop")}</button>
      </div>
      <div class="stat-row" id="bh-mstats"></div>
      <div class="demo-out demo-out-sm" id="bh-mout">${T("还没开始。", "Not started yet.")}</div>
    </div>
    <p class="demo-tip">${T("先把 nonce 加 1：哈希立刻变成一个很大的数，区块失效。再点“改动一笔交易”：默克尔根一变，整个哈希全变。最后用 k = 16 挖一次：平均要试约 2¹⁶ = 65,536 次；比特币今天要的是约 2⁷⁹ 次。", "First bump the nonce by one: the hash becomes a huge number and the block fails. Then “edit one transaction”: a new Merkle root changes the whole hash. Finally mine with k = 16: it takes about 2¹⁶ = 65,536 tries on average; Bitcoin today needs about 2⁷⁹.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const inp = (k) => $(`#bh-${k}`);
  let mining = false;

  function setFields(h) {
    inp("version").value = String(h.version);
    inp("prev").value = h.prev;
    inp("merkleRoot").value = h.merkleRoot;
    inp("time").value = String(h.time);
    inp("bits").value = (h.bits >>> 0).toString(16).padStart(8, "0");
    inp("nonce").value = String(h.nonce);
  }
  function readFields() {
    const errs = [];
    const int = (k, max) => { const s = inp(k).value.trim(); const v = /^0x/i.test(s) ? parseInt(s, 16) : Number(s); if (!/^(0x[0-9a-f]+|\d+)$/i.test(s) || !Number.isFinite(v) || v < 0 || v > max) { errs.push(k); return 0; } return v; };
    const h64 = (k) => { const s = inp(k).value.trim().toLowerCase(); if (!/^[0-9a-f]{64}$/.test(s)) { errs.push(k); return "0".repeat(64); } return s; };
    const bitsS = inp("bits").value.trim().replace(/^0x/i, "");
    const bits = /^[0-9a-f]{1,8}$/i.test(bitsS) ? parseInt(bitsS, 16) >>> 0 : (errs.push("bits"), 0x1d00ffff);
    const h = { version: int("version", 0x7fffffff), prev: h64("prev"), merkleRoot: h64("merkleRoot"), time: int("time", 0xffffffff), bits, nonce: int("nonce", 0xffffffff) };
    FIELDS.forEach((f) => inp(f.k).style.borderColor = errs.includes(f.k) ? "var(--red)" : "");
    return { h, errs };
  }

  function render() {
    const { h, errs } = readFields();
    const bytes = serializeHeader(h);
    const x = hex(bytes);
    const parts = [[0, 8], [8, 72], [72, 136], [136, 144], [144, 152], [152, 160]];
    const names = en ? ["version", "previous block hash (reversed)", "Merkle root (reversed)", "time", "bits", "nonce"] : ["版本", "前一区块哈希（字节已反转）", "默克尔根（字节已反转）", "时间", "目标 bits", "随机数 nonce"];
    $("#bh-hex").innerHTML = hexView(parts.map(([a, b], i) => ({ hex: x.slice(a, b), name: names[i], cls: i })));
    $("#bh-legend").innerHTML = names.map((n, i) => `<span class="hexview" style="display:inline;padding:0 4px;border:0;background:none"><span class="hx c${i}">■</span></span>${esc(n)}`).join(" · ") + ` — ${bytes.length} ${T("字节", "bytes")}`;
    const raw = hash256(bytes);
    const disp = hex(reverse(raw));
    const target = bitsToTarget(h.bits);
    const tHex = target.toString(16).padStart(64, "0").slice(-64);
    const hv = BigInt("0x" + disp);
    const ok = hv <= target && target > 0n;
    let d = 0; while (d < 64 && disp[d] === tHex[d]) d++;
    const mark = (s) => `${s.slice(0, d)}<b style="color:var(--orange-ink)">${s.slice(d, d + 1)}</b>${s.slice(d + 1)}`;
    const date = new Date(h.time * 1000).toISOString().replace("T", " ").replace(".000Z", " UTC");
    $("#bh-kv").innerHTML = `
      <span class="k">${T("SHA256d 原始输出", "SHA256d raw output")}</span><span class="v">${hex(raw)}</span>
      <span class="k">${T("区块哈希（反转后显示）", "Block hash (displayed, reversed)")}</span><span class="v hl">${mark(disp)}</span>
      <span class="k">${T("目标值 T（由 bits 解出）", "Target T (decoded from bits)")}</span><span class="v">${mark(tHex)}</span>
      <span class="k">${T("时间字段含义", "Time field means")}</span><span class="v">${date}</span>
      <span class="k">${T("哈希的前导零比特", "Leading zero bits of the hash")}</span><span class="v">${lzBits(disp)} ${T("个", "")}</span>`;
    $("#bh-verdict").innerHTML = errs.length
      ? `<div class="demo-warn">${T("有字段格式不对（红框）：哈希按修正前的默认值计算。", "Some fields are malformed (red border); defaults were used for them.")}</div>`
      : `<div class="demo-row"><span class="pill ${ok ? "ok" : "bad"}">${ok ? T("✓ 哈希 ≤ 目标：工作量有效", "✓ hash ≤ target: valid work") : T("✗ 哈希 > 目标：工作量无效", "✗ hash > target: work check fails")}</span>
         <span class="demo-meta">${T(`从左数第 ${d + 1} 位十六进制数字开始不同（加粗处）`, `the two first differ at hex digit ${d + 1} (in bold)`)}${disp === GENESIS.hash ? T(" · 这正是真实的创世区块哈希", " · this is the real genesis block hash") : ""}</span></div>`;
  }

  FIELDS.forEach((f) => inp(f.k).addEventListener("input", render));
  $("#bh-reset").addEventListener("click", () => { setFields(G); render(); });
  $("#bh-inc").addEventListener("click", () => { const { h } = readFields(); inp("nonce").value = String((h.nonce + 1) >>> 0); render(); });
  $("#bh-tx").addEventListener("click", () => {
    const { h } = readFields();
    // pretend one transaction changed: the new root is the SHA256d of the old root (any change gives an unrelated root)
    inp("merkleRoot").value = hex(reverse(hash256(reverse(Uint8Array.from(h.merkleRoot.match(/../g).map((b) => parseInt(b, 16)))))));
    render();
  });

  function updK() { $("#bh-k-v").textContent = `${$("#bh-k").value} ${T("位 → 期望约", "bits → about")} ${fmt(2 ** +$("#bh-k").value)} ${T("次", "tries")}`; }
  $("#bh-k").addEventListener("input", updK);
  $("#bh-stop").addEventListener("click", () => { mining = false; });
  $("#bh-mine").addEventListener("click", async () => {
    if (mining) return;
    const { h, errs } = readFields();
    if (errs.length) { $("#bh-mout").textContent = T("先修正红框里的字段。", "Fix the fields with a red border first."); return; }
    mining = true;
    const btn = $("#bh-mine"); btn.disabled = true;
    const k = +$("#bh-k").value;
    const base = serializeHeader({ ...h, nonce: 0 });
    const dv = new DataView(base.buffer);
    const t0 = performance.now();
    let n = 0, found = null;
    const stats = () => {
      const s = (performance.now() - t0) / 1000;
      $("#bh-mstats").innerHTML = `
        <div class="stat"><div class="k">${T("已尝试", "Tries so far")}</div><div class="v">${n.toLocaleString("en-US")}</div><div class="s">${T("期望", "expected")} ≈ ${(2 ** k).toLocaleString("en-US")}</div></div>
        <div class="stat"><div class="k">${T("速度", "Speed")}</div><div class="v">${fmt(n / Math.max(s, 1e-3))} H/s</div><div class="s">${T("你的浏览器", "your browser")}</div></div>
        <div class="stat"><div class="k">${T("一台 270 TH/s 矿机做同样的事", "A 270 TH/s ASIC would need")}</div><div class="v">${fmt((n / 2.7e14) * 1e9)} ns</div></div>`;
    };
    while (mining && root.isConnected && n <= 0xffffffff) {
      for (let i = 0; i < 4000; i++, n++) {
        dv.setUint32(76, n >>> 0, true);
        const r = hash256(base);
        // leading zero bits of the little-endian number = trailing zero bits of the raw bytes read from the end
        let z = 0; for (let j = 31; j >= 0; j--) { const b = r[j]; if (b === 0) { z += 8; continue; } z += Math.clz32(b) - 24; break; }
        if (z >= k) { found = { nonce: n >>> 0, hash: hex(reverse(r)), z }; break; }
      }
      stats();
      if (found) break;
      await new Promise((res) => setTimeout(res));
    }
    mining = false; btn.disabled = false;
    if (found) {
      inp("nonce").value = String(found.nonce);
      $("#bh-mout").innerHTML = `${T("找到了！", "Found one!")} nonce = <b>${found.nonce.toLocaleString("en-US")}</b> → ${found.hash.slice(0, 24)}… (${found.z} ${T("个前导零比特", "leading zero bits")})<br>${T(`用了 ${n + 1} 次尝试，理论期望 ${(2 ** k).toLocaleString("en-US")} 次。每次运行的次数差别很大，这正是后面“出块的随机性”一课要研究的。上面的 nonce 已填入；注意它只满足玩具目标，不满足 bits 里的真实目标。`, `It took ${n + 1} tries; theory expects ${(2 ** k).toLocaleString("en-US")}. The count varies a lot between runs, which is exactly the randomness a later lesson studies. The nonce above has been filled in; note it only beats the toy target, not the real one in bits.`)}`;
      render();
    } else $("#bh-mout").textContent = T(`已停止，尝试了 ${n.toLocaleString("en-US")} 次。`, `Stopped after ${n.toLocaleString("en-US")} tries.`);
  });

  setFields(G);
  updK();
  render();
  typeset(root);
}
