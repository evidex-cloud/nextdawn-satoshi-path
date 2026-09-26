// Main demo · fifty-one — the double-spend race, two ways.
// "Odds": whitepaper §11 via attackerSuccess(q, z), compared with gambler's ruin alone, (q/p)^z, and with the exact
//         negative-binomial head start. Includes the paper's table, recomputed live.
// "Race": Monte-Carlo races block by block (seeded). Phase 1: honest miners find z blocks while Mallory mines in
//         secret. Phase 2: Mallory must catch up. Races still undecided after 300 extra blocks are scored with the exact
//         gambler's-ruin tail (q/p)^gap, so the estimate stays unbiased without endless loops.
import { attackerSuccess, catchUpProb, rng } from "./_btc.js";
import { lineChart, seg, onSeg, slider, fmt, tex, typeset, texNum } from "./_viz.js";

// exact version of Satoshi's model: Mallory's head start is negative-binomial, tie counts as success
function exactNB(q, z, tie = true) {
  const p = 1 - q;
  if (q >= p) return 1;
  const r = q / p, extra = tie ? 0 : 1;
  let fail = 0, c = 1; // c = C(k+z-1, k)
  for (let k = 0; k < z + extra; k++) {
    if (k > 0) c *= (k + z - 1) / k;
    const pk = z === 0 ? (k === 0 ? 1 : 0) : c * Math.pow(p, z) * Math.pow(q, k);
    fail += pk * (1 - Math.pow(r, z - k + extra));
  }
  return Math.max(0, 1 - fail);
}
const pctS = (v) => (v >= 0.01 ? (v * 100).toFixed(2) + "%" : v >= 1e-6 ? (v * 100).toPrecision(3) + "%" : v.toExponential(2));

