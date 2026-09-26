// Inline demo · fifty-one-ruin — gambler's ruin as a picture.
// Each path is Mallory's gap: −1 with probability q (Mallory's block), +1 with probability p (honest block), absorbed at 0.
// We draw 30 paths and count, over 4,000 walks, how many ever reach 0, versus the formula (q/p)^z.
import { rng } from "./_btc.js";
import { lineChart, slider, tex, typeset, texNum } from "./_viz.js";

const STEPS_SHOWN = 60;

function walk(r, q, z, keep) {
  let g = z;
  const pts = keep ? [[0, g]] : null;
  const giveUp = Math.ceil(Math.log(1e-6) / Math.log(q / (1 - q))); // beyond this gap, (q/p)^gap < 1e-6
  const maxSteps = keep ? STEPS_SHOWN : 100000;                   // drawn paths stop at the chart's edge
  for (let s = 1; s <= maxSteps; s++) {
    g += r() < q ? -1 : 1;
    if (keep) pts.push([s, g]);
    if (g === 0) return { hit: true, pts };
    if (!keep && g >= z + giveUp) return { hit: false, pts };
  }
  return { hit: false, pts };
}

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">🎲 ${T("赌徒破产：差距的随机游走", "Gambler's ruin: the random walk of the gap")}</div>
    <div class="demo-grid">
      <div class="demo-block">${slider("gr-q", T("Mallory 的算力占比 q", "Mallory's hashrate share q"), 5, 45, 1, 30)}</div>
      <div class="demo-block">${slider("gr-z", T("起始差距 z（落后几个块）", "Starting gap z (blocks behind)"), 1, 8, 1, 2)}</div>
    </div>
    <div class="demo-btns"><button class="demo-btn" id="gr-go">🎲 ${T("重新走一遍", "Walk again")}</button></div>
    <div id="gr-chart"></div>
    <div class="demo-log" id="gr-out"></div>
    <p class="demo-tip">${T("每条折线是一次独立的赛跑：碰到 0 就是追平（橙色）。把 z 从 1 调到 2、3：命中比例每次大约乘以 q/p。再把 q 调到 45%：游走几乎不再往上漂，追平变得常见。", "Each line is one independent race; touching 0 means Mallory caught up (orange). Raise z from 1 to 2 to 3: the hit rate multiplies by about q/p each time. Then set q to 45%: the upward drift almost vanishes and catching up becomes common.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let seed = 3;
  ["#gr-q", "#gr-z"].forEach((s) => $(s).addEventListener("input", run));
  $("#gr-go").addEventListener("click", () => { seed++; run(); });

  function run() {
    const q = +$("#gr-q").value / 100, z = +$("#gr-z").value, p = 1 - q;
    $("#gr-q-v").textContent = `${Math.round(q * 100)}%`;
    $("#gr-z-v").textContent = z;
    const r = rng(seed * 997 + Math.round(q * 100) * 13 + z);
    const series = [];
    let hitsShown = 0;
    for (let i = 0; i < 30; i++) {
      const w = walk(r, q, z, true);
      if (w.hit) hitsShown++;
      series.push({ points: w.pts, cls: w.hit ? 0 : 1 });
    }
    let hits = 0;
    const N = 4000;
    for (let i = 0; i < N; i++) if (walk(r, q, z, false).hit) hits++;
    const theory = Math.pow(q / p, z);
    $("#gr-chart").innerHTML = lineChart({
      series, xmin: 0, xmax: STEPS_SHOWN, ymin: 0, ymax: Math.max(12, z + 10), H: 240, xstep: 10,
      hlines: [{ y: 0, label: T("差距 0：追平", "gap 0: caught up") }],
      xlabel: T("之后的区块数（纵轴：Mallory 落后几个块）", "blocks after the start (y: how far Mallory is behind)"), xfmt: (v) => String(v), yfmt: (v) => String(v),
    });
    $("#gr-out").innerHTML = `<span>${T(`图中 30 条路径里有 <b>${hitsShown}</b> 条在 ${STEPS_SHOWN} 个块内追平。`, `<b>${hitsShown}</b> of the 30 drawn paths caught up within ${STEPS_SHOWN} blocks.`)}</span>
      <span>${T(`${N.toLocaleString()} 次游走中追平的比例：<b>${(100 * hits / N).toFixed(2)}%</b>；公式：`, `Share of ${N.toLocaleString()} walks that caught up: <b>${(100 * hits / N).toFixed(2)}%</b>; formula: `)}${tex(`\\left(\\tfrac{q}{p}\\right)^{z} = \\left(\\tfrac{${q.toFixed(2)}}{${p.toFixed(2)}}\\right)^{${z}} = ${texNum(theory, 3)}`)}</span>`;
    typeset($("#gr-out"));
  }
  run();
}
