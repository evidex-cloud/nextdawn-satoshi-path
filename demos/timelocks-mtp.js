// Inline demo · timelocks-mtp — why time-based locks use median-time-past (BIP113).
// Eleven recent blocks with honest-but-noisy timestamps; Mallory controls k of them and pushes their clocks forward
// (at most +2 h, the future-time limit). The median of the last 11 barely moves unless Mallory owns 6 or more.
import { rng, expSample } from "./_btc.js";
import { slider, tex, typeset } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">🕰️ ${T("中位时间（MTP）：一个难以被撒谎推动的时钟", "Median-time-past: a clock that lies can't push")}</div>
    <div class="demo-grid">
      <div class="demo-block">${slider("mt-k", T("最近 11 块里由 Mallory 挖出的块数 k", "Of the last 11 blocks, how many Mallory mined (k)"), 0, 11, 1, 1)}</div>
      <div class="demo-block">${slider("mt-off", T("Mallory 把时间戳往未来拨多少分钟", "How far Mallory pushes timestamps into the future (min)"), 0, 120, 5, 120)}</div>
    </div>
    <div id="mt-svg"></div>
    <div class="stat-row" id="mt-stats"></div>
    <div id="mt-f"></div>
    <div class="demo-btns"><button class="demo-btn" id="mt-new">🎲 ${T("换一组出块时间", "New random block times")}</button></div>
    <p class="demo-tip">${T("把 k 从 1 慢慢拖到 6：前五步中位数几乎不动，到第 6 块（过半）才被拉走。这就是 BIP113 用“最近 11 块的中位数”而不是“最新一块的时间戳”来判断时间锁的原因。", "Drag k from 1 up to 6: for the first five steps the median hardly moves; only at 6 (a majority) does it get dragged along. That is why BIP113 judges time locks by the median of the last 11 blocks, not by the newest block's timestamp.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const SEEDS = [2, 7, 9, 10, 11, 25, 31, 32, 38, 53]; // runs whose honest MTP lags "now" by a typical 45–65 min
  let si = 0, seed = SEEDS[0];

  function run() {
    const k = +$("#mt-k").value, off = +$("#mt-off").value;
    $("#mt-k-v").textContent = k;
    $("#mt-off-v").textContent = "+" + off;
    const r = rng(seed);
    // real mining times of 11 blocks, newest at t = 0 (minutes)
    const gaps = Array.from({ length: 10 }, () => expSample(r, 10));
    const real = [0];
    for (const g of gaps) real.unshift(real[0] - g);
    const honest = real.map((t) => t + (r() - 0.5) * 16); // honest clocks are off by up to ±8 min
    const owned = new Set(Array.from({ length: k }, (_, i) => 10 - i)); // Mallory mined the newest k blocks
    const stamps = honest.map((t, i) => (owned.has(i) ? real[i] + off : t));
    const med = (a) => [...a].sort((x, y) => x - y)[5];
    const mtpHonest = med(honest), mtp = med(stamps);
    const now = 0;
    // an absolute time lock set to "30 minutes ago" by the wall clock
    const lock = now - 30, final = mtp > lock;

    const lo = Math.min(...stamps, ...real, -130) - 5, hi = Math.max(...stamps, 10) + 5;
    const W = 680, x0 = 30, x1 = 650, X = (t) => x0 + ((t - lo) / (hi - lo)) * (x1 - x0);
    let svg = `<line x1="${x0}" y1="70" x2="${x1}" y2="70" class="fx-axis"/>`;
    for (let m = Math.ceil(lo / 30) * 30; m <= hi; m += 30) svg += `<line x1="${X(m)}" y1="66" x2="${X(m)}" y2="74" class="fx-axis"/><text x="${X(m)}" y="90" text-anchor="middle" class="fx-t-sm">${m > 0 ? "+" : ""}${m}</text>`;
    svg += `<line x1="${X(now)}" y1="20" x2="${X(now)}" y2="100" class="fx-line-blue fx-dash"/><text x="${X(now)}" y="14" text-anchor="middle" class="fx-t-blue">${T("真实的“现在”", "real “now”")}</text>`;
    svg += `<line x1="${X(lock)}" y1="40" x2="${X(lock)}" y2="100" class="fx-line-bad fx-dash"/><text x="${X(lock)}" y="112" text-anchor="middle" class="fx-t-bad">${T("时间锁 T", "time lock T")}</text>`;
    stamps.forEach((t, i) => { svg += `<circle cx="${X(t).toFixed(1)}" cy="${owned.has(i) ? 48 : 58}" r="6" class="${owned.has(i) ? "fx-fill-red" : "fx-fill-muted"}"><title>${T("第", "block ")}${i + 1}${T(" 块", "")}: ${t.toFixed(1)} min</title></circle>`; });
    svg += `<line x1="${X(mtp)}" y1="30" x2="${X(mtp)}" y2="84" class="fx-line-hl"/><text x="${Math.max(X(mtp), 60)}" y="26" text-anchor="middle" class="fx-t-hl">MTP</text>`;
    $("#mt-svg").innerHTML = `<div class="chart"><svg viewBox="0 0 ${W} 120" role="img" aria-label="${T("11 个时间戳与中位数", "eleven timestamps and their median")}">${svg}</svg></div>`;
    const shift = mtp - mtpHonest;
    $("#mt-stats").innerHTML = `
      <div class="stat"><div class="k">${T("诚实时的 MTP", "Honest MTP")}</div><div class="v">${mtpHonest.toFixed(0)} ${T("分", "min")}</div><div class="s">${T("相对真实现在", "relative to real now")}</div></div>
      <div class="stat"><div class="k">${T("Mallory 撒谎后的 MTP", "MTP with Mallory's lies")}</div><div class="v ${shift > 20 ? "neg" : "pos"}">${mtp.toFixed(0)} ${T("分", "min")}</div><div class="s">${T("被推动", "moved by")} ${shift >= 0 ? "+" : ""}${shift.toFixed(0)} ${T("分", "min")}</div></div>
      <div class="stat"><div class="k">${T("“30 分钟前”到期的时间锁", "Lock that expired “30 min ago”")}</div><div class="v ${final ? "pos" : "neg"}">${final ? T("可上链", "minable") : T("还不能上链", "not yet")}</div><div class="s">${T("条件：MTP > T", "rule: MTP > T")}</div></div>`;
    $("#mt-f").innerHTML = tex(`\\text{MTP} = \\operatorname{median}(t_{h-1}, \\dots, t_{h-11}) = ${mtp.toFixed(1)}\\ \\text{min}`, true);
    typeset($("#mt-f"));
  }
  $("#mt-k").addEventListener("input", run);
  $("#mt-off").addEventListener("input", run);
  $("#mt-new").addEventListener("click", () => { si = (si + 1) % SEEDS.length; seed = SEEDS[si]; run(); });
  run();
}
