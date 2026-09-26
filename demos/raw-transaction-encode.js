// Inline demo · raw-transaction-encode — the two number encodings every raw transaction uses.
// Little-endian fixed-width integers (u32 for version/vout/sequence/locktime, u64 for amounts) and the compactSize varint
// for counts and lengths. Uses the engine's real u32le / u64le / varint.
import { u32le, u64le, varint, hex } from "./_btc.js";
import { seg, onSeg, tex, typeset } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const PRE = {
    u64: [[100000, T("Bob 的 100,000 聪", "Bob's 100,000 sats")], [23955, T("Alice 的找零 23,955 聪", "Alice's change 23,955 sats")], [100000000, "1 BTC"], [1000000000, T("区块 170：10 BTC", "block 170: 10 BTC")]],
    u32: [[2, "version 2"], [1, "vout 1"], [0xfffffffd, "nSequence 0xfffffffd"], [968645, T("nLockTime = 968,645", "nLockTime = 968,645")]],
    var: [[2, T("2 个输入", "2 inputs")], [22, T("22 字节的脚本", "a 22-byte script")], [252, "252"], [253, "253"], [515, T("515 个输出", "515 outputs")], [70000, "70,000"]],
  };
  root.innerHTML = `<div class="demo">
    <div class="demo-head">🔁 ${T("数字在交易里怎么写：小端序与 compactSize", "How numbers are written in a transaction: little-endian and compactSize")}</div>
    <div class="demo-block">${seg("en-t", [["u64", T("8 字节金额", "8-byte amount")], ["u32", T("4 字节整数", "4-byte integer")], ["var", "compactSize"]], "u64")}</div>
    <div class="demo-row"><input class="demo-inp mono" id="en-v" style="max-width:220px" aria-label="value"><span class="demo-meta" id="en-note"></span></div>
    <div class="demo-btns" id="en-pre"></div>
    <div class="demo-label">${T("人类写法（高位在左）", "Human order (most significant byte first)")}</div>
    <div id="en-be" style="display:flex;flex-wrap:wrap;gap:4px"></div>
    <div class="demo-label" style="margin-top:10px">${T("交易里的字节（按顺序写入）", "Bytes as written in the transaction")}</div>
    <div id="en-le" style="display:flex;flex-wrap:wrap;gap:4px"></div>
    <div id="en-f" style="margin-top:8px"></div>
    <p class="demo-tip">${T("在 compactSize 里依次试 252、253：252 只要 1 个字节，253 突然变成 3 个字节（fd fd 00）——因为 fd 本身被征用为“后面跟 2 字节”的前缀。", "In compactSize try 252, then 253: 252 fits in one byte, but 253 jumps to three (fd fd 00), because fd itself is reserved as the prefix meaning “2 bytes follow”.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let type = "u64", v = 100000;
  const box = (b, c) => `<span style="font-family:var(--mono);font-size:14px;padding:5px 8px;border-radius:6px;border:1.5px solid ${c};background:var(--surface-2)">${b}</span>`;

  function presets() {
    $("#en-pre").innerHTML = PRE[type].map(([x, l], i) => `<button class="demo-btn" data-p="${i}">${l}</button>`).join("");
    $("#en-pre").querySelectorAll("button").forEach((b) => b.addEventListener("click", () => { const p = PRE[type][+b.dataset.p]; if (!p) return; v = p[0]; $("#en-v").value = String(v); render(); }));
  }
  function render() {
    const max = type === "u32" ? 0xffffffff : Number.MAX_SAFE_INTEGER;
    if (!(v >= 0 && v <= max)) { $("#en-note").textContent = T("超出范围", "out of range"); return; }
    const le = type === "u64" ? u64le(v) : type === "u32" ? u32le(v) : varint(v);
    const width = type === "u64" ? 8 : type === "u32" ? 4 : null;
    const beHex = width ? v.toString(16).padStart(width * 2, "0") : v.toString(16).padStart(Math.ceil(v.toString(16).length / 2) * 2, "0");
    $("#en-be").innerHTML = (beHex.match(/../g) || []).map((b) => box(b, "var(--line)")).join("");
    const bytes = hex(le).match(/../g);
    $("#en-le").innerHTML = bytes.map((b, i) => box(b, type === "var" && i === 0 && le.length > 1 ? "var(--red)" : i === 0 ? "var(--orange)" : "var(--blue)")).join("");
    let note = "", f = "";
    if (type === "var") {
      const n = le.length;
      note = n === 1 ? T("小于 253：直接用 1 个字节", "below 253: one byte, as is") : T(`前缀 ${bytes[0]}：后面跟 ${n - 1} 个字节的小端整数`, `prefix ${bytes[0]}: a ${n - 1}-byte little-endian integer follows`);
      const u1 = T("字节", "byte"), un = T("字节", "bytes"), oth = T("其他", "otherwise");
      f = tex(`\\text{compactSize}(${v}) = \\begin{cases} 1\\ \\text{${u1}} & v < 253 \\\\ \\texttt{fd} + 2\\ \\text{${un}} & v \\le 65{,}535 \\\\ \\texttt{fe} + 4\\ \\text{${un}} & v \\le 2^{32}-1 \\\\ \\texttt{ff} + 8\\ \\text{${un}} & \\text{${oth}} \\end{cases} \\;\\Rightarrow\\; ${n}\\ \\text{${n > 1 ? un : u1}}`, true);
    } else {
      note = T(`最低位字节（${bytes[0]}）写在最前面`, `the least significant byte (${bytes[0]}) is written first`);
      const terms = bytes.map((b, i) => [parseInt(b, 16), i]).filter(([x]) => x).map(([x, i]) => `\\texttt{${x.toString(16).padStart(2, "0")}} \\times 256^{${i}}`);
      f = tex(`v = \\sum_{i=0}^{${width - 1}} b_i \\cdot 256^{\\,i} = ${terms.length ? terms.join(" + ") : "0"} = ${v.toLocaleString("en-US").replace(/,/g, "{,}")}`, true);
    }
    $("#en-note").textContent = note;
    $("#en-f").innerHTML = f;
    typeset($("#en-f"));
  }
  $("#en-v").addEventListener("input", () => { const s = $("#en-v").value.trim(); const n = /^0x/i.test(s) ? parseInt(s, 16) : Number(s.replace(/,/g, "")); if (Number.isFinite(n) && Number.isInteger(n)) { v = n; render(); } });
  onSeg(root, "en-t", (t) => { type = t; v = PRE[t][0][0]; $("#en-v").value = String(v); presets(); render(); });
  $("#en-v").value = String(v);
  presets();
  render();
}
