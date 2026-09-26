// Inline demo · block-timing-stale — propagation delay τ vs block interval μ → stale-block rate.
// Monte Carlo: for each block Carol's pool finds, the rest of the network (share 1 − s) keeps mining the old tip for τ seconds;
// if it finds a block in that window, a race starts (counted as stale for Carol, the pessimistic case). Theory: 1 − e^{−(1−s)τ/μ}.
import { rng, expSample } from "./_btc.js";
import { seg, onSeg, slider, lineChart, fmt } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const INTERVALS = [["15", T("15 秒", "15 s")], ["60", T("1 分钟", "1 min")], ["150", T("2.5 分钟", "2.5 min")], ["600", T("10 分钟（比特币）", "10 min (Bitcoin)")]];
  root.innerHTML = `<div class="demo">
    <div class="demo-head">🏁 ${T("区块赛跑：传播延迟与陈旧块", "Block races: propagation delay and stale blocks")}</div>
    <div class="demo-block"><div class="demo-label">${T("平均出块间隔 μ", "Mean block interval μ")}</div>${seg("st-mu", INTERVALS, "600")}</div>
    <div class="demo-grid">
      <div class="demo-block">${slider("st-tau", T("传播延迟 τ（秒）", "Propagation delay τ (seconds)"), 0.5, 30, 0.5, 2)}</div>
      <div class="demo-block">${slider("st-s", T("Carol 的矿池占全网算力 s", "Carol's pool share of hashrate s"), 0, 50, 1, 0)}</div>
    </div>
    <div class="stat-row" id="st-stats"></div>
    <div id="st-chart"></div>
    <p class="demo-tip">${T("保持 τ = 2 秒，把出块间隔从 10 分钟换成 15 秒：陈旧率从约 0.3% 跳到约 12%。再把 Carol 的份额拉到 40%：Carol 的块被“撞掉”的概率明显下降。大矿池丢的块更少，这是一股悄悄的中心化压力。", "Keep τ = 2 s and switch the interval from 10 minutes to 15 seconds: the stale rate jumps from ~0.3% to ~12%. Then raise Carol's share to 40%: Carol's blocks get knocked out noticeably less often. Big pools lose fewer blocks, a quiet pressure toward centralization.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let mu = 600;
  onSeg(root, "st-mu", (v) => { mu = +v; run(); });
  $("#st-tau").addEventListener("input", run);
  $("#st-s").addEventListener("input", run);

  function run() {
    const tau = +$("#st-tau").value, s = +$("#st-s").value / 100;
    $("#st-tau-v").textContent = `${tau} s`;
    $("#st-s-v").textContent = `${Math.round(s * 100)}%`;
    const theory = 1 - Math.exp(-(1 - s) * tau / mu);
    const r = rng(Math.round(tau * 10) + Math.round(s * 1000) * 7 + mu);
    const M = 40000; let stale = 0;
    for (let i = 0; i < M; i++) if (expSample(r, mu / Math.max(1 - s, 1e-9)) < tau) stale++;
    const sim = stale / M;
    const perYear = (365.25 * 86400) / mu;
    $("#st-stats").innerHTML = `
      <div class="stat"><div class="k">${T("理论陈旧率", "Theory")}</div><div class="v acc">${(100 * theory).toFixed(2)}%</div><div class="s">1 − e^(−(1−s)τ/μ)</div></div>
      <div class="stat"><div class="k">${T("模拟", "Simulated")}</div><div class="v">${(100 * sim).toFixed(2)}%</div><div class="s">${T(`${M.toLocaleString("en-US")} 个区块`, `${M.toLocaleString("en-US")} blocks`)}</div></div>
      <div class="stat"><div class="k">${T("每年白白浪费的块", "Blocks wasted per year")}</div><div class="v ${theory > 0.02 ? "neg" : "pos"}">${fmt(perYear * theory)}</div><div class="s">${T(`每年约 ${fmt(perYear)} 个块`, `of ~${fmt(perYear)} blocks a year`)}</div></div>`;
    $("#st-chart").innerHTML = lineChart({
      series: INTERVALS.map(([m, label], i) => ({ f: (t) => 100 * (1 - Math.exp(-(1 - s) * t / +m)), cls: [3, 4, 1, 0][i], label: `μ = ${label}`, dashed: +m !== mu })).concat([{ points: [[tau, 100 * sim]], cls: 2, dotsOnly: true, r: 5, label: T("本次模拟", "this simulation") }]),
      xmin: 0, xmax: 30, ymin: 0.05, ymax: 100, logY: true, H: 240, samples: 60,
      markers: [{ x: tau, label: `τ = ${tau} s` }],
      xlabel: T("传播延迟 τ（秒）→ 纵轴：陈旧块比例（%，对数刻度）", "propagation delay τ (s) → y: share of blocks that go stale (%, log scale)"),
      xfmt: (v) => String(v), yfmt: (v) => fmt(v) + "%",
    });
  }
  run();
}
