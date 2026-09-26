// Main demo · math-toolkit — number converter: decimal / hex / binary / bytes (big- and little-endian),
// with overflow (mod 2^(8w)) when the chosen width is too small, a live search for the little-endian bytes
// inside Alice's real transaction, and the "why is the txid backwards?" check computed with real SHA256d.
import * as B from "./_btc.js";
import { seg, onSeg, esc } from "./_viz.js";
import { ALICE_TX, GENESIS } from "./_cast.js";

const group3 = (s) => s.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
const MAX = (1n << 256n) - 1n;

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const presets = [
    ["100000", T("付给 Bob 的 100,000 聪", "100,000 sats to Bob")],
    ["23955", T("找零 23,955 聪", "23,955 sats change")],
    ["2", T("交易版本号 2", "tx version 2")],
    ["2083236893", T("创世区块 nonce", "genesis nonce")],
    ["0x" + B.CURVE.p.toString(16), T("secp256k1 的 p", "secp256k1's p")],
  ];
  root.innerHTML = `<div class="demo">
    <div class="demo-head">🔢 ${T("数字换算器", "Number converter")} <small>${T("十进制 · 十六进制 · 二进制 · 字节顺序", "decimal · hex · binary · byte order")}</small></div>
    <div class="demo-block">
      <label class="demo-label" for="mt-in">${T("输入一个非负整数（十进制，或以 0x / 0b 开头）", "Type a non-negative integer (decimal, or starting with 0x / 0b)")}</label>
      <input class="demo-inp mono" id="mt-in" value="100000" spellcheck="false" autocomplete="off">
      <div class="demo-btns">${presets.map(([v, l], i) => `<button type="button" class="demo-btn" data-pre="${i}">${esc(l)}</button>`).join("")}</div>
    </div>
    <div class="demo-block">
      <div class="demo-label">${T("存成多少个字节", "Store it in how many bytes")}</div>
      ${seg("mtw", [["0", T("自动", "auto")], ["1", "1"], ["2", "2"], ["4", "4"], ["8", "8"], ["32", "32"]], "8")}
    </div>
    <div id="mt-warn"></div>
    <div class="kv" id="mt-kv"></div>
    <div class="demo-block">
      <div class="demo-label">${T("大端序（人读的顺序）", "Big-endian (the order humans read)")}</div>
      <div id="mt-be"></div>
      <div class="demo-label" style="margin-top:10px">${T("小端序（比特币交易和区块头里的顺序）", "Little-endian (the order inside Bitcoin transactions and headers)")}</div>
      <div id="mt-le"></div>
      <div class="demo-meta" id="mt-find"></div>
    </div>
    <div class="demo-block">
      <div class="demo-label">${T("为什么 txid 是“倒着”的？用真实字节算一遍", "Why is a txid “backwards”? Compute it from the real bytes")}</div>
      ${seg("mtx", [["tx", T("Alice 的交易", "Alice's transaction")], ["blk", T("创世区块头", "Genesis block header")]], "tx")}
      <div class="kv" id="mt-rev"></div>
    </div>
    <p class="demo-tip">${T("看什么：选 8 字节时，100,000 的小端字节 a086010000000000 就在 Alice 的交易里。再选 2 字节，看它按 65,536 取模“绕回”成 34,464。最后切换下面的开关：原始哈希的零在末尾，显示时倒过来，零就跑到了开头。", "What to notice: at 8 bytes, the little-endian bytes of 100,000 (a086010000000000) sit right inside Alice's transaction. Switch to 2 bytes and watch it wrap modulo 65,536 to 34,464. Then flip the switch below: the raw hash ends in zeros; reversed for display, the zeros move to the front.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let width = 8, which = "tx";

  function parse(s) {
    s = String(s).trim().toLowerCase().replace(/[,_\s]/g, "");
    if (!s) throw new Error(T("请输入一个数", "please type a number"));
    let v;
    if (/^0x[0-9a-f]+$/.test(s)) v = BigInt(s);
    else if (/^0b[01]+$/.test(s)) v = BigInt(s);
    else if (/^\d+$/.test(s)) v = BigInt(s);
    else if (/^[0-9a-f]+$/.test(s)) v = BigInt("0x" + s);
    else throw new Error(T("看不懂这个数：只能用 0–9、a–f，或 0x / 0b 前缀", "can't read that: use 0–9, a–f, or a 0x / 0b prefix"));
    if (v > MAX) throw new Error(T("超过 256 比特了（最大 2²⁵⁶ − 1）", "more than 256 bits (max 2²⁵⁶ − 1)"));
    return v;
  }
  const bitLen = (v) => (v === 0n ? 0 : v.toString(2).length);
  const cells = (bytes, colorOf) => `<div class="hexview">${bytes.map((b, i) => `<span class="hx c${colorOf(i)}" title="byte ${i}">${b}</span>`).join(" ")}</div>`;

  function run() {
    let v;
    try { v = parse($("#mt-in").value); } catch (e) {
      $("#mt-warn").innerHTML = `<div class="demo-warn">${esc(e.message)}</div>`;
      ["#mt-kv", "#mt-be", "#mt-le", "#mt-find"].forEach((s) => ($(s).innerHTML = ""));
      return;
    }
    const need = Math.max(1, Math.ceil(bitLen(v) / 8));
    const w = width || need;
    const modv = w >= 32 ? v : v % (1n << BigInt(8 * w));
    $("#mt-warn").innerHTML = modv !== v
      ? `<div class="demo-warn">${T(`这个数需要 ${need} 个字节，只给 ${w} 个字节就会溢出：只剩下 ${group3(v.toString())} mod 2^${8 * w} = <b>${group3(modv.toString())}</b>。计算机里的定长整数就是一个 2^${8 * w} 格的钟。`, `This number needs ${need} bytes; squeezed into ${w} it overflows, leaving ${group3(v.toString())} mod 2^${8 * w} = <b>${group3(modv.toString())}</b>. A fixed-width integer is a clock with 2^${8 * w} marks.`)}</div>`
      : "";
    const hexStr = modv.toString(16).padStart(2 * w, "0");
    const bytes = hexStr.match(/../g);
    const n = bitLen(v);
    const log2 = v === 0n ? "—" : n <= 52 ? Math.log2(Number(v)).toFixed(2) : (n - 1 + Math.log2(Number(v >> BigInt(n - 53)) / 2 ** 52)).toFixed(2);
    const log10 = log2 === "—" ? "—" : (Number(log2) * Math.log10(2)).toFixed(2);
    const bin = v.toString(2);
    const binPad = bin.padStart(Math.ceil(bin.length / 4) * 4, "0").match(/.{4}/g).join(" ");
    $("#mt-kv").innerHTML = `
      <span class="k">${T("十进制", "Decimal")}</span><span class="v">${group3(v.toString())}</span>
      <span class="k">${T("十六进制", "Hex")}</span><span class="v hl">0x${v.toString(16)}</span>
      <span class="k">${T("二进制", "Binary")}</span><span class="v">${binPad}</span>
      <span class="k">${T("比特数", "Bit length")}</span><span class="v">${n} ${T("比特，至少", "bits, needs at least")} ${need} ${T("字节", "byte(s)")}</span>
      <span class="k">${T("大小", "Size")}</span><span class="v">${log2 === "—" ? "0" : `≈ 2^${log2} ≈ 10^${log10}`}</span>`;
    // matching colors: byte i in big-endian ↔ byte (w-1-i) in little-endian
    const col = (i) => (w - 1 - i) % 6;
    $("#mt-be").innerHTML = cells(bytes, col);
    const le = [...bytes].reverse();
    $("#mt-le").innerHTML = cells(le, (i) => i % 6);
    const leHex = le.join("");
    const pos = leHex.length >= 4 ? ALICE_TX.hex.indexOf(leHex) : -1;
    if (pos >= 0 && pos % 2 === 0) {
      const a = Math.max(0, pos - 24), z = Math.min(ALICE_TX.hex.length, pos + leHex.length + 24);
      $("#mt-find").innerHTML = `✅ ${T(`在 Alice 交易的第 ${pos / 2} 个字节处找到了这串小端字节：`, `Found these little-endian bytes in Alice's transaction at byte ${pos / 2}:`)}<div class="demo-out demo-out-sm">…${ALICE_TX.hex.slice(a, pos)}<mark>${leHex}</mark>${ALICE_TX.hex.slice(pos + leHex.length, z)}…</div>`;
    } else {
      $("#mt-find").textContent = T("这串小端字节没有出现在 Alice 的交易里。试试 100000、23955（8 字节）或 2（4 字节）。", "These little-endian bytes don't appear in Alice's transaction. Try 100000 or 23955 (8 bytes), or 2 (4 bytes).");
    }
  }

  function runRev() {
    let raw, shown, label;
    if (which === "tx") {
      const { tx } = B.parseTx(ALICE_TX.hex);
      const nw = B.serializeTx(tx, false);
      raw = B.hex(B.hash256(nw));
      shown = ALICE_TX.txid;
      label = T(`SHA256d（去掉见证数据的 ${nw.length} 字节）`, `SHA256d(the ${nw.length} bytes without witness data)`);
    } else {
      const hb = B.serializeHeader(GENESIS.header);
      raw = B.hex(B.hash256(hb));
      shown = GENESIS.hash;
      label = T("SHA256d（80 字节区块头）", "SHA256d(the 80-byte header)");
    }
    const rev = B.hex(B.reverse(B.unhex(raw)));
    $("#mt-rev").innerHTML = `
      <span class="k">${label}</span><span class="v">${raw}</span>
      <span class="k">${T("按字节倒序", "Bytes reversed")}</span><span class="v hl">${rev}</span>
      <span class="k">${T("浏览器显示的", "What explorers show")}</span><span class="v">${shown} ${rev === shown ? `<span class="tag ok">${T("完全一致", "identical")}</span>` : `<span class="tag bad">≠</span>`}</span>`;
  }

  $("#mt-in").addEventListener("input", run);
  root.querySelectorAll("[data-pre]").forEach((b) => b.addEventListener("click", () => {
    const p = presets[+b.dataset.pre];
    $("#mt-in").value = p[0];
    if (+b.dataset.pre === 2) { width = 4; root.querySelectorAll('[data-seg="mtw"] button').forEach((x) => x.classList.toggle("on", x.dataset.v === "4")); }
    else if (+b.dataset.pre === 4) { width = 32; root.querySelectorAll('[data-seg="mtw"] button').forEach((x) => x.classList.toggle("on", x.dataset.v === "32")); }
    else if (width !== 8 && +b.dataset.pre < 2) { width = 8; root.querySelectorAll('[data-seg="mtw"] button').forEach((x) => x.classList.toggle("on", x.dataset.v === "8")); }
    run();
  }));
  onSeg(root, "mtw", (v) => { width = +v; run(); });
  onSeg(root, "mtx", (v) => { which = v; runRev(); });
  run();
  runRev();
}
