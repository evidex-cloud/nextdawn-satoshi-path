// Inline demo · block-header-nonce — why a 32-bit nonce runs out in microseconds.
// Pick a machine; see how fast it sweeps 2^32 nonces, how often it needs a fresh Merkle root (extranonce),
// what BIP320 version rolling buys, and how all of this compares with the ~2^79 tries a block needs today.
import { seg, onSeg, slider, fmt } from "./_viz.js";
import { NET_2026 } from "./_cast.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const PRESETS = { browser: 5.5, hobby: 12, asic: Math.log10(2.7e14), net: Math.log10(NET_2026.hashrateEH * 1e18) };
  root.innerHTML = `<div class="demo">
    <div class="demo-head">🔢 ${T("nonce 为什么不够用", "Why the nonce runs out")} <small>${T("搜索空间计算器", "search-space calculator")}</small></div>
    <div class="demo-block">
      ${seg("nm", [["browser", T("这个浏览器 ~0.3 MH/s", "This browser ~0.3 MH/s")], ["hobby", T("家用小矿机 ~1 TH/s", "Hobby miner ~1 TH/s")], ["asic", T("S21 XP 270 TH/s", "S21 XP 270 TH/s")], ["net", T("全网 ~0.9 ZH/s", "Whole network ~0.9 ZH/s")]], "asic")}
    </div>
    <div class="demo-block">${slider("nn-r", T("算力（对数刻度）", "Hash rate (log scale)"), 5, 21.2, 0.1, PRESETS.asic)}</div>
    <label class="demo-check"><input type="checkbox" id="nn-vr" checked> ${T("启用 BIP320 版本滚动（多 16 位）", "Use BIP320 version rolling (16 more bits)")}</label>
    <div class="stat-row" id="nn-stats"></div>
    <div id="nn-bars"></div>
    <p class="demo-tip">${T("选“S21 XP”：扫完全部 nonce 只要约 16 微秒，所以矿机每秒要换几万次默克尔根（extranonce）。打开版本滚动，这个频率降到约每秒一次。最后一条是“今天挖一个块平均要多少次尝试”：再多的 nonce 位也只是零头。", "Pick “S21 XP”: it sweeps every nonce in about 16 microseconds, so it needs tens of thousands of fresh Merkle roots (extranonce rolls) per second. Turn on version rolling and that drops to about one per second. The last bar is the number of tries a block needs today: every header knob together is still a rounding error next to it.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const D = NET_2026.difficultyT * 1e12;
  const perBlock = D * 2 ** 32;

  const dur = (s) => {
    if (s < 1e-6) return `${fmt(s * 1e9)} ns`;
    if (s < 1e-3) return `${fmt(s * 1e6)} µs`;
    if (s < 1) return `${fmt(s * 1e3)} ms`;
    if (s < 120) return `${fmt(s)} ${T("秒", "s")}`;
    if (s < 7200) return `${fmt(s / 60)} ${T("分钟", "min")}`;
    if (s < 172800) return `${fmt(s / 3600)} ${T("小时", "h")}`;
    if (s < 3.15e7 * 2) return `${fmt(s / 86400)} ${T("天", "days")}`;
    return `${fmt(s / 3.156e7)} ${T("年", "years")}`;
  };

  function run() {
    const lr = +$("#nn-r").value, R = 10 ** lr, vr = $("#nn-vr").checked;
    $("#nn-r-v").textContent = `${fmt(R)} H/s`;
    const space = 2 ** (vr ? 48 : 32);
    const rolls = R / space;
    $("#nn-stats").innerHTML = `
      <div class="stat"><div class="k">${T("扫完 2³² 个 nonce", "Sweep all 2³² nonces")}</div><div class="v acc">${dur(2 ** 32 / R)}</div></div>
      <div class="stat"><div class="k">${T("每个默克尔根可用", "Each Merkle root lasts")}</div><div class="v">${dur(space / R)}</div><div class="s">${vr ? "2⁴⁸ = nonce × version" : "2³² = nonce"}</div></div>
      <div class="stat"><div class="k">${T("每秒需要换默克尔根", "Fresh Merkle roots per second")}</div><div class="v ${rolls > 1 ? "neg" : "pos"}">${rolls >= 0.01 ? fmt(rolls) : "< 0.01"}</div><div class="s">${T("每次换 = 改 extranonce + 重算约 12 次哈希", "each = new extranonce + ~12 hashes up the tree")}</div></div>
      <div class="stat"><div class="k">${T("独自挖到一个块（期望）", "Expected time to a block, solo")}</div><div class="v">${dur(perBlock / R)}</div><div class="s">${T(`难度 ${NET_2026.difficultyT} T，2026 年 9 月`, `difficulty ${NET_2026.difficultyT} T, Sept 2026`)}</div></div>`;
    const bars = [
      [T("nonce 字段", "nonce field"), 32, "var(--red)"],
      [T("+ 版本滚动（BIP320）", "+ version rolling (BIP320)"), 48, "var(--blue)"],
      [T("这台机器每秒的尝试次数", "this machine's tries per second"), Math.log2(R), "var(--teal)"],
      [T("今天一个块平均需要的尝试", "tries one block needs today"), Math.log2(perBlock), "var(--orange)"],
    ];
    $("#nn-bars").innerHTML = `<div class="demo-label">${T("搜索空间，以比特计（每多 1 位 = 大 2 倍）", "Search spaces in bits (each extra bit = twice as big)")}</div>` + bars.map(([label, bits, col]) => `
      <div style="margin:6px 0">
        <div style="display:flex;justify-content:space-between;font-size:13px;gap:8px"><span>${label}</span><b style="font-variant-numeric:tabular-nums">2<sup>${bits.toFixed(1).replace(/\.0$/, "")}</sup></b></div>
        <div class="demo-bar" style="margin-top:3px"><span style="width:${Math.min(100, (bits / 80) * 100).toFixed(1)}%;background:${col}"></span></div>
      </div>`).join("");
  }
  onSeg(root, "nm", (v) => { $("#nn-r").value = PRESETS[v]; run(); });
  $("#nn-r").addEventListener("input", run);
  $("#nn-vr").addEventListener("change", run);
  $("#nn-vr").addEventListener("click", () => setTimeout(run));
  run();
}
