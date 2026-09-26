// Inline demo · cheat-sheet-time — how long do z confirmations take? Blocks arrive as a Poisson process with a
// 10-minute mean, so the number of blocks in t minutes is Poisson(λ = t/10) (B.poissonPmf) and the chance of at
// least z blocks is 1 − Σ_{k<z} P(k). Also solves for the wait that gives a 90% / 99% chance.
import * as B from "./_btc.js";
import { slider, tex, typeset, barChart, texNum } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">⏱️ ${T("等 z 个确认要多久？", "How long do z confirmations take?")}</div>
    <div class="demo-grid">
      <div class="demo-block">${slider("ct-t", T("等待时间 t（分钟）", "Waiting time t (minutes)"), 5, 240, 5, 60)}</div>
      <div class="demo-block">${slider("ct-z", T("需要的确认数 z", "Confirmations needed z"), 1, 12, 1, 6)}</div>
    </div>
    <div id="ct-o"></div>
    <p class="demo-tip">${T("把 z 设为 6、t 设为 60：平均正好 60 分钟，但 60 分钟内凑齐 6 块的概率只有约 55%。想有 99% 的把握，要准备等两个多小时。", "Set z = 6 and t = 60: the average is exactly 60 minutes, yet the chance of 6 blocks within 60 minutes is only about 55%. For 99% confidence, be ready to wait over two hours.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const atLeast = (z, t) => { let s = 0; for (let k = 0; k < z; k++) s += B.poissonPmf(k, t / 10); return Math.max(0, 1 - s); };
  const waitFor = (z, p) => { let t = 0; while (atLeast(z, t) < p && t < 2000) t += 1; return t; };

  function run() {
    const t = +$("#ct-t").value, z = +$("#ct-z").value, lam = t / 10;
    $("#ct-t-v").textContent = t; $("#ct-z-v").textContent = z;
    const P = atLeast(z, t), none = Math.exp(-lam);
    const kmax = Math.max(z + 4, Math.ceil(lam + 3 * Math.sqrt(lam) + 2));
    const bars = []; for (let k = 0; k <= kmax; k++) bars.push({ label: String(k), value: B.poissonPmf(k, lam), cls: k >= z ? 0 : 1 });
    $("#ct-o").innerHTML = `${tex(`P(\\ge ${z}\\ \\text{${T("块", "blocks")}}\\ \\text{in}\\ ${t}\\ \\text{min}) = 1 - \\sum_{k=0}^{${z - 1}} \\frac{${texNum(lam)}^{k} e^{-${texNum(lam)}}}{k!} = ${(P * 100).toFixed(1)}\\%`, true)}
      <div class="stat-row">
        <div class="stat"><div class="k">${T(`${t} 分钟内至少 ${z} 块`, `At least ${z} in ${t} min`)}</div><div class="v acc">${(P * 100).toFixed(1)}%</div></div>
        <div class="stat"><div class="k">${T(`${t} 分钟内一块也没有`, `No block at all in ${t} min`)}</div><div class="v">${none < 0.001 ? none.toExponential(1) : (none * 100).toFixed(1) + "%"}</div></div>
        <div class="stat"><div class="k">${T(`${z} 个确认的平均用时`, `Average time for ${z}`)}</div><div class="v">${10 * z} ${T("分", "min")}</div></div>
        <div class="stat"><div class="k">${T("90% / 99% 把握需要", "For 90% / 99% confidence")}</div><div class="v">${waitFor(z, 0.9)} / ${waitFor(z, 0.99)} ${T("分", "min")}</div></div>
      </div>
      ${barChart({ bars, H: 190, yfmt: (v) => (v * 100).toFixed(0) + "%", xlabel: T(`${t} 分钟内出块数 k（橙色 = 满足 ≥ ${z}）`, `blocks k in ${t} min (orange = meets ≥ ${z})`) })}`;
    typeset($("#ct-o"));
  }
  ["#ct-t", "#ct-z"].forEach((s) => $(s).addEventListener("input", run));
  run();
}
