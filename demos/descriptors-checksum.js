// Inline demo · descriptors-checksum — the BIP380 checksum, step by step.
// Each character → its position v in the 95-character INPUT_CHARSET → a 5-bit symbol (v mod 32) plus a group
// number ⌊v/32⌋ (every 3 groups become one extra symbol) → the 40-bit polymod over GF(32) → 8 checksum characters.
// A button tries EVERY single-character substitution of the descriptor and counts how many slip through (should be 0).
import { INPUT_CHARSET, CHECKSUM_CHARSET, descExpand, descPolymod, descChecksum } from "./descriptors.js";
import { tex, typeset, esc } from "./_viz.js";
import { ALICE } from "./_cast.js";

const DEFAULT = `wpkh([${ALICE.fingerprint}/84h/0h/0h]xpub6CfVvuB2ZEEtqtZ5ktmopVWRcRiAFcZyuULTXPdsMGiCj8ind6515pR828h4PY42L5UBr7sYeRqhD6SZhrU9U1DcY8Svy83cvXvUcCfhafi/0/*)`;

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">🔢 ${T("校验和是怎么算出来的", "How the checksum is computed")} <small>BIP380</small></div>
    <div class="demo-block">
      <div class="demo-label">${T("描述符正文（不含 #）", "Descriptor body (without #)")}</div>
      <textarea class="demo-ta mono" id="dc-in" rows="3" spellcheck="false">${esc(DEFAULT)}</textarea>
    </div>
    <div class="demo-btns">
      <button class="demo-btn" id="dc-alice">${T("Alice 的 wpkh 描述符", "Alice's wpkh descriptor")}</button>
      <button class="demo-btn" id="dc-raw">raw(deadbeef)</button>
      <button class="demo-btn" id="dc-typo">🎲 ${T("随机改一个字符", "Change one random character")}</button>
      <button class="demo-btn" id="dc-all">🧪 ${T("穷举所有单字符错误", "Try every single-character typo")}</button>
    </div>
    <div id="dc-table"></div>
    <div class="kv" id="dc-kv"></div>
    <div class="demo-log" id="dc-log"><div class="demo-meta">${T("点“穷举”会把每个位置换成其余 94 个合法字符，逐一重算校验和。", "“Try every typo” replaces each position with each of the other 94 allowed characters and recomputes the checksum every time.")}</div></div>
    <p class="demo-tip">${T("前几行表格就是算法的全部输入：字符 → 编号 → 5 比特符号。改动任何一个字符，40 比特的余数就面目全非；穷举测试里，单字符错误没有一个能蒙混过关。", "The table rows are the algorithm's entire input: character → index → 5-bit symbol. Change any one character and the 40-bit remainder looks completely different; in the exhaustive test not a single one-character typo gets through.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let reference = null;

  function show() {
    const s = $("#dc-in").value.trim();
    const sy = descExpand(s);
    if (!sy) { $("#dc-kv").innerHTML = `<span class="k">${T("结果", "Result")}</span><span class="v">${T("含有不允许的字符", "contains a character outside the allowed set")}</span>`; $("#dc-table").innerHTML = ""; return; }
    const rows = [...s.slice(0, 9)].map((ch, i) => { const v = INPUT_CHARSET.indexOf(ch); return `<tr><td><code>${esc(ch)}</code></td><td>${v}</td><td>${v & 31}</td><td>${v >> 5}</td></tr>`; }).join("");
    $("#dc-table").innerHTML = `<div class="table-wrap"><table><tr><th>${T("字符", "Char")}</th><th>${T("编号", "Index")} v</th><th>${T("符号", "Symbol")} v mod 32</th><th>${T("组号", "Group")} ⌊v/32⌋</th></tr>${rows}<tr><td colspan="4"><small>${T(`…共 ${s.length} 个字符，展开成 ${sy.length} 个 5 比特符号（每 3 个组号再合成 1 个）`, `…${s.length} characters in all, expanded to ${sy.length} five-bit symbols (every 3 group numbers merge into 1 more)`)}</small></td></tr></table></div>`;
    const pm = descPolymod([...sy, 0, 0, 0, 0, 0, 0, 0, 0]) ^ 1n;
    const cs = descChecksum(s);
    const digits = [...cs].map((c, i) => `${Number((pm >> (5n * BigInt(7 - i))) & 31n)}→${c}`).join(" ");
    $("#dc-kv").innerHTML = `
      <span class="k">${T("40 比特余数", "40-bit remainder")}</span><span class="v">${tex(`\\text{polymod} \\oplus 1 = \\text{0x${pm.toString(16).padStart(10, "0")}}`)}</span>
      <span class="k">${T("8 组 5 比特", "8 groups of 5 bits")}</span><span class="v">${digits}</span>
      <span class="k">${T("校验和", "Checksum")}</span><span class="v hl">#${cs}</span>
      ${reference && reference.body !== s ? `<span class="k">${T("与原文相比", "Versus the original")}</span><span class="v">${reference.cs === cs ? T("相同（极罕见）", "identical (extremely rare)") : T(`原来是 #${reference.cs} → 现在 #${cs}：错误被发现`, `was #${reference.cs} → now #${cs}: the error is detected`)}</span>` : ""}`;
    typeset($("#dc-kv"));
  }
  const setText = (s) => { $("#dc-in").value = s; reference = { body: s, cs: descChecksum(s) }; show(); };
  $("#dc-in").addEventListener("input", show);
  $("#dc-alice").addEventListener("click", () => setText(DEFAULT));
  $("#dc-raw").addEventListener("click", () => setText("raw(deadbeef)"));
  $("#dc-typo").addEventListener("click", () => {
    const s = $("#dc-in").value.trim();
    if (!reference || reference.body !== s) reference = { body: s, cs: descChecksum(s) };
    const i = Math.floor(Math.random() * s.length);
    let c; do c = INPUT_CHARSET[Math.floor(Math.random() * 95)]; while (c === s[i]);
    $("#dc-in").value = s.slice(0, i) + c + s.slice(i + 1);
    show();
    $("#dc-log").innerHTML = `<div class="warn">${T(`第 ${i + 1} 个字符 “${esc(s[i])}” 被改成了 “${esc(c)}”。`, `Character ${i + 1}, “${esc(s[i])}”, became “${esc(c)}”.`)}</div>`;
  });
  $("#dc-all").addEventListener("click", async () => {
    const s = $("#dc-in").value.trim(), cs = descChecksum(s);
    if (!cs) return;
    const btn = $("#dc-all"); btn.disabled = true;
    let tried = 0, missed = 0;
    for (let i = 0; i < s.length && root.isConnected; i++) {
      for (const c of INPUT_CHARSET) { if (c === s[i]) continue; tried++; if (descChecksum(s.slice(0, i) + c + s.slice(i + 1)) === cs) missed++; }
      if (i % 20 === 19) { $("#dc-log").innerHTML = `<div>${tried.toLocaleString()}…</div>`; await new Promise((r) => setTimeout(r)); }
    }
    $("#dc-log").innerHTML = `<div class="${missed ? "bad" : "ok"}">${T(`试了 ${tried.toLocaleString()} 种单字符错误，漏网 ${missed} 个。`, `Tried ${tried.toLocaleString()} single-character typos; ${missed} slipped through.`)}</div><div class="demo-meta">${T("随机的大面积损坏逃过检查的概率约为 2⁻⁴⁰ ≈ 10⁻¹²。", "A random large corruption escapes with probability about 2⁻⁴⁰ ≈ 10⁻¹².")}</div>`;
    btn.disabled = false;
  });
  setText(DEFAULT);
}
