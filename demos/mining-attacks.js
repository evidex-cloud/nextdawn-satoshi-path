// Main demo · mining-attacks — selfish mining (Eyal–Sirer 2013) as a Monte-Carlo state machine.
// Each event = one block found somewhere: the selfish pool with prob. α, honest miners with 1 − α.
// State = private lead; "tie" = the 0′ race where a fraction γ of honest miners builds on the pool's branch.
// We count which blocks end up on the main chain → relative revenue, and compare with the closed form
// R = [α(1−α)²(4α+γ(1−2α)) − α³] / [1 − α(1+(2−α)α)] and the threshold α* = (1−γ)/(3−2γ).
import { rng } from "./_btc.js";
import { lineChart, seg, onSeg, slider, tex, typeset, pct } from "./_viz.js";

export const theory = (a, g) => (a * (1 - a) ** 2 * (4 * a + g * (1 - 2 * a)) - a ** 3) / (1 - a * (1 + (2 - a) * a));
export const threshold = (g) => (1 - g) / (3 - 2 * g);

// one step of the selfish-mining machine; returns a short event code for the step log
function step(S, a, g, r) {
  const pool = r() < a;
  if (S.tie) {
    S.tie = false; S.lead = 0;
    if (pool) { S.pool += 2; return "tie-pool"; }
    if (r() < g) { S.pool += 1; S.hon += 1; return "tie-split"; }
    S.hon += 2; return "tie-hon";
  }
  if (pool) { S.lead++; return "hide"; }
  if (S.lead === 0) { S.hon++; return "honest"; }
  if (S.lead === 1) { S.lead = 0; S.tie = true; return "race"; }
  if (S.lead === 2) { S.lead = 0; S.pool += 2; return "override"; }
  S.lead--; S.pool++; return "release1";
}
export function simulate(a, g, n, seed = 1) {
  const r = rng(seed), S = { lead: 0, tie: false, pool: 0, hon: 0 };
  for (let i = 0; i < n; i++) step(S, a, g, r);
  const main = S.pool + S.hon;
  return { share: S.pool / main, main, stale: 1 - main / n };
}

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">🕵️ ${T("自私挖矿蒙特卡洛模拟", "Selfish-mining Monte Carlo")} <small>${T("Mallory 的矿池 vs 其余诚实矿工", "Mallory's pool vs the honest rest")}</small></div>
    <div class="demo-grid">
      <div class="demo-block">${slider("sm-a", T("Mallory 的算力份额 α", "Mallory's hashrate share α"), 1, 49, 1, 35)}</div>
      <div class="demo-block">${slider("sm-g", T("平局时帮 Mallory 的诚实算力 γ", "Honest hashrate siding with Mallory in a tie, γ"), 0, 100, 5, 0)}</div>
    </div>
    <div class="demo-block">
      <div class="demo-label">${T("每次模拟的区块事件数", "Block events per simulation")}</div>
      ${seg("sm-n", [["20000", "20k"], ["200000", "200k"], ["1000000", "1M"]], "200000")}
    </div>
    <div class="demo-btns">
      <button class="demo-btn" id="sm-run">▶ ${T("模拟当前 α", "Simulate this α")}</button>
      <button class="demo-btn" id="sm-sweep">📈 ${T("扫描 α = 5%…45%", "Sweep α = 5%…45%")}</button>
      <button class="demo-btn" id="sm-check">✔ ${T("检验两个已知门槛", "Check the two known thresholds")}</button>
    </div>
    <div class="stat-row" id="sm-stats"></div>
    <div id="sm-formula"></div>
    <div id="sm-chart"></div>
    <div class="demo-block">
      <div class="demo-label">${T("逐块单步：看状态机怎么走", "Step block by block through the state machine")}</div>
      <div class="demo-btns"><button class="demo-btn" id="sm-step">⏭ ${T("下一个区块", "Next block")}</button><button class="demo-btn" id="sm-step10">⏩ ×10</button><button class="demo-btn" id="sm-reset">↺ ${T("重置", "Reset")}</button></div>
      <div class="demo-meta" id="sm-state"></div>
      <div class="demo-log" id="sm-log"></div>
    </div>
    <p class="demo-tip">${T("把 γ 设为 0、α 拉到 33%：模拟点正好落在公平线上。α 低于门槛时藏块是亏的，高于门槛时收益曲线抬头。再把 γ 调到 50%，门槛移到 25%。注意“孤块率”：真实网络里它一旦异常升高，所有人都看得见。", "Set γ = 0 and α = 33%: the simulated point sits right on the fair-share line. Below the threshold hiding blocks loses; above it the revenue curve bends upward. Then set γ = 50% and the threshold moves to 25%. Watch the stale rate: on the real network a jump like that is visible to everyone.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let N = 200000, sweep = [], last = null;
  onSeg(root, "sm-n", (v) => { N = +v; });
  $("#sm-a").addEventListener("input", () => { last = null; draw(); });
  $("#sm-g").addEventListener("input", () => { sweep = []; last = null; draw(); });
  $("#sm-run").addEventListener("click", () => { const a = +$("#sm-a").value / 100, g = +$("#sm-g").value / 100; last = { a, g, ...simulate(a, g, N, 7) }; draw(); });
  $("#sm-sweep").addEventListener("click", () => {
    const g = +$("#sm-g").value / 100;
    sweep = [];
    for (let a = 0.05; a < 0.451; a += 0.05) sweep.push([a, simulate(a, g, Math.min(N, 200000), 11).share]);
    draw();
  });
  $("#sm-check").addEventListener("click", () => {
    const c1 = simulate(1 / 3, 0, 1000000, 3), c2 = simulate(0.25, 0.5, 1000000, 5);
    $("#sm-formula").innerHTML = `<div class="demo-out demo-out-sm">${T("100 万个区块事件：", "1M block events each:")}<br>
      α = 1/3, γ = 0 → ${T("模拟收入份额", "simulated share")} <b>${pct(c1.share, 2)}</b> ${T("（理论 33.33%，等于 α → 恰好是门槛）", "(theory 33.33%, equal to α → exactly the threshold)")}<br>
      α = 1/4, γ = 1/2 → ${T("模拟收入份额", "simulated share")} <b>${pct(c2.share, 2)}</b> ${T("（理论 25.00%，等于 α → 恰好是门槛）", "(theory 25.00%, equal to α → exactly the threshold)")}</div>`;
  });

  function draw() {
    const a = +$("#sm-a").value / 100, g = +$("#sm-g").value / 100;
    $("#sm-a-v").textContent = `${Math.round(a * 100)}%`;
    $("#sm-g-v").textContent = `${Math.round(g * 100)}%`;
    const th = threshold(g), R = theory(a, g), gain = R / a - 1;
    const sim = last && Math.abs(last.a - a) < 1e-9 && Math.abs(last.g - g) < 1e-9 ? last : null;
    $("#sm-stats").innerHTML = `
      <div class="stat"><div class="k">${T("门槛 α*", "Threshold α*")}</div><div class="v acc">${pct(th, 1)}</div><div class="s">(1−γ)/(3−2γ)</div></div>
      <div class="stat"><div class="k">${T("理论收入份额", "Theoretical share")}</div><div class="v ${R > a ? "neg" : "pos"}">${pct(R, 2)}</div><div class="s">${T("诚实挖矿 =", "honest =")} ${pct(a, 0)}</div></div>
      <div class="stat"><div class="k">${T("相对诚实多赚", "Gain vs honest")}</div><div class="v ${gain > 0 ? "neg" : "pos"}">${gain > 0 ? "+" : ""}${pct(gain, 1)}</div><div class="s">${gain > 0 ? T("自私挖矿更划算", "selfish mining pays") : T("诚实更划算", "honesty pays")}</div></div>
      <div class="stat"><div class="k">${T("模拟收入份额", "Simulated share")}</div><div class="v">${sim ? pct(sim.share, 2) : "—"}</div><div class="s">${sim ? `${T("孤块率", "stale rate")} ${pct(sim.stale, 1)} · ${sim.main.toLocaleString("en-US")} ${T("个主链块", "main-chain blocks")}` : T("点“模拟当前 α”", "press “Simulate this α”")}</div></div>`;
    $("#sm-formula").innerHTML = tex(`R_{\\text{pool}}(${a.toFixed(2)},\\,${g.toFixed(2)}) = \\frac{\\alpha(1-\\alpha)^2(4\\alpha+\\gamma(1-2\\alpha))-\\alpha^3}{1-\\alpha(1+(2-\\alpha)\\alpha)} = ${(R * 100).toFixed(2)}\\% \\quad ${R > a ? ">" : "\\le"} \\quad \\alpha = ${(a * 100).toFixed(0)}\\%`, true);
    typeset($("#sm-formula"));
    const series = [
      { f: (x) => Math.max(0, theory(x, g)), cls: 0, label: T("理论：自私挖矿的收入份额", "Theory: selfish-mining share") },
      { f: (x) => x, cls: 2, dashed: true, label: T("公平线：诚实挖矿 = α", "Fair line: honest = α") },
    ];
    if (sweep.length) series.push({ points: sweep, cls: 1, dotsOnly: true, r: 4, label: T("蒙特卡洛扫描", "Monte-Carlo sweep") });
    if (sim) series.push({ points: [[a, sim.share]], cls: 3, dotsOnly: true, r: 6, label: T("本次模拟", "this run") });
    $("#sm-chart").innerHTML = lineChart({
      series, xmin: 0, xmax: 0.5, ymin: 0, ymax: 0.8, H: 250, samples: 100,
      markers: [{ x: th, label: `α* = ${pct(th, 1)}` }],
      xfmt: (v) => pct(v, 0), yfmt: (v) => pct(v, 0),
      xlabel: T("算力份额 α（纵轴：主链区块中 Mallory 的占比）", "hashrate share α (y: Mallory's share of main-chain blocks)"),
    });
  }

  // step-by-step mode
  let S, r, log;
  const reset = () => { S = { lead: 0, tie: false, pool: 0, hon: 0 }; r = rng(2026); log = []; showStep(); };
  const TXT = {
    hide: T("Mallory 挖到块，藏起来", "Mallory finds a block and hides it"),
    honest: T("诚实矿工挖到块，上链", "Honest miners find a block; it joins the chain"),
    race: T("诚实矿工追平 → Mallory 放出私块，平局竞赛", "Honest miners catch up → Mallory releases, tie race"),
    override: T("诚实矿工挖到块 → Mallory 放出 2 块，对方作废", "Honest block found → Mallory releases 2, theirs is orphaned"),
    release1: T("诚实矿工挖到块 → Mallory 放出 1 块，仍然领先", "Honest block found → Mallory releases 1, still ahead"),
    "tie-pool": T("平局中 Mallory 再挖一块，赢得 2 块", "In the tie Mallory finds another: wins 2"),
    "tie-split": T("平局中诚实矿工接在 Mallory 分支后：各得 1 块", "In the tie honest miners build on Mallory's branch: 1 each"),
    "tie-hon": T("平局中诚实分支胜出：诚实方得 2 块", "In the tie the honest branch wins: honest get 2"),
  };
  function showStep() {
    const st = S.tie ? "0′" : String(S.lead);
    const main = S.pool + S.hon;
    $("#sm-state").innerHTML = T(`状态：<b>${st}</b> · 已定案主链块：Mallory ${S.pool}，诚实 ${S.hon}${main ? `（Mallory 占 ${pct(S.pool / main, 0)}）` : ""}`, `State: <b>${st}</b> · settled main-chain blocks: Mallory ${S.pool}, honest ${S.hon}${main ? ` (Mallory ${pct(S.pool / main, 0)})` : ""}`);
    $("#sm-log").innerHTML = log.slice(-8).map((l) => `<div class="${l.startsWith("hide") || l.includes("pool") || l === "override" || l === "release1" ? "warn" : "ok"}">${TXT[l]}</div>`).join("");
  }
  const doStep = (k) => { const a = +$("#sm-a").value / 100, g = +$("#sm-g").value / 100; for (let i = 0; i < k; i++) log.push(step(S, a, g, r)); showStep(); };
  $("#sm-step").addEventListener("click", () => doStep(1));
  $("#sm-step10").addEventListener("click", () => doStep(10));
  $("#sm-reset").addEventListener("click", reset);
  reset();
  draw();
}
