// Inline demo · game-theory-matrix — a 2×2 game between two big pools (Carol 30%, Pool B 25%).
// Honest/honest: each earns its share of 144 blocks/day. A lone attacker (< 50%) fails and earns 0 that day.
// Both attack (55% > 50%): after the next retarget their chain holds all 144 blocks/day, plus any loot V,
// but the price falls by δ, which also hits each pool's stake W (years of its own revenue).
import { slider, fmt } from "./_viz.js";

const R = 3.147, DAY = 144;

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const a = 0.30, b = 0.25;
  root.innerHTML = `<div class="demo">
    <div class="demo-head">🧮 ${T("两个矿池的博弈", "A game between two pools")} <small>${T("Carol 30% · 矿池 B 25% · 单位：BTC/天", "Carol 30% · Pool B 25% · units: BTC per day")}</small></div>
    <div class="demo-grid-3">
      <div class="demo-block">${slider("gm-v", T("每天可分的双花赃款 V", "Double-spend loot per day, V"), 0, 5000, 50, 0)}</div>
      <div class="demo-block">${slider("gm-d", T("合谋被发现后币价下跌 δ", "Price drop once collusion is seen, δ"), 0, 60, 1, 30)}</div>
      <div class="demo-block">${slider("gm-w", T("本钱 W = 几年的自身收入", "Stake W = years of own revenue"), 0, 3, 0.1, 1)}</div>
    </div>
    <div class="table-wrap"><table id="gm-table"></table></div>
    <div class="demo-meta" id="gm-eq"></div>
    <p class="demo-tip">${T("先看默认值：只有“都诚实”是均衡。把本钱拉到 0（租来的算力），“都攻击”也会变成均衡——即使赃款 V = 0，因为多数联盟可以孤立别人的区块、独占出块奖励。再把 δ 拉高，看看币价下跌怎样把它压回去。", "Start with the defaults: only “both honest” is an equilibrium. Drag the stake to 0 (rented hashrate) and “both attack” becomes an equilibrium too — even with V = 0, because a majority coalition can orphan everyone else's blocks and keep all the rewards. Then raise δ and watch the price drop push it back out.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  ["#gm-v", "#gm-d", "#gm-w"].forEach((s) => $(s).addEventListener("input", run));

  function payoffs(V, d, yrs) {
    const incA = a * DAY * R, incB = b * DAY * R;
    const WA = yrs * 365 * incA, WB = yrs * 365 * incB;
    const coal = (x) => (x / (a + b)) * (DAY * R * (1 - d) + V);
    return {
      HH: [incA, incB],
      AH: [0, incB],          // Carol attacks alone: the secret fork loses
      HA: [incA, 0],          // Pool B attacks alone
      AA: [coal(a) - d * WA, coal(b) - d * WB],
    };
  }

  function run() {
    const V = +$("#gm-v").value, d = +$("#gm-d").value / 100, yrs = +$("#gm-w").value;
    $("#gm-v-v").textContent = `${V.toLocaleString("en-US")} BTC`;
    $("#gm-d-v").textContent = `${Math.round(d * 100)}%`;
    $("#gm-w-v").textContent = `${yrs.toFixed(1)} ${T("年", "yr")}`;
    const P = payoffs(V, d, yrs);
    // best responses: Carol picks the row, Pool B the column
    const brA = { H: P.HH[0] >= P.AH[0] ? "H" : "A", A: P.HA[0] >= P.AA[0] ? "H" : "A" }; // given B's column
    const brB = { H: P.HH[1] >= P.HA[1] ? "H" : "A", A: P.AH[1] >= P.AA[1] ? "H" : "A" }; // given Carol's row
    const cell = (r, c) => {
      const p = P[r + c];
      const aBest = brA[c] === r, bBest = brB[r] === c, ne = aBest && bBest;
      const style = ne ? "background:var(--green-soft);outline:2px solid var(--green)" : "";
      return `<td style="${style}"><div>Carol: <b>${fmt(p[0])}</b>${aBest ? " ★" : ""}</div><div>${T("矿池 B", "Pool B")}: <b>${fmt(p[1])}</b>${bBest ? " ☆" : ""}</div>${ne ? `<span class="tag ok">${T("纳什均衡", "Nash equilibrium")}</span>` : ""}</td>`;
    };
    const lbl = { H: T("诚实", "Honest"), A: T("攻击", "Attack") };
    $("#gm-table").innerHTML = `<tr><th>${T("Carol ↓ · 矿池 B →", "Carol ↓ · Pool B →")}</th><th>${lbl.H}</th><th>${lbl.A}</th></tr>
      <tr><th>${lbl.H}</th>${cell("H", "H")}${cell("H", "A")}</tr>
      <tr><th>${lbl.A}</th>${cell("A", "H")}${cell("A", "A")}</tr>`;
    const eqs = [["H", "H"], ["H", "A"], ["A", "H"], ["A", "A"]].filter(([r, c]) => brA[c] === r && brB[r] === c).map(([r, c]) => `${lbl[r]} / ${lbl[c]}`);
    $("#gm-eq").innerHTML = T(`★ = Carol 的最优反应，☆ = 矿池 B 的最优反应。均衡：<b>${eqs.join("；") || "无（纯策略）"}</b>。${eqs.length > 1 ? "有两个均衡：结局取决于大家预期别人怎么做，这就是谢林点的作用。" : ""}`,
      `★ = Carol's best response, ☆ = Pool B's best response. Equilibria: <b>${eqs.join("; ") || "none (pure strategies)"}</b>. ${eqs.length > 1 ? "Two equilibria: the outcome depends on what each expects the other to do — which is where Schelling points come in." : ""}`);
  }
  run();
}
