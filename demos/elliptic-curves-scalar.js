// Inline demo · elliptic-curves-scalar — real secp256k1 double-and-add, step by step.
// Scan the private key's bits from the top: double at every bit, add G at every 1. Each row shows the running
// scalar and the x-coordinate of the running point; the final point is checked against _btc.js pointMul and,
// for Alice's (public, teaching-only) key, against the public key that appears in Alice's real transaction's witness.
import * as B from "./_btc.js";
import { ALICE_TX } from "./_cast.js";

// m/84'/0'/0'/0/0 of Alice's PUBLIC teaching mnemonic (see _cast.js). Never send real coins to it.
const ALICE_D = 0x0f66560b9b8b62a6053bc52485b718ced54490217070f108aa511c84b94c16c3n;

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const witnessPub = B.hex(B.parseTx(ALICE_TX.hex).tx.inputs[0].witness[1]);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">🔑 ${T("真实的 secp256k1：私钥 → 公钥", "Real secp256k1: private key → public key")} <small>${T("倍点再相加，逐步展开", "double-and-add, step by step")}</small></div>
    <div class="demo-block">
      <label class="demo-label" for="es-d">${T("私钥 d（十进制，或以 0x 开头的十六进制）", "Private key d (decimal, or hex starting with 0x)")}</label>
      <input class="demo-inp mono" id="es-d" value="13" spellcheck="false" autocomplete="off">
      <div class="demo-btns">
        <button type="button" class="demo-btn" data-es="13">d = 13</button>
        <button type="button" class="demo-btn" data-es="alice">👩‍💻 ${T("Alice 的教学私钥", "Alice's teaching key")}</button>
        <button type="button" class="demo-btn" data-es="rnd">🎲 ${T("随机 256 比特", "random 256-bit")}</button>
        <button type="button" class="demo-btn" data-es="nm1">n − 1</button>
      </div>
    </div>
    <div id="es-err"></div>
    <div class="stat-row" id="es-stats"></div>
    <div class="demo-label">${T("每一行 = 读入一个比特：先 ×2，遇到 1 再 +G", "Each row = one bit read: double, and add G if the bit is 1")}</div>
    <div id="es-steps" style="max-height:260px;overflow:auto;border:1px solid var(--line-soft);border-radius:8px"></div>
    <div class="kv" id="es-out"></div>
    <p class="demo-tip">${T("看什么：d = 13 只要 3 次倍点和 2 次相加；Alice 那个 252 比特的私钥也只要 251 次倍点和 109 次相加，一眨眼就完成，结果和那笔交易见证里的公钥逐字节相同。反过来从公钥找回 d，却没有任何“逆着走”的步骤可用。", "What to notice: d = 13 needs just 3 doublings and 2 additions; Alice's 252-bit key needs only 251 doublings and 109 additions, done in a blink, and the result matches the public key in that transaction's witness byte for byte. Going back from the public key to d offers no step to run in reverse.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  function parse(s) {
    s = s.trim().toLowerCase().replace(/[,_\s]/g, "");
    if (/^0x[0-9a-f]+$/.test(s)) return BigInt(s);
    if (/^\d+$/.test(s)) return BigInt(s);
    if (/^[0-9a-f]{64}$/.test(s)) return BigInt("0x" + s);
    throw new Error(T("看不懂：请输入十进制数，或 0x 开头的十六进制", "can't read that: type a decimal number, or hex starting with 0x"));
  }
  const shortX = (P) => (P ? P.x.toString(16).padStart(64, "0").slice(0, 16) + "…" : "O");
  const shortS = (s) => { const t = s.toString(); return t.length > 24 ? t.slice(0, 10) + "…" + t.slice(-8) + ` (${t.length} ${T("位", "digits")})` : t; };

  function run() {
    let d;
    try { d = parse($("#es-d").value); } catch (e) { $("#es-err").innerHTML = `<div class="demo-warn">${e.message}</div>`; return; }
    if (d <= 0n || d >= B.CURVE.n) { $("#es-err").innerHTML = `<div class="demo-warn">${T("私钥必须在 1 到 n − 1 之间（n ≈ 1.158 × 10⁷⁷）。", "A private key must lie between 1 and n − 1 (n ≈ 1.158 × 10⁷⁷).")}</div>`; return; }
    $("#es-err").innerHTML = "";
    const bits = d.toString(2);
    const t0 = performance.now();
    let R = null, s = 0n, dbl = 0, add = 0;
    const rows = [];
    for (let i = 0; i < bits.length; i++) {
      const b = bits[i];
      if (R) { R = B.pointAddFast(R, R); dbl++; }
      s *= 2n;
      let op = i === 0 ? T("起点", "start") : "×2";
      if (b === "1") { R = R ? B.pointAddFast(R, B.G) : B.G; if (i > 0) { add++; op += " +G"; } s += 1n; }
      rows.push(`<tr><td>${i + 1}</td><td><b>${b}</b></td><td>${op}</td><td>${shortS(s)}·G</td><td style="font-family:var(--mono)">${shortX(R)}</td></tr>`);
    }
    const ms = performance.now() - t0;
    const ref = B.pointMul(d);
    const pub = B.hex(B.pubkeyBytes(R));
    $("#es-steps").innerHTML = `<table style="width:100%;font-size:12.5px;border-collapse:collapse"><thead><tr><th>#</th><th>${T("比特", "bit")}</th><th>${T("操作", "op")}</th><th>${T("当前 = ?·G", "now = ?·G")}</th><th>${T("当前点的 x（前 16 位）", "x of current point (first 16 hex)")}</th></tr></thead><tbody>${rows.join("")}</tbody></table>`;
    $("#es-stats").innerHTML = `
      <div class="stat"><div class="k">${T("比特数", "Bits")}</div><div class="v">${bits.length}</div></div>
      <div class="stat"><div class="k">${T("倍点", "Doublings")}</div><div class="v acc">${dbl}</div></div>
      <div class="stat"><div class="k">${T("相加", "Additions")}</div><div class="v acc">${add}</div></div>
      <div class="stat"><div class="k">${T("用时", "Time")}</div><div class="v">${ms.toFixed(1)} ms</div></div>`;
    const isAlice = d === ALICE_D;
    $("#es-out").innerHTML = `
      <span class="k">x</span><span class="v">${R.x.toString(16).padStart(64, "0")}</span>
      <span class="k">y</span><span class="v">${R.y.toString(16).padStart(64, "0")} (${B.hasEvenY(R) ? T("偶数 → 前缀 02", "even → prefix 02") : T("奇数 → 前缀 03", "odd → prefix 03")})</span>
      <span class="k">${T("压缩公钥（33 字节）", "Compressed public key (33 bytes)")}</span><span class="v hl">${pub}</span>
      <span class="k">${T("核对", "Checks")}</span><span class="v">${B.hex(B.pubkeyBytes(ref)) === pub ? `<span class="tag ok">= pointMul(d)</span>` : `<span class="tag bad">≠ pointMul</span>`} ${isAlice ? (pub === witnessPub ? `<span class="tag ok">${T("= Alice 交易见证里的公钥", "= the public key in Alice's transaction witness")}</span>` : `<span class="tag bad">≠ witness</span>`) : ""}</span>`;
  }
  root.querySelectorAll("[data-es]").forEach((b) => b.addEventListener("click", () => {
    const k = b.dataset.es;
    $("#es-d").value = k === "alice" ? "0x" + ALICE_D.toString(16).padStart(64, "0") : k === "rnd" ? "0x" + B.randomPrivkey().toString(16).padStart(64, "0") : k === "nm1" ? (B.CURVE.n - 1n).toString() : k;
    run();
  }));
  $("#es-d").addEventListener("input", run);
  run();
}
