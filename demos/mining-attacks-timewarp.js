// Inline demo · mining-attacks-timewarp — the time-warp attack, window by window.
// Constant hashrate. Honest: timestamps = real time. Attack (from window 1): every block's timestamp stays near the
// median-time-past (≈ frozen), except the last block of each window, stamped with real time. The retarget uses
// last − first of each window, clamped to ×¼…×4 (Bitcoin's real rule). BIP54: a window's first block may be at most
// 7,200 s earlier than the previous block, so the attacker can only "gain" 2 hours per window.
import { lineChart, seg, onSeg, fmt } from "./_viz.js";

const WINDOWS = 14, IDEAL = 2016 * 600;

export function runTimewarp(mode) {
  const rows = [];
  let D = 1, S = 0, frozen = null, blocks = 0;
  for (let k = 0; k < WINDOWS; k++) {
    const I = 600 * D;                       // seconds per block at constant hashrate
    const firstReal = S + I, lastReal = S + 2016 * I;
    let first = firstReal;
    const last = lastReal;
    if (mode !== "honest" && k >= 1) {
      if (frozen === null) frozen = S;       // timestamps stop advancing (≈ MTP + a few seconds)
      first = mode === "bip54" ? Math.max(frozen, S - 7200) : frozen + k * 300;
    }
    const span = last - first;
    const raw = IDEAL / span, f = Math.min(4, Math.max(0.25, raw));
    blocks += 2016;
    rows.push({ k, D, startDays: S / 86400, days: (2016 * I) / 86400, spanDays: span / 86400, f, endDays: lastReal / 86400, blocks });
    S = lastReal; D *= f;
  }
  return rows;
}

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">⏳ ${T("时间扭曲模拟器", "Time-warp simulator")} <small>${T("算力恒定 · 每格 = 一个 2016 块窗口", "constant hashrate · one step = one 2016-block window")}</small></div>
    <div class="demo-block">${seg("tw-m", [["honest", T("诚实时间戳", "Honest timestamps")], ["warp", T("时间扭曲攻击", "Time-warp attack")], ["bip54", T("攻击 + BIP54 规则", "Attack + BIP54 rule")]], "warp")}</div>
    <div class="stat-row" id="tw-stats"></div>
    <div id="tw-chart"></div>
    <div class="table-wrap"><table id="tw-table"></table></div>
    <p class="demo-tip">${T("选“时间扭曲攻击”：从第 2 个窗口起，测得的用时是真实时间减去冻结的假时间，难度每窗被砍到约 0.36 倍，约 40 天后窗口短到以秒计。切到“攻击 + BIP54 规则”：第一块最多只能往回跳 2 小时，难度几乎纹丝不动。", "Pick “Time-warp attack”: from window 2 on, the measured duration is real time minus a frozen fake time, difficulty is cut to about 0.36× per window, and after about 40 days windows last only seconds. Switch to “Attack + BIP54 rule”: the first block can only jump back 2 hours, and difficulty barely moves.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  onSeg(root, "tw-m", (v) => draw(v));

  function draw(mode) {
    const rows = runTimewarp(mode), end = rows[rows.length - 1];
    const days = end.endDays, honestBlocks = Math.round((days * 86400) / 600);
    $("#tw-stats").innerHTML = `
      <div class="stat"><div class="k">${T(`${WINDOWS} 个窗口的真实用时`, `Real time for ${WINDOWS} windows`)}</div><div class="v">${days.toFixed(1)} ${T("天", "days")}</div><div class="s">${T("理想", "ideal")} ${WINDOWS * 14} ${T("天", "days")}</div></div>
      <div class="stat"><div class="k">${T("最终难度（相对）", "Final difficulty (relative)")}</div><div class="v ${end.D * end.f < 0.5 ? "neg" : "pos"}">${fmt(end.D * end.f)}</div></div>
      <div class="stat"><div class="k">${T("挖出的区块", "Blocks mined")}</div><div class="v">${end.blocks.toLocaleString("en-US")}</div><div class="s">${T("同样天数按 10 分钟应为", "at 10 min for the same days:")} ${honestBlocks.toLocaleString("en-US")}</div></div>`;
    $("#tw-chart").innerHTML = lineChart({
      series: [{ points: rows.map((r) => [r.k, r.D]), cls: mode === "warp" ? 3 : 1, dots: true, label: T("该窗口的难度（相对初始，对数刻度）", "Difficulty in that window (relative, log scale)") }],
      xmin: 0, xmax: WINDOWS - 1, logY: true, H: 210, xstep: 1, xfmt: (v) => String(v), yfmt: (v) => fmt(v),
      xlabel: T("2016 块窗口序号", "2016-block window"),
    });
    const fd = (d) => (d >= 1 ? d.toFixed(1) + T(" 天", " d") : d * 24 >= 1 ? (d * 24).toFixed(1) + T(" 小时", " h") : (d * 1440).toFixed(1) + T(" 分钟", " min"));
    $("#tw-table").innerHTML = `<tr><th>${T("窗口", "Window")}</th><th>${T("真实用时", "Real duration")}</th><th>${T("节点测得用时", "Measured by nodes")}</th><th>${T("难度倍数", "Factor")}</th></tr>` +
      rows.slice(0, 8).map((r) => `<tr><td>${r.k}</td><td>${fd(r.days)}</td><td>${fd(r.spanDays)}</td><td>×${r.f.toFixed(3)}</td></tr>`).join("");
  }
  draw("warp");
}
