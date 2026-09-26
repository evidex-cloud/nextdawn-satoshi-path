// Inline demo · covenants-ctv — what a CTV template hash commits to (BIP119), computed for real with SHA-256.
// The template is Alice's unvault transaction U from the main demo. Edit a field: committed fields change the
// hash (the covenant would reject the spend); the input's outpoint and amount are NOT committed, so they don't.
import * as B from "./_btc.js";
import { seg, onSeg, hexView, esc } from "./_viz.js";
import { ctvPreimage, SAVINGS } from "./covenants.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const dests = {
    vault: B.p2wshScript(B.sha256(B.utf8("Satoshi Path · unvault script stand-in"))),
    mallory: B.p2trScript(B.sha256(B.utf8("Satoshi Path · Mallory output key stand-in"))),
  };
  const base = { version: 2, locktime: 0, sequence: 0xffffffff, amount: SAVINGS - 1000, dest: "vault", prevTxid: "c832854baeb9c383f140ac557254cb9cd11bbf7bf8c57eb61ae729d3359f64b3", prevAmount: SAVINGS };
  let cur = { ...base };

  root.innerHTML = `<div class="demo">
    <div class="demo-head">🧩 ${T("CTV 模板哈希：契约到底锁住了什么？", "The CTV template hash: what does the covenant pin down?")} <small>${T("按 BIP119 真算 SHA-256", "real SHA-256, exactly as BIP119 specifies")}</small></div>
    <div class="demo-grid">
      <div class="demo-block"><label class="demo-label" for="ctv-amt">${T("输出金额（聪）", "Output amount (sats)")}</label><input class="demo-inp mono" id="ctv-amt" type="number" value="${base.amount}"></div>
      <div class="demo-block"><label class="demo-label" for="ctv-lt">nLockTime</label><input class="demo-inp mono" id="ctv-lt" type="number" value="0"></div>
    </div>
    <div class="demo-block"><div class="demo-label">${T("输出发往", "Output goes to")}</div>${seg("ctv-dest", [["vault", T("解锁脚本（原模板）", "the unvault script (template)")], ["mallory", T("Mallory 的地址", "Mallory's address")]], "vault")}</div>
    <div class="demo-block"><div class="demo-label">nSequence</div>${seg("ctv-seq", [["4294967295", "0xffffffff"], ["4294967293", "0xfffffffd"], ["144", "144"]], "4294967295")}</div>
    <div class="demo-btns">
      <button class="demo-btn" id="ctv-prev">🔀 ${T("换一个被花费的输入（outpoint）", "Spend a different input (outpoint)")}</button>
      <button class="demo-btn" id="ctv-reset">↺ ${T("恢复原模板", "Reset to the template")}</button>
    </div>
    <div class="kv" id="ctv-kv"></div>
    <div class="demo-label">${T("哈希原像（84 字节，悬停看字段名）", "Hash preimage (84 bytes; hover for field names)")}</div>
    <div id="ctv-hex"></div>
    <div class="demo-log" id="ctv-log"></div>
    <p class="demo-tip">${T("把金额改小 1 聪、把输出改成 Mallory 的地址、或者动一下 nSequence：哈希立刻全变，契约拒绝。可“换一个被花费的输入”怎么点，哈希都不变——CTV 故意不承诺输入来自哪里，所以模板能在资金到账之前就写好。", "Lower the amount by 1 sat, point the output at Mallory, or touch nSequence: the hash changes completely and the covenant refuses. But click “spend a different input” as often as you like — the hash stays put. CTV deliberately does not commit to where the input comes from, which is why the template can be written before the funds even arrive.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const txOf = (c) => ({ version: c.version, locktime: c.locktime, ins: [{ sequence: c.sequence }], outs: [{ value: c.amount, script: dests[c.dest] }] });
  const committed = B.hex(B.sha256(B.concat(...ctvPreimage(txOf(base)))));

  function setSeg(name, v) { root.querySelectorAll(`[data-seg="${name}"] button`).forEach((b) => b.classList.toggle("on", b.dataset.v === String(v))); }
  function draw() {
    const parts = ctvPreimage(txOf(cur));
    const names = en ? ["nVersion (4 B)", "nLockTime (4 B)", "input count (4 B)", "SHA256 of all nSequence values (32 B)", "output count (4 B)", "SHA256 of all outputs (32 B)", "input index (4 B)"]
      : ["nVersion（4 字节）", "nLockTime（4 字节）", "输入个数（4 字节）", "全部 nSequence 的 SHA256（32 字节）", "输出个数（4 字节）", "全部输出的 SHA256（32 字节）", "输入序号（4 字节）"];
    const baseParts = ctvPreimage(txOf(base)).map(B.hex);
    $("#ctv-hex").innerHTML = hexView(parts.map((p, i) => ({ hex: B.hex(p), name: names[i] + (B.hex(p) !== baseParts[i] ? T(" · 已改动", " · changed") : ""), cls: i % 6 })));
    const h = B.hex(B.sha256(B.concat(...parts)));
    const ok = h === committed;
    $("#ctv-kv").innerHTML = `
      <span class="k">${T("被花费的输入", "Input being spent")}</span><span class="v">${B.short(cur.prevTxid, 8)}:0 · ${Number(cur.prevAmount).toLocaleString("en-US")} ${T("聪", "sats")} <span class="tag">${T("不被承诺", "not committed")}</span></span>
      <span class="k">${T("契约里写死的哈希", "Hash written in the covenant")}</span><span class="v">${committed}</span>
      <span class="k">${T("这笔交易的哈希", "This transaction's hash")}</span><span class="v ${ok ? "hl" : ""}">${h}</span>
      <span class="k">${T("结果", "Verdict")}</span><span class="v"><span class="pill ${ok ? "ok" : "bad"}">${ok ? T("匹配：契约放行", "match: the covenant allows it") : T("不匹配：OP_CTV 失败", "mismatch: OP_CTV fails")}</span></span>`;
    const changed = parts.map((p, i) => (B.hex(p) !== baseParts[i] ? names[i] : null)).filter(Boolean);
    $("#ctv-log").innerHTML = changed.length
      ? `<div class="bad">${esc(T("改动了：", "Changed: ") + changed.join(T("；", "; ")))}</div>`
      : `<div class="ok">${esc(T("所有被承诺的字段都与模板一致。输入的来源和金额不在原像里，随便换。", "Every committed field matches the template. The input's origin and amount are not in the preimage, so they can be anything."))}</div>`;
  }
  $("#ctv-amt").addEventListener("input", () => { const v = Math.max(0, Math.floor(+$("#ctv-amt").value || 0)); cur.amount = v; draw(); });
  $("#ctv-lt").addEventListener("input", () => { cur.locktime = Math.max(0, Math.min(0xffffffff, Math.floor(+$("#ctv-lt").value || 0))); draw(); });
  onSeg(root, "ctv-dest", (v) => { cur.dest = v; draw(); });
  onSeg(root, "ctv-seq", (v) => { cur.sequence = +v; draw(); });
  $("#ctv-prev").addEventListener("click", () => { cur.prevTxid = B.hex(B.randomBytes(32)); cur.prevAmount = SAVINGS + Math.floor(Math.random() * 5) * 10000000; draw(); });
  $("#ctv-reset").addEventListener("click", () => {
    cur = { ...base }; $("#ctv-amt").value = base.amount; $("#ctv-lt").value = 0; setSeg("ctv-dest", "vault"); setSeg("ctv-seq", "4294967295"); draw();
  });
  draw();
}
