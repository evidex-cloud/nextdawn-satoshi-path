// Inline demo · block-timing-paradox — the waiting-time (inspection) paradox, made visible.
// Simulate 24 hours of blocks, drop visitors at random moments, and measure: time since the last block,
// time until the next, and the length of the gap they landed in. Compare with clockwork 10-minute blocks.
import { rng, expSample } from "./_btc.js";
import { seg, onSeg } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const HOURS = 24, SPAN = HOURS * 60;
  root.innerHTML = `<div class="demo">
    <div class="demo-head">🚏 ${T("等待时间悖论", "The waiting-time paradox")} <small>${T("随机到场的人，落进的间隔有多长？", "how long is the gap a random visitor lands in?")}</small></div>
    <div class="demo-block">${seg("bp-kind", [["poisson", T("真实的比特币（随机出块）", "Real Bitcoin (random blocks)")], ["clock", T("假想：每块正好 10 分钟", "Imaginary: exactly every 10 min")]], "poisson")}</div>
    <div class="demo-btns">
      <button class="demo-btn" id="bp-one">🙋 ${T("随机放 1 个人进来", "Drop in 1 visitor")}</button>
      <button class="demo-btn" id="bp-many">👥 ${T("随机放 10,000 个人", "Drop in 10,000 visitors")}</button>
      <button class="demo-btn" id="bp-new">🎲 ${T("换一天", "Another day")}</button>
    </div>
    <div id="bp-strip"></div>
    <div class="demo-meta" id="bp-one-out">${T("点“随机放 1 个人进来”，看这个人落在哪个间隔里。", "Press “Drop in 1 visitor” to see which gap they land in.")}</div>
    <div class="stat-row" id="bp-stats"></div>
    <div id="bp-bars"></div>
    <p class="demo-tip">${T("多放几次单个的人：他们总是落在宽的间隔里。再放 10,000 人：往前等的平均时间约 10 分钟（不是 5），往回看离上一块也约 10 分钟，所以他们落进的间隔平均约 20 分钟，是全部间隔平均值的两倍。切到“每块正好 10 分钟”，悖论就消失了：等 5 分钟，间隔 10 分钟。", "Drop single visitors a few times: they keep landing in the wide gaps. Then drop 10,000: the average wait forward is about 10 minutes (not 5), the time back to the last block is also about 10, so the gap they land in averages about 20 minutes, twice the average gap. Switch to “exactly every 10 min” and the paradox disappears: a 5-minute wait in a 10-minute gap.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let kind = "poisson", seed = 11, blocks = [], hl = null;

  function build() {
    blocks = [0];
    if (kind === "clock") { for (let t = 10; t <= SPAN + 10; t += 10) blocks.push(t); }
    else { const r = rng(seed); let t = 0; while (t <= SPAN + 60) { t += expSample(r, 10); blocks.push(t); } }
    hl = null;
    $("#bp-stats").innerHTML = ""; $("#bp-bars").innerHTML = "";
    $("#bp-one-out").textContent = T("点“随机放 1 个人进来”，看这个人落在哪个间隔里。", "Press “Drop in 1 visitor” to see which gap they land in.");
    strip();
  }
  const find = (u) => { let lo = 0, hi = blocks.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (blocks[m] <= u) lo = m; else hi = m; } return lo; };
  function strip() {
    const X = (t) => 10 + (t / SPAN) * 580;
    let g = `<line class="axis" x1="10" y1="40" x2="590" y2="40"/>`;
    if (hl) g += `<rect class="f0" style="opacity:.28" x="${X(hl.a).toFixed(1)}" y="12" width="${Math.max(1.5, X(hl.b) - X(hl.a)).toFixed(1)}" height="28"/><circle class="f3" cx="${X(hl.u).toFixed(1)}" cy="26" r="4"/>`;
    for (const b of blocks) if (b <= SPAN) g += `<rect class="f1" x="${(X(b) - 0.6).toFixed(1)}" y="16" width="1.4" height="24"/>`;
    for (let h = 0; h <= HOURS; h += 6) g += `<text class="lbl-axis" x="${X(h * 60)}" y="56" text-anchor="middle">${h} h</text>`;
    $("#bp-strip").innerHTML = `<div class="chart"><svg viewBox="0 0 600 62" role="img">${g}</svg></div>`;
  }
  $("#bp-one").addEventListener("click", () => {
    const u = Math.random() * SPAN, i = find(u), a = blocks[i], b = blocks[i + 1];
    hl = { u, a, b };
    strip();
    $("#bp-one-out").innerHTML = T(`这个人在第 ${(u / 60).toFixed(2)} 小时到场：离上一块 <b>${(u - a).toFixed(1)}</b> 分钟，还要等 <b>${(b - u).toFixed(1)}</b> 分钟，落进的间隔长 <b>${(b - a).toFixed(1)}</b> 分钟（橙色）。`, `This visitor arrives at hour ${(u / 60).toFixed(2)}: <b>${(u - a).toFixed(1)}</b> min since the last block, <b>${(b - u).toFixed(1)}</b> min until the next, inside a gap of <b>${(b - a).toFixed(1)}</b> min (orange).`);
  });
  $("#bp-many").addEventListener("click", () => {
    const K = 10000; let back = 0, fwd = 0, gap = 0;
    for (let k = 0; k < K; k++) { const u = Math.random() * SPAN, i = find(u); back += u - blocks[i]; fwd += blocks[i + 1] - u; gap += blocks[i + 1] - blocks[i]; }
    const inSpan = blocks.filter((b) => b <= SPAN);
    const avgGap = (inSpan[inSpan.length - 1] - inSpan[0]) / (inSpan.length - 1);
    const st = (k, v, s, c = "") => `<div class="stat"><div class="k">${k}</div><div class="v ${c}">${v.toFixed(1)} ${T("分", "min")}</div><div class="s">${s}</div></div>`;
    $("#bp-stats").innerHTML =
      st(T("全部间隔的平均长度", "Average of all gaps"), avgGap, T(`这一天共 ${inSpan.length - 1} 个间隔`, `${inSpan.length - 1} gaps this day`)) +
      st(T("到场时离上一块", "Time since last block"), back / K, kind === "poisson" ? T("理论 10", "theory 10") : T("理论 5", "theory 5")) +
      st(T("到场后还要等", "Wait until next block"), fwd / K, kind === "poisson" ? T("理论 10", "theory 10") : T("理论 5", "theory 5"), "acc") +
      st(T("落进的间隔平均长度", "Gap they landed in"), gap / K, kind === "poisson" ? T("理论 2μ = 20", "theory 2μ = 20") : T("理论 10", "theory 10"), "neg");
    const max = Math.max(avgGap, gap / K, 1);
    const bar = (label, v, col) => `<div style="margin:6px 0"><div style="display:flex;justify-content:space-between;font-size:13px"><span>${label}</span><b>${v.toFixed(1)} ${T("分", "min")}</b></div><div class="demo-bar" style="margin-top:3px"><span style="width:${((v / max) * 100).toFixed(1)}%;background:${col}"></span></div></div>`;
    $("#bp-bars").innerHTML = bar(T("一个普通间隔", "a typical gap (average over gaps)"), avgGap, "var(--blue)") + bar(T("访客看到的间隔", "the gap a visitor experiences"), gap / K, "var(--orange)");
  });
  $("#bp-new").addEventListener("click", () => { seed++; build(); });
  onSeg(root, "bp-kind", (v) => { kind = v; build(); });
  build();
}
