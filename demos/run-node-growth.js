// Inline demo · run-node-growth — how fast does the chain fill a disk?
// S(t) = S0 + b̄ × 52,560 × t  (GB, t in years). S0 = 771 GB (Sept 2026); today's pace ≈ 7 GB/month ≈ 1.6 MB per block;
// the hard ceiling is ≈ 4 MB per block (4 M weight units, all witness).
import { lineChart, slider, tex, typeset } from "./_viz.js";
import { NET_2026 } from "./_cast.js";

const S0 = NET_2026.chainGB, BLOCKS_YR = 52560, START = 2026.75;

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">💽 ${T("硬盘什么时候装满？", "When does the disk fill up?")} <small>${T("原始区块数据，从 2026 年 9 月的约 771 GB 出发", "raw block data, starting from ~771 GB in Sept 2026")}</small></div>
    <div class="demo-block">${slider("rg-b", T("平均区块大小 b̄（MB）", "Average block size b̄ (MB)"), 0.5, 4, 0.1, 1.6)}</div>
    <div id="rg-f"></div>
    <div id="rg-chart"></div>
    <div class="stat-row" id="rg-stats"></div>
    <p class="demo-tip">${T("1.6 MB 大约是今天的平均水平（每月约 7 GB）。把滑块拉到 4 MB 看最坏情况：每个区块都塞满见证数据，2 TB 也能撑约 6 年。", "1.6 MB is roughly today's average (~7 GB a month). Drag to 4 MB for the worst case — every block stuffed with witness data — and 2 TB still lasts about 6 years.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  $("#rg-b").addEventListener("input", run);

  function run() {
    const b = +$("#rg-b").value;
    $("#rg-b-v").textContent = b.toFixed(1) + " MB";
    const perYr = (b * BLOCKS_YR) / 1000; // GB per year
    const S = (t) => S0 + perYr * t;
    const fill = (cap) => (cap - S0) / perYr;
    $("#rg-f").innerHTML = tex(`S(t) = ${S0} + ${b.toFixed(1)}\\ \\text{MB} \\times 52{,}560 \\times t = ${S0} + ${perYr.toFixed(0)}\\,t\\ \\ \\text{GB}`, true);
    typeset($("#rg-f"));
    const yrs = 15;
    $("#rg-chart").innerHTML = lineChart({
      series: [
        { f: (x) => S(x - START), cls: 0, label: T(`b̄ = ${b.toFixed(1)} MB`, `b̄ = ${b.toFixed(1)} MB`) },
        { f: (x) => S0 + ((4 * BLOCKS_YR) / 1000) * (x - START), cls: 2, dashed: true, label: T("上限：每块 4 MB", "ceiling: 4 MB per block") },
        { f: (x) => S0 + ((1.6 * BLOCKS_YR) / 1000) * (x - START), cls: 1, dashed: true, label: T("今天的节奏：约 1.6 MB", "today's pace: ~1.6 MB") },
      ],
      xmin: START, xmax: START + yrs, ymin: 0, ymax: 4200, H: 250,
      hlines: [{ y: 1000, label: "1 TB" }, { y: 2000, label: "2 TB" }, { y: 4000, label: "4 TB" }],
      xlabel: T("年份", "year"), ylabel: "GB", xfmt: (v) => String(Math.round(v)), yfmt: (v) => String(Math.round(v)),
    });
    const fmtY = (y) => (y > 50 ? "> 50" : y < 1 ? (y * 12).toFixed(0) + T(" 个月", " months") : y.toFixed(1) + T(" 年", " yr"));
    $("#rg-stats").innerHTML = `
      <div class="stat"><div class="k">${T("每年增长", "Growth per year")}</div><div class="v">${perYr.toFixed(0)} GB</div><div class="s">${T("每月", "per month")} ${(perYr / 12).toFixed(1)} GB</div></div>
      <div class="stat"><div class="k">${T("1 TB 装满", "1 TB full in")}</div><div class="v neg">${fmtY(fill(1000))}</div></div>
      <div class="stat"><div class="k">${T("2 TB 装满", "2 TB full in")}</div><div class="v acc">${fmtY(fill(2000))}</div></div>
      <div class="stat"><div class="k">${T("4 TB 装满", "4 TB full in")}</div><div class="v pos">${fmtY(fill(4000))}</div></div>`;
  }
  run();
}
