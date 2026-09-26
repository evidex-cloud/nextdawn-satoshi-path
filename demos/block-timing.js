// Main demo · block-timing — simulate block arrivals as a Poisson process and compare with theory.
// Three views of the same simulated chain: gaps between blocks (exponential), blocks per hour (Poisson),
// and the time until z confirmations (Erlang). Every histogram is overlaid with the exact theoretical curve.
import { rng, expSample, poissonPmf } from "./_btc.js";
import { seg, onSeg, slider, fmt, esc } from "./_viz.js";

const MU = 10; // minutes

function histChart({ bins, expected, xlabel, W = 600, H = 250, xfmt = (v) => String(v), labels }) {
  const mL = 50, mR = 12, mT = 14, mB = 42;
  const n = bins.length;
  const ymax = Math.max(1, ...bins.map((b) => b.count), ...expected) * 1.08;
  const bw = (W - mL - mR) / n;
  const Y = (v) => H - mB - (v / ymax) * (H - mT - mB);
  let g = "";
  const step = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000].find((s) => ymax / s <= 5) || ymax / 4;
  for (let t = 0; t <= ymax; t += step) g += `<line class="grid" x1="${mL}" y1="${Y(t).toFixed(1)}" x2="${W - mR}" y2="${Y(t).toFixed(1)}"/><text class="lbl-axis" x="${mL - 6}" y="${(Y(t) + 4).toFixed(1)}" text-anchor="end">${fmt(t)}</text>`;
  bins.forEach((b, i) => {
    const x = mL + i * bw;
    g += `<rect class="f1" style="opacity:.5" x="${(x + bw * 0.08).toFixed(1)}" y="${Y(b.count).toFixed(1)}" width="${(bw * 0.84).toFixed(1)}" height="${Math.max(0, H - mB - Y(b.count)).toFixed(1)}"><title>${esc(labels ? labels[i] : b.label)}: ${b.count}</title></rect>`;
  });
  const every = Math.max(1, Math.ceil(n / 10));
  bins.forEach((b, i) => { if (i % every === 0) g += `<text class="lbl-axis" x="${(mL + i * bw).toFixed(1)}" y="${H - mB + 14}" text-anchor="middle">${esc(xfmt(b.x0))}</text>`; });
  const pts = expected.map((e, i) => `${(mL + (i + 0.5) * bw).toFixed(1)},${Y(e).toFixed(1)}`).join(" ");
  g += `<polyline class="s0" points="${pts}"/>` + expected.map((e, i) => `<circle class="f0" cx="${(mL + (i + 0.5) * bw).toFixed(1)}" cy="${Y(e).toFixed(1)}" r="2.6"/>`).join("");
  g += `<line class="axis" x1="${mL}" y1="${H - mB}" x2="${W - mR}" y2="${H - mB}"/><line class="axis" x1="${mL}" y1="${mT}" x2="${mL}" y2="${H - mB}"/>`;
  g += `<text class="lbl-axis" x="${(mL + W - mR) / 2}" y="${H - 6}" text-anchor="middle">${esc(xlabel)}</text>`;
  return `<div class="chart"><svg viewBox="0 0 ${W} ${H}" role="img">${g}</svg></div>`;
}

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">⏱️ ${T("出块时间模拟器", "Block-arrival simulator")} <small>${T("泊松过程：实测直方图 vs 理论曲线", "Poisson process: simulated histogram vs theory")}</small></div>
    <div class="demo-block">${seg("bt-mode", [["gaps", T("区块间隔", "Gaps between blocks")], ["hour", T("每小时出几个块", "Blocks per hour")], ["conf", T("等 z 个确认", "Time to z confirmations")]], "gaps")}</div>
    <div class="demo-grid">
      <div class="demo-block">${slider("bt-n", T("模拟的区块数", "Blocks to simulate"), 500, 20000, 500, 5000)}</div>
      <div class="demo-block" id="bt-zbox">${slider("bt-z", T("确认数 z", "Confirmations z"), 1, 10, 1, 6)}</div>
    </div>
    <div class="demo-btns"><button class="demo-btn" id="bt-run">🎲 ${T("换一组随机数重跑", "New random run")}</button></div>
    <div class="demo-label" style="margin-top:12px">${T("这次模拟的前 3 小时（每条竖线 = 一个区块）", "The first 3 hours of this run (each tick = one block)")}</div>
    <div id="bt-strip"></div>
    <div id="bt-chart"></div>
    <div class="chart-legend"><span><i class="c1"></i>${T("模拟结果", "simulated")}</span><span><i class="c0"></i>${T("理论", "theory")}</span></div>
    <div class="stat-row" id="bt-stats"></div>
    <p class="demo-tip">${T("先看“区块间隔”：最高的柱子在 0 附近，短间隔最常见，长尾拖到 40 分钟以外。再切到“每小时出几个块”：6 个最常见，但也只占约 16%。最后把 z 调到 6：平均 60 分钟，可一小时内完成的只有约 55%。模拟的区块越多，柱子就越贴合橙色理论线。", "Start with “gaps”: the tallest bar is near zero, so short gaps are the most common, and a long tail stretches past 40 minutes. Switch to “blocks per hour”: 6 is the most likely count, yet it happens only ~16% of the time. Finally set z = 6: the mean is 60 minutes, yet only ~55% finish within an hour. The more blocks you simulate, the closer the bars hug the orange theory line.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let mode = "gaps", seed = 2026;
  onSeg(root, "bt-mode", (v) => { mode = v; draw(); });
  $("#bt-n").addEventListener("input", draw);
  $("#bt-z").addEventListener("input", draw);
  $("#bt-run").addEventListener("click", () => { seed++; draw(); });

  const erlangCdf = (z, t) => { let c = 0; for (let k = 0; k < z; k++) c += poissonPmf(k, t / MU); return 1 - c; };
  const stat = (k, v, s, cls = "") => `<div class="stat"><div class="k">${k}</div><div class="v ${cls}">${v}</div>${s ? `<div class="s">${s}</div>` : ""}</div>`;
  const pc = (x) => (100 * x).toFixed(x < 0.01 ? 2 : 1) + "%";

  function draw() {
    const N = +$("#bt-n").value, z = +$("#bt-z").value;
    $("#bt-n-v").textContent = N.toLocaleString("en-US");
    $("#bt-z-v").textContent = z;
    $("#bt-zbox").style.opacity = mode === "conf" ? "1" : ".45";
    const r = rng(seed);
    const gaps = Array.from({ length: N }, () => expSample(r, MU));
    // timeline strip
    let t = 0, ticks = "";
    for (const gp of gaps) { t += gp; if (t > 180) break; ticks += `<rect class="f0" x="${(10 + (t / 180) * 580).toFixed(1)}" y="8" width="2.5" height="26"/>`; }
    $("#bt-strip").innerHTML = `<div class="chart"><svg viewBox="0 0 600 56" role="img"><line class="axis" x1="10" y1="34" x2="590" y2="34"/>${ticks}${[0, 1, 2, 3].map((h) => `<text class="lbl-axis" x="${10 + h * (580 / 3)}" y="50" text-anchor="middle">${h} h</text>`).join("")}</svg></div>`;

    let html = "", stats = "";
    if (mode === "gaps") {
      const bw = 2, nb = 25;
      const bins = Array.from({ length: nb }, (_, i) => ({ x0: i * bw, count: 0 }));
      for (const gp of gaps) { const i = Math.floor(gp / bw); if (i < nb) bins[i].count++; }
      const exp = bins.map((b) => N * (Math.exp(-b.x0 / MU) - Math.exp(-(b.x0 + bw) / MU)));
      html = histChart({ bins, expected: exp, xlabel: T("相邻区块的间隔（分钟，每格 2 分钟；超过 50 分钟的未画出）", "gap between consecutive blocks (minutes, 2-minute bins; gaps over 50 min not drawn)"), labels: bins.map((b) => `${b.x0}–${b.x0 + bw} min`) });
      const sorted = [...gaps].sort((a, b) => a - b);
      const mean = gaps.reduce((a, b) => a + b, 0) / N;
      const sd = Math.sqrt(gaps.reduce((a, b) => a + (b - mean) ** 2, 0) / N);
      const over30 = gaps.filter((g) => g > 30).length / N, over60 = gaps.filter((g) => g > 60).length;
      stats = stat(T("平均间隔", "Mean gap"), `${mean.toFixed(2)} ${T("分", "min")}`, T("理论 10", "theory 10")) +
        stat(T("中位数", "Median"), `${sorted[Math.floor(N / 2)].toFixed(2)} ${T("分", "min")}`, T("理论 10·ln2 ≈ 6.93", "theory 10·ln 2 ≈ 6.93"), "acc") +
        stat(T("标准差", "Std. deviation"), `${sd.toFixed(2)} ${T("分", "min")}`, T("理论 10（和均值一样大）", "theory 10 (as large as the mean)")) +
        stat(T("超过 30 分钟", "Longer than 30 min"), pc(over30), `${T("理论", "theory")} e⁻³ ≈ 4.98%`) +
        stat(T("超过 1 小时 / 最长", "Over 1 hour / longest"), `${over60} / ${sorted[N - 1].toFixed(0)} ${T("分", "min")}`, `${T("理论期望", "expected")} ${(N * Math.exp(-6)).toFixed(1)} ${T("次", "gaps")}`);
    } else if (mode === "hour") {
      const hours = [];
      let tt = 0, h = 0, c = 0;
      for (const gp of gaps) { tt += gp; while (tt >= (h + 1) * 60) { hours.push(c); c = 0; h++; } c++; }
      const H = hours.length, nb = 17;
      const bins = Array.from({ length: nb }, (_, k) => ({ x0: k, count: hours.filter((x) => x === k).length }));
      const exp = bins.map((b) => H * poissonPmf(b.x0, 6));
      html = histChart({ bins, expected: exp, xlabel: T(`一小时内出的区块数（共模拟了 ${H} 个小时）`, `blocks found in one hour (${H} simulated hours)`), labels: bins.map((b) => `${b.x0} ${T("个块", "blocks")}`) });
      const mean = hours.reduce((a, b) => a + b, 0) / H;
      const v = hours.reduce((a, b) => a + (b - mean) ** 2, 0) / H;
      stats = stat(T("平均每小时", "Mean per hour"), mean.toFixed(2), T("理论 λ = 6", "theory λ = 6")) +
        stat(T("方差", "Variance"), v.toFixed(2), T("泊松分布：方差 = 均值 = 6", "Poisson: variance = mean = 6"), "acc") +
        stat(T("正好 6 个块", "Exactly 6 blocks"), pc(hours.filter((x) => x === 6).length / H), `${T("理论", "theory")} 16.1%`) +
        stat(T("0 个块的小时", "Hours with 0 blocks"), `${hours.filter((x) => x === 0).length}`, `${T("理论期望", "expected")} ${(H * Math.exp(-6)).toFixed(1)}`) +
        stat(T("≥ 10 个块", "≥ 10 blocks"), pc(hours.filter((x) => x >= 10).length / H), `${T("理论", "theory")} 8.4%`);
    } else {
      const sums = [];
      for (let i = 0; i + z <= N; i += z) { let s = 0; for (let j = 0; j < z; j++) s += gaps[i + j]; sums.push(s); }
      const M = sums.length;
      const xmax = Math.ceil((z * MU + 4.5 * Math.sqrt(z) * MU) / 5) * 5;
      const bw = Math.max(1, xmax / 25), nb = Math.round(xmax / bw);
      const bins = Array.from({ length: nb }, (_, i) => ({ x0: +(i * bw).toFixed(1), count: 0 }));
      for (const s of sums) { const i = Math.floor(s / bw); if (i < nb) bins[i].count++; }
      const exp = bins.map((b) => M * (erlangCdf(z, b.x0 + bw) - erlangCdf(z, b.x0)));
      html = histChart({ bins, expected: exp, xlabel: T(`等到第 ${z} 个区块用的时间（分钟；${M} 次独立的等待）`, `time until the ${z}th block (minutes; ${M} independent waits)`), xfmt: (v) => String(Math.round(v)), labels: bins.map((b) => `${Math.round(b.x0)}–${Math.round(b.x0 + bw)} min`) });
      const mean = sums.reduce((a, b) => a + b, 0) / M;
      const hr = sums.filter((s) => s <= 60).length / M, two = sums.filter((s) => s > 120).length / M;
      stats = stat(T("平均用时", "Mean wait"), `${mean.toFixed(1)} ${T("分", "min")}`, `${T("理论", "theory")} ${z * MU}`) +
        stat(T("标准差（理论）", "Std. dev. (theory)"), `${(Math.sqrt(z) * MU).toFixed(1)} ${T("分", "min")}`, `√${z} × 10`) +
        stat(T("1 小时内完成", "Done within 1 hour"), pc(hr), `${T("理论", "theory")} ${pc(erlangCdf(z, 60))}`, "acc") +
        stat(T("超过 2 小时", "Longer than 2 hours"), pc(two), `${T("理论", "theory")} ${pc(1 - erlangCdf(z, 120))}`);
    }
    $("#bt-chart").innerHTML = html;
    $("#bt-stats").innerHTML = stats;
  }
  draw();
}