function race(r, q, z, tie) {
  let H = 0, A = 0;
  const seq = [];
  while (H < z) { if (r() < q) { A++; seq.push(1); } else { H++; seq.push(0); } }
  const shipAt = seq.length;
  const won = () => (tie ? A >= H : A > H);
  for (let step = 0; step < 300; step++) {
    if (won()) return { score: 1, ok: true, seq, shipAt };
    if (r() < q) { A++; seq.push(1); } else { H++; seq.push(0); }
  }
  if (won()) return { score: 1, ok: true, seq, shipAt };
  const gap = H - A + (tie ? 0 : 1);
  const tail = q >= 0.5 ? 1 : Math.pow(q / (1 - q), gap);
  return { score: tail, ok: false, open: true, seq, shipAt };
}

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">🏁 ${T("双花赛跑：Mallory 追得上吗？", "The double-spend race: can Mallory catch up?")} <small>${T("白皮书第 11 节 + 逐块模拟", "whitepaper §11 + block-by-block simulation")}</small></div>
    <div class="demo-grid">
      <div class="demo-block">${slider("fo-q", T("Mallory 的算力占比 q", "Mallory's hashrate share q"), 1, 60, 1, 10)}</div>
      <div class="demo-block">${slider("fo-z", T("Bob 等待的确认数 z", "Confirmations Bob waits for, z"), 0, 30, 1, 6)}</div>
    </div>
    ${seg("fo-tab", [["odds", T("📈 概率", "📈 Odds")], ["race", T("🏃 赛跑模拟", "🏃 Race simulator")]], "odds")}
    <div id="fo-odds">
      <div class="kv" id="fo-kv"></div>
      <div id="fo-chart"></div>
      <div class="demo-btns"><button class="demo-btn" id="fo-tbl">📄 ${T("显示 / 隐藏白皮书表格（实时重算）", "Show / hide the whitepaper table (recomputed live)")}</button></div>
      <div id="fo-table"></div>
    </div>
    <div id="fo-race" hidden>
      <label class="demo-check"><input type="checkbox" id="fo-tie" checked> ${T("打平也算 Mallory 赢（白皮书的约定）", "Count a tie as Mallory's win (the whitepaper's convention)")}</label>
      <div class="demo-btns">
        <button class="demo-btn" id="fo-one">▶ ${T("跑一场", "Run one race")}</button>
        <button class="demo-btn" id="fo-many">⏩ ${T("跑 20,000 场", "Run 20,000 races")}</button>
        <span class="demo-meta" id="fo-status"></span>
      </div>
      <div id="fo-strip"></div>
      <div class="demo-log" id="fo-log"><span>${T("点“跑一场”看一场逐块的比赛，或者跑两万场统计成功率。", "Run one race to watch it block by block, or run 20,000 to measure the success rate.")}</span></div>
    </div>
    <p class="demo-tip">${T("把 q 从 10% 慢慢拖到 50%：蓝色的白皮书曲线从陡峭的直线（对数坐标下的指数衰减）变得越来越平，到 50% 时整条贴在 100%。再到“赛跑模拟”里跑两万场：模拟结果贴着“精确（负二项）”那一栏；q 较小时，它比白皮书的泊松近似略高。", "Drag q slowly from 10% to 50%: the whitepaper curve goes from a steep straight line (exponential decay on a log scale) to flatter and flatter, and at 50% it sits at 100%. Then run 20,000 races: the simulation lands on the “exact (negative binomial)” value, which for small q sits slightly above the whitepaper's Poisson approximation.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let tab = "odds", showTable = false, seed = 1;
  onSeg(root, "fo-tab", (v) => { tab = v; $("#fo-odds").hidden = v !== "odds"; $("#fo-race").hidden = v !== "race"; });
  ["#fo-q", "#fo-z"].forEach((s) => $(s).addEventListener("input", () => { labels(); odds(); }));
  $("#fo-tbl").addEventListener("click", () => { showTable = !showTable; drawTable(); });

  const qz = () => [+$("#fo-q").value / 100, +$("#fo-z").value];
  function labels() { const [q, z] = qz(); $("#fo-q-v").textContent = `${Math.round(q * 100)}%`; $("#fo-z-v").textContent = `${z} (${T("约", "≈")} ${z * 10} ${T("分钟", "min")})`; }

  function needed(q, thr) { if (q >= 0.5) return null; let z = 0; while (attackerSuccess(q, z) >= thr && z < 5000) z++; return z; }

  function odds() {
    const [q, z] = qz(), p = 1 - q;
    const sat = attackerSuccess(q, z), ruin = catchUpProb(q, z), nb = exactNB(q, z);
    const n1 = needed(q, 0.01), n01 = needed(q, 0.001);
    $("#fo-kv").innerHTML = `
      <span class="k">${T("白皮书完整公式", "Whitepaper full formula")}</span><span class="v hl">${tex(`P(q{=}${q.toFixed(2)},\\, z{=}${z}) = ${q >= 0.5 ? "1" : texNum(sat, 4)}`)} ${q >= 0.5 ? "" : `(${pctS(sat)})`}</span>
      <span class="k">${T("只算赌徒破产", "Gambler's ruin alone")}</span><span class="v">${tex(`(q/p)^z = ${q >= 0.5 ? "1" : texNum(ruin, 4)}`)} ${q < 0.5 && ruin > 0 ? T(`— 低估了 ${fmt(sat / ruin)} 倍`, `— too low by ${fmt(sat / ruin)}×`) : ""}</span>
      <span class="k">${T("精确（负二项领先量）", "Exact (negative-binomial head start)")}</span><span class="v">${pctS(nb)}</span>
      <span class="k">${T("把风险压到 1% 以下需要", "Confirmations for risk < 1%")}</span><span class="v">${n1 === null ? T("做不到：q ≥ 50%", "impossible: q ≥ 50%") : `${n1} ${T("个确认", "confirmations")}`}</span>
      <span class="k">${T("把风险压到 0.1% 以下需要", "Confirmations for risk < 0.1%")}</span><span class="v">${n01 === null ? T("做不到：q ≥ 50%", "impossible: q ≥ 50%") : `${n01} ${T("个确认", "confirmations")}${n01 > 30 ? T("（超出图表范围）", " (off the chart)") : ""}`}</span>`;
    typeset($("#fo-kv"));
    const floor = 1e-12, zs = Array.from({ length: 31 }, (_, i) => i);
    const series = [
      { points: zs.map((k) => [k, Math.max(floor, attackerSuccess(q, k))]), cls: 0, dots: true, label: T(`白皮书 P，q = ${Math.round(q * 100)}%`, `whitepaper P, q = ${Math.round(q * 100)}%`) },
      { points: zs.map((k) => [k, Math.max(floor, catchUpProb(q, k))]), cls: 1, dashed: true, label: T("只算赌徒破产 (q/p)^z", "gambler's ruin alone (q/p)^z") },
      { points: zs.map((k) => [k, Math.max(floor, exactNB(q, k))]), cls: 2, dashed: true, label: T("精确（负二项）", "exact (negative binomial)") },
    ];
    if (Math.abs(q - 0.1) > 0.005) series.push({ points: zs.map((k) => [k, Math.max(floor, attackerSuccess(0.1, k))]), cls: 4, label: T("参照：q = 10%", "reference: q = 10%") });
    if (Math.abs(q - 0.3) > 0.005) series.push({ points: zs.map((k) => [k, Math.max(floor, attackerSuccess(0.3, k))]), cls: 5, label: T("参照：q = 30%", "reference: q = 30%") });
    $("#fo-chart").innerHTML = lineChart({
      series, xmin: 0, xmax: 30, ymin: floor, ymax: 1.5, logY: true, H: 280, xstep: 5,
      markers: [{ x: z, label: `z = ${z}` }], hlines: [{ y: 0.001, label: "0.1%" }],
      xlabel: T("确认数 z（纵轴：攻击成功概率，对数刻度）", "confirmations z (y: attacker success probability, log scale)"),
      xfmt: (v) => String(v), yfmt: (v) => (v >= 0.01 ? (v * 100).toFixed(0) + "%" : v.toExponential(0)),
    });
    drawTable();
  }

  function drawTable() {
    if (!showTable) { $("#fo-table").innerHTML = ""; return; }
    const a = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], b = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50];
    const rows = a.map((z, i) => `<tr><td>${z}</td><td>${attackerSuccess(0.1, z).toFixed(7)}</td><td>${b[i]}</td><td>${attackerSuccess(0.3, b[i]).toFixed(7)}</td></tr>`).join("");
    $("#fo-table").innerHTML = `<div class="table-wrap"><table><tr><th>z</th><th>q = 0.1</th><th>z</th><th>q = 0.3</th></tr>${rows}</table></div>
      <div class="demo-meta">${T("与白皮书第 11 节印刷的表格逐位一致。", "Identical, digit for digit, to the table printed in the whitepaper's section 11.")}</div>`;
  }

  function drawRace(res, q, z) {
    const show = res.seq.slice(0, 90);
    const cell = (on, color, mark) => `<span style="display:inline-block;width:9px;height:14px;margin:1px;border-radius:2px;background:${on ? color : "var(--surface-2)"};${mark ? "outline:2px solid var(--orange);" : ""}"></span>`;
    const top = show.map((x, i) => cell(x === 0, "var(--green)", i === res.shipAt - 1 && z > 0)).join("");
    const bot = show.map((x) => cell(x === 1, "var(--red)", false)).join("");
    $("#fo-strip").innerHTML = `<div class="demo-meta">${T("上排：诚实区块；下排：Mallory 的秘密区块；橙框：Bob 发货的那一刻", "Top: honest blocks · bottom: Mallory's secret blocks · orange outline: the moment Bob ships")}</div>
      <div style="overflow-x:auto;white-space:nowrap;line-height:0">${top}<br>${bot}</div>${res.seq.length > 90 ? `<div class="demo-meta">${T(`……共 ${res.seq.length} 个块`, `… ${res.seq.length} blocks in total`)}</div>` : ""}`;
  }

  $("#fo-one").addEventListener("click", () => {
    const [q, z] = qz(), tie = $("#fo-tie").checked;
    const r = rng(1000 + seed++);
    const res = race(r, q, z, tie);
    drawRace(res, q, z);
    const k = res.seq.slice(0, res.shipAt).filter((x) => x === 1).length;
    const msg = res.ok
      ? `<span class="bad">${T(`Bob 发货时 Mallory 已秘密挖了 ${k} 个块，在第 ${res.seq.length} 个块时追平，公布私有链。双花成功，Bob 的付款被撤销。`, `When Bob shipped, Mallory had ${k} secret blocks, caught up after ${res.seq.length} blocks in total and published. Double-spend succeeded; Bob's payment is gone.`)}</span>`
      : `<span class="ok">${T(`Bob 发货时 Mallory 已秘密挖了 ${k} 个块，但之后越落越远（300 个块后仍落后 ${res.seq.filter((x) => x === 0).length - res.seq.filter((x) => x === 1).length} 个）。攻击失败，Mallory 白白烧了电。`, `When Bob shipped, Mallory had ${k} secret blocks, but fell further behind (still ${res.seq.filter((x) => x === 0).length - res.seq.filter((x) => x === 1).length} blocks back after 300 more). The attack failed; Mallory burned electricity for nothing.`)}</span>`;
    $("#fo-log").innerHTML = msg;
  });

  $("#fo-many").addEventListener("click", async () => {
    const btn = $("#fo-many"); btn.disabled = true;
    const [q, z] = qz(), tie = $("#fo-tie").checked;
    const r = rng(777 + seed++);
    let sum = 0, wins = 0, n = 0;
    const N = 20000;
    while (n < N && root.isConnected) {
      for (let i = 0; i < 2000; i++, n++) { const res = race(r, q, z, tie); sum += res.score; if (res.ok) wins++; }
      $("#fo-status").textContent = `${n.toLocaleString()}…`;
      await new Promise((res) => setTimeout(res));
    }
    const est = sum / n, se = Math.sqrt(Math.max(est * (1 - est), 1e-12) / n);
    const sat = attackerSuccess(q, z), nb = exactNB(q, z, tie);
    $("#fo-status").textContent = T("完成", "done");
    $("#fo-log").innerHTML = `
      <span>${T(`${n.toLocaleString()} 场模拟：Mallory 成功 <b>${pctS(est)}</b>（± ${pctS(1.96 * se)}，95% 区间）`, `${n.toLocaleString()} simulated races: Mallory succeeded <b>${pctS(est)}</b> (± ${pctS(1.96 * se)}, 95% interval)`)}</span>
      <span>${T(`精确（负二项${tie ? "" : "，须严格领先"}）：${pctS(nb)} · 白皮书泊松近似：${pctS(sat)}`, `exact (negative binomial${tie ? "" : ", strictly ahead"}): ${pctS(nb)} · whitepaper Poisson approximation: ${pctS(sat)}`)}</span>
      <span class="warn">${T(`其中 ${wins.toLocaleString()} 场在模拟中直接追平；其余按赌徒破产公式计入剩余的小概率。`, `${wins.toLocaleString()} races caught up inside the simulation; the rest contribute their small remaining gambler's-ruin chance.`)}</span>`;
    btn.disabled = false;
  });

  labels();
  odds();
}
