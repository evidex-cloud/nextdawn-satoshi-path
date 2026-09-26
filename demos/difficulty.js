// Main demo · difficulty — the retarget feedback loop, simulated window by window.
// Hashrate follows a scenario; every 2016 blocks the difficulty is recomputed with Bitcoin's real rule
// (factor = 2016·600 s / actual time, clamped to [¼, 4]); we plot hashrate vs difficulty and the average block interval.
import { lineChart, seg, onSeg, slider, tex, typeset, fmt } from "./_viz.js";
import { rng } from "./_btc.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const WINDOWS = 16;

  root.innerHTML = `<div class="demo">
    <div class="demo-head">🎛️ ${T("难度调整模拟器", "Retarget simulator")} <small>${T("每格 = 2016 个区块（理想为两周）", "each step = 2016 blocks (ideally two weeks)")}</small></div>
    <div class="demo-block">
      <div class="demo-label">${T("算力剧本", "Hashrate scenario")}</div>
      ${seg("scn", [["growth", T("稳定增长", "Steady growth")], ["shock", T("突然断电", "Sudden shock")], ["boom", T("矿机潮", "ASIC boom")], ["halving", T("减半挤出", "Halving squeeze")]], "shock")}
    </div>
    <div class="demo-grid">
      <div class="demo-block">${slider("da-mag", T("剧本强度", "Scenario strength"), 1, 60, 1, 50)}</div>
      <div class="demo-block">
        <label class="demo-check"><input type="checkbox" id="da-off"> ${T("关掉难度调整（对照组）", "Turn retargeting off (control group)")}</label>
        <label class="demo-check"><input type="checkbox" id="da-noise" checked> ${T("加入出块随机性", "Include block-time randomness")}</label>
      </div>
    </div>
    <div id="da-chart1"></div>
    <div id="da-chart2"></div>
    <div class="stat-row" id="da-stats"></div>
    <div class="demo-block">
      <div class="demo-label">${T("点击时间轴上的一格，看那次校准的完整计算", "Pick a window to see that retarget's full calculation")}</div>
      <input class="demo-slider" id="da-pick" type="range" min="0" max="${WINDOWS - 2}" step="1" value="4">
      <div id="da-calc"></div>
    </div>
    <p class="demo-tip">${T("把“突然断电”强度拉到 50：算力腰斩后，这一窗出块变成约 20 分钟，下一次校准把难度降一半，时间立刻回到 10 分钟。再勾上“关掉难度调整”，看看没有这个回路会怎样。", "Set “Sudden shock” to 50: after hashrate halves, that window's blocks take ~20 minutes, the next retarget halves the difficulty and 10 minutes returns. Then tick “turn retargeting off” to see life without the loop.")}</p>
  </div>`;

  const $ = (s) => root.querySelector(s);
  let scn = "shock";
  onSeg(root, "scn", (v) => { scn = v; const def = { growth: 6, shock: 50, boom: 40, halving: 20 }[v]; $("#da-mag").value = def; run(); });
  ["#da-mag", "#da-off", "#da-noise", "#da-pick"].forEach((s) => $(s).addEventListener("input", run));

  function hashrateAt(k, m) {
    const g = m / 100;
    if (scn === "growth") return Math.pow(1 + g, k);                          // +m % per window
    if (scn === "shock") return k < 4 ? 1 : k < 5 ? 1 - g : (1 - g) + (g * Math.min(1, (k - 4) / 8)); // drop, slow recovery
    if (scn === "boom") return k < 3 ? 1 : 1 + g * 4 * Math.min(1, (k - 2) / 3);                     // new machines ship over 3 windows
    return k < 5 ? 1 : 1 - g;                                                                          // halving: unprofitable miners switch off
  }

  function run() {
    const m = +$("#da-mag").value, off = $("#da-off").checked, noise = $("#da-noise").checked;
    $("#da-mag-v").textContent = scn === "growth" ? `+${m}% ${T("每窗", "per window")}` : scn === "boom" ? `+${m * 4}%` : `−${m}%`;
    const r = rng(7);
    const rows = [];
    let D = 1;
    for (let k = 0; k < WINDOWS; k++) {
      const H = hashrateAt(k, m);
      // sum of 2016 exponential inter-block times ≈ normal with relative σ = 1/√2016 ≈ 2.2 %
      const z = noise ? Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r()) : 0;
      const interval = (600 * D / H) * (1 + z / Math.sqrt(2016));
      const actual = 2016 * interval;
      const raw = (2016 * 600) / actual;
      const factor = off ? 1 : Math.min(4, Math.max(0.25, raw));
      rows.push({ k, H, D, interval, actual, raw, factor, clamped: !off && (raw > 4 || raw < 0.25) });
      D = D * factor;
    }
    $("#da-chart1").innerHTML = lineChart({
      series: [
        { points: rows.map((x) => [x.k, x.H]), cls: 1, label: T("全网算力（相对）", "Network hashrate (relative)"), dots: true },
        { points: rows.map((x) => [x.k, x.D]), cls: 0, label: T("难度（相对）", "Difficulty (relative)"), dots: true },
      ],
      xmin: 0, xmax: WINDOWS - 1, ymin: 0, xlabel: T("2016 块窗口", "2016-block window"), H: 230, xstep: 3, xfmt: (v) => String(v),
    });
    $("#da-chart2").innerHTML = lineChart({
      series: [{ points: rows.map((x) => [x.k, x.interval / 60]), cls: 2, label: T("该窗口平均出块间隔（分钟）", "Average block interval in that window (min)"), dots: true }],
      hlines: [{ y: 10, label: T("目标 10 分钟", "target 10 min") }],
      xmin: 0, xmax: WINDOWS - 1, ymin: 0, xlabel: T("2016 块窗口", "2016-block window"), H: 200, xstep: 3, xfmt: (v) => String(v),
    });
    const intervals = rows.map((x) => x.interval / 60);
    const worst = intervals.reduce((a, b) => (Math.abs(b - 10) > Math.abs(a - 10) ? b : a), 10);
    const avg = intervals.reduce((a, b) => a + b, 0) / intervals.length;
    const days = rows.reduce((a, x) => a + x.actual, 0) / 86400;
    $("#da-stats").innerHTML = `
      <div class="stat"><div class="k">${T("平均出块间隔", "Mean block interval")}</div><div class="v ${Math.abs(avg - 10) < 0.6 ? "pos" : "neg"}">${avg.toFixed(2)} ${T("分", "min")}</div></div>
      <div class="stat"><div class="k">${T("偏离最大的一窗", "Worst window")}</div><div class="v acc">${worst.toFixed(1)} ${T("分", "min")}</div></div>
      <div class="stat"><div class="k">${T(`${WINDOWS} 窗实际用时`, `${WINDOWS} windows took`)}</div><div class="v">${days.toFixed(0)} ${T("天", "days")}</div><div class="s">${T("理想", "ideal")} ${WINDOWS * 14} ${T("天", "days")}</div></div>
      <div class="stat"><div class="k">${T("最终难度 / 算力", "Final difficulty / hashrate")}</div><div class="v">${(rows[WINDOWS - 1].D / rows[WINDOWS - 1].H).toFixed(2)}</div><div class="s">${T("≈1 表示已追平", "≈1 means caught up")}</div></div>`;
    const p = Math.min(+$("#da-pick").value, WINDOWS - 2), x = rows[p];
    const actualDays = x.actual / 86400;
    $("#da-calc").innerHTML = off
      ? `<div class="demo-meta">${T("难度调整已关闭：难度永远是 1，出块速度完全跟着算力走。", "Retargeting is off: difficulty stays at 1 forever, and block speed simply follows hashrate.")}</div>`
      : `<div class="demo-meta">${T(`第 ${p} 窗：算力 ${x.H.toFixed(2)}×，难度 ${x.D.toFixed(2)}×，2016 块实际用了 ${actualDays.toFixed(2)} 天。`, `Window ${p}: hashrate ${x.H.toFixed(2)}×, difficulty ${x.D.toFixed(2)}×, the 2016 blocks actually took ${actualDays.toFixed(2)} days.`)}</div>
         ${tex(`D_{\\text{new}} = D_{\\text{old}} \\times \\frac{14\\ \\text{${en ? "days" : "天"}}}{${actualDays.toFixed(2)}\\ \\text{${en ? "days" : "天"}}} = ${x.D.toFixed(3)} \\times ${x.raw.toFixed(3)}${x.clamped ? `\\ \\xrightarrow{\\text{clamp}}\\ ${x.factor}` : ""} = ${(x.D * x.factor).toFixed(3)}`, true)}
         ${x.clamped ? `<div class="demo-meta">${T("原始倍数超出 [¼, 4]，被夹住了。", "The raw factor fell outside [¼, 4] and was clamped.")}</div>` : ""}`;
    typeset($("#da-calc"));
  }
  run();
}
