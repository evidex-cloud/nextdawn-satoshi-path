// Inline demo · math-toolkit-scale — "how big is 2^n?"
// Slide n from 1 to 256 bits: exact value (BigInt), powers of ten, landmarks on a bit axis,
// and how long the whole Bitcoin network (~9.2e20 hashes/s, Sept 2026) would need to try every value.
import { slider, tex, typeset } from "./_viz.js";

const RATE = 9.2e20; // network hashes per second, as of Sept 2026 (facts.md: ~0.92 ZH/s)
const LOG2 = Math.log10(2);

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const marks = [
    [8, T("一个字节的取值：256 种", "values of one byte: 256")],
    [32, T("nonce 字段：约 43 亿", "the nonce field: ~4.3 billion")],
    [32.9, T("地球人口：约 80 亿", "people on Earth: ~8 billion")],
    [58.6, T("宇宙诞生至今的秒数：约 4.4 × 10¹⁷", "seconds since the Big Bang: ~4.4 × 10¹⁷")],
    [69.6, T("全网每秒的哈希次数（2026 年 9 月）", "network hashes per second (Sept 2026)")],
    [79, T("今天挖出一个块的期望哈希次数", "expected hashes to mine one block today")],
    [94.5, T("全网一年的哈希次数", "network hashes in one year")],
    [128, T("找一次 SHA-256 碰撞、从公钥反推私钥的代价", "cost of a SHA-256 collision, or of recovering a private key from a public key")],
    [160, T("HASH160 地址哈希的输出空间", "output space of the HASH160 address hash")],
    [166.6, T("地球上的原子：约 10⁵⁰", "atoms in the Earth: ~10⁵⁰")],
    [256, T("私钥 / SHA-256 输出的空间", "space of private keys / SHA-256 outputs")],
    [265.8, T("可观测宇宙的原子：约 10⁸⁰", "atoms in the observable universe: ~10⁸⁰")],
  ];
  root.innerHTML = `<div class="demo">
    <div class="demo-head">📏 ${T("2ⁿ 有多大？", "How big is 2ⁿ?")} <small>${T("每多 1 比特，数量翻一倍", "each extra bit doubles the count")}</small></div>
    <div class="demo-block">${slider("ms-n", T("比特数 n", "Number of bits n"), 1, 256, 1, 128)}</div>
    <div class="chart" id="ms-axis"></div>
    <div class="demo-out" id="ms-exact"></div>
    <div class="stat-row" id="ms-stats"></div>
    <div class="kv" id="ms-list"></div>
    <p class="demo-tip">${T("看什么：把 n 从 64 拖到 128，数量不是“翻一倍”，而是乘以 2⁶⁴ ≈ 1.8 × 10¹⁹。即使动用比特币全网的算力，试完 2¹²⁸ 个值也要约 120 亿年，比宇宙的年龄还长。", "What to notice: drag n from 64 to 128 — the count isn't doubled but multiplied by 2⁶⁴ ≈ 1.8 × 10¹⁹. Even with the whole Bitcoin network's hashrate, trying all 2¹²⁸ values takes about 12 billion years, close to the age of the universe.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  function human(sec) {
    if (sec < 1) return T("不到 1 秒", "under a second");
    if (sec < 60) return `${sec.toFixed(1)} ${T("秒", "s")}`;
    if (sec < 3600) return `${(sec / 60).toFixed(1)} ${T("分钟", "min")}`;
    if (sec < 86400) return `${(sec / 3600).toFixed(1)} ${T("小时", "h")}`;
    const yr = sec / 3.156e7;
    if (yr < 1) return `${(sec / 86400).toFixed(1)} ${T("天", "days")}`;
    if (yr < 1e4) return `${yr.toFixed(yr < 10 ? 1 : 0)} ${T("年", "years")}`;
    const e = Math.floor(Math.log10(yr)), m = yr / 10 ** e;
    return `${m.toFixed(1)} × 10^${e} ${T("年", "years")}`;
  }
  function ages(x) {
    if (x < 0.01) return "< 0.01";
    if (x < 1000) return String(+x.toPrecision(2));
    const e = Math.floor(Math.log10(x));
    return `${(x / 10 ** e).toFixed(1)} × 10^${e}`;
  }
  function axis(n) {
    const W = 640, L = 20, R = 620, X = (b) => L + (b / 270) * (R - L);
    let g = `<line x1="${L}" y1="40" x2="${R}" y2="40" class="fx-axis"/>`;
    g += `<rect x="${L}" y="33" width="${(X(n) - L).toFixed(1)}" height="14" rx="4" class="fx-hl"/>`;
    for (const t of [0, 32, 64, 96, 128, 160, 192, 224, 256]) g += `<line x1="${X(t)}" y1="36" x2="${X(t)}" y2="44" class="fx-axis"/><text x="${X(t)}" y="62" text-anchor="middle" class="fx-t-sm">2^${t}</text>`;
    for (const [b] of marks) g += `<circle cx="${X(b).toFixed(1)}" cy="24" r="3.5" class="${b <= n ? "fx-fill-orange" : "fx-fill-muted"}"/>`;
    g += `<text x="${Math.min(X(n), R - 30).toFixed(1)}" y="16" text-anchor="middle" class="fx-t-hl">n = ${n}</text>`;
    return `<svg viewBox="0 0 ${W} 70" role="img" aria-label="bit axis">${g}</svg>`;
  }
  function run() {
    const n = +$("#ms-n").value;
    $("#ms-n-v").textContent = n;
    const v = 1n << BigInt(n);
    const dec = v.toString();
    $("#ms-axis").innerHTML = axis(n);
    $("#ms-exact").innerHTML = `2^${n} = ${dec.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;
    const p10 = n * LOG2;
    const sec = 2 ** n / RATE;
    $("#ms-stats").innerHTML = `
      <div class="stat"><div class="k">${T("十进制位数", "Decimal digits")}</div><div class="v">${dec.length}</div><div class="s">${tex(`2^{${n}} \\approx 10^{${p10.toFixed(1)}}`)}</div></div>
      <div class="stat"><div class="k">${T("十六进制位数", "Hex digits")}</div><div class="v">${Math.ceil(n / 4)}</div><div class="s">${T("每 4 比特 1 位", "one per 4 bits")}</div></div>
      <div class="stat"><div class="k">${T("全网算力试完所有值", "Whole network tries them all")}</div><div class="v acc">${human(sec)}</div><div class="s">${T("按每秒 9.2 × 10²⁰ 次（2026 年 9 月）", "at 9.2 × 10²⁰ per second (Sept 2026)")}</div></div>
      <div class="stat"><div class="k">${T("相当于几个宇宙年龄", "Multiples of the universe's age")}</div><div class="v">${ages(sec / 3.156e7 / 1.38e10)}</div><div class="s">${T("宇宙约 138 亿年", "universe ≈ 13.8 billion years")}</div></div>`;
    $("#ms-list").innerHTML = marks.map(([b, label]) => `<span class="k" style="${b <= n ? "" : "opacity:.45"}">2^${b}</span><span class="v ${Math.abs(b - n) < 2 ? "hl" : ""}" style="font-family:inherit;${b <= n ? "" : "opacity:.45"}">${label}</span>`).join("");
    typeset($("#ms-stats"));
  }
  $("#ms-n").addEventListener("input", run);
  run();
}
