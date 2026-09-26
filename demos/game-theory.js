// Main demo · game-theory — the attacker's income statement.
// E[attack] = P·V − C  with  P = attackerSuccess(q, z) (whitepaper §11), V = double-spend + n·R, C = P·δ·W
// versus E[honest] = q·n·R over the same n = z + 1 blocks. Chart: break-even payment size V* for each z.
import { attackerSuccess } from "./_btc.js";
import { lineChart, seg, onSeg, slider, tex, typeset, fmt, texNum } from "./_viz.js";

const R = 3.125 + 0.022; // BTC per block, Sept 2026 (subsidy + typical fees)

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const PRESETS = {
    carol: { q: 10, z: 6, v: 3, w: 5000, d: 20 },
    mallory: { q: 30, z: 6, v: 3, w: 10000, d: 20 },
    major: { q: 51, z: 6, v: 3, w: 10000, d: 30 },
    renter: { q: 30, z: 6, v: 3, w: 0, d: 30 },
  };
  root.innerHTML = `<div class="demo">
    <div class="demo-head">⚖️ ${T("攻击者的收支表", "The attacker's income statement")} <small>${T("攻击 vs 诚实，同样 n = z + 1 个区块", "attack vs honest over the same n = z + 1 blocks")}</small></div>
    <div class="demo-block">
      <div class="demo-label">${T("预设角色", "Preset")}</div>
      ${seg("who", [["carol", T("Carol · 10%", "Carol · 10%")], ["mallory", T("Mallory · 30%", "Mallory · 30%")], ["major", T("多数攻击者 · 51%", "Majority · 51%")], ["renter", T("租算力 · 无本钱", "Renter · no stake")]], "mallory")}
    </div>
    <div class="demo-grid">
      <div class="demo-block">${slider("gt-q", T("攻击者算力份额 q", "Attacker hashrate share q"), 1, 60, 1, 30)}</div>
      <div class="demo-block">${slider("gt-z", T("商家等待的确认数 z", "Confirmations the merchant waits, z"), 0, 12, 1, 6)}</div>
      <div class="demo-block">${slider("gt-v", T("想撤销的付款金额", "Payment to reverse"), 0, 5, 0.05, 3)}</div>
      <div class="demo-block">${slider("gt-w", T("攻击者押在比特币上的本钱 W（BTC 等值）", "Attacker's stake W (BTC equivalent)"), 0, 100000, 500, 10000)}</div>
      <div class="demo-block">${slider("gt-d", T("攻击成功后币价下跌 δ", "Price drop after a successful attack, δ"), 0, 60, 1, 20)}</div>
      <div class="demo-block"><div class="demo-meta">${T(`每块收入 R ≈ ${R} BTC（3.125 补贴 + 约 0.022 手续费，2026 年 9 月）`, `Income per block R ≈ ${R} BTC (3.125 subsidy + ~0.022 fees, Sept 2026)`)}</div></div>
    </div>
    <div class="stat-row" id="gt-stats"></div>
    <div id="gt-formula"></div>
    <div id="gt-chart"></div>
    <p class="demo-tip">${T("先选 Mallory：不算本钱时攻击是诚实收入的 20 倍，算上 1 万 BTC 本钱和 20% 跌幅就变成亏损。再切到“租算力 · 无本钱”，看回路断开后要多少确认才安全。图里曲线以上的付款金额，攻击就划算。", "Start with Mallory: without the stake, attacking beats honesty 20-fold; with a 10,000 BTC stake and a 20% price drop it turns into a loss. Then switch to “Renter · no stake” to see how many confirmations you need once the loop is broken. Any payment above the curve makes the attack pay.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const set = (p) => { $("#gt-q").value = p.q; $("#gt-z").value = p.z; $("#gt-v").value = p.v; $("#gt-w").value = p.w; $("#gt-d").value = p.d; run(); };
  onSeg(root, "who", (v) => set(PRESETS[v]));
  ["#gt-q", "#gt-z", "#gt-v", "#gt-w", "#gt-d"].forEach((s) => $(s).addEventListener("input", run));

  const calc = (q, z, Vds, W, d) => {
    const P = attackerSuccess(q, z), n = z + 1;
    const V = Vds + n * R, C = P * d * W;
    return { P, n, V, C, att: P * V - C, hon: q * n * R };
  };

  function run() {
    const q = +$("#gt-q").value / 100, z = +$("#gt-z").value, Vds = Math.round(10 ** +$("#gt-v").value), W = +$("#gt-w").value, d = +$("#gt-d").value / 100;
    $("#gt-q-v").textContent = `${Math.round(q * 100)}%`;
    $("#gt-z-v").textContent = z;
    $("#gt-v-v").textContent = `${Vds.toLocaleString("en-US")} BTC`;
    $("#gt-w-v").textContent = `${W.toLocaleString("en-US")} BTC`;
    $("#gt-d-v").textContent = `${Math.round(d * 100)}%`;
    const r = calc(q, z, Vds, W, d);
    const pays = r.att > r.hon;
    $("#gt-stats").innerHTML = `
      <div class="stat"><div class="k">${T("成功概率 P", "Success chance P")}</div><div class="v">${r.P >= 0.9999 ? "100%" : r.P < 0.0001 ? r.P.toExponential(2) : (r.P * 100).toFixed(2) + "%"}</div><div class="s">${q >= 0.5 ? T("多数算力：必然追上", "majority: always catches up") : T("白皮书 §11 公式", "whitepaper §11 formula")}</div></div>
      <div class="stat"><div class="k">${T("攻击期望 P·V − C", "Attack E = P·V − C")}</div><div class="v ${r.att >= 0 ? "" : "neg"}">${fmt(r.att)} BTC</div><div class="s">${T("其中贬值损失", "incl. stake loss")} ${fmt(r.C)} BTC</div></div>
      <div class="stat"><div class="k">${T("诚实期望 q·n·R", "Honest E = q·n·R")}</div><div class="v">${fmt(r.hon)} BTC</div><div class="s">n = ${r.n} ${T("个区块", "blocks")}</div></div>
      <div class="stat"><div class="k">${T("结论", "Verdict")}</div><div class="v ${pays ? "neg" : "pos"}">${pays ? T("攻击更划算", "attack pays") : T("诚实更划算", "honesty pays")}</div><div class="s">${T("差额", "difference")} ${fmt(r.att - r.hon)} BTC</div></div>`;
    $("#gt-formula").innerHTML = tex(`\\underbrace{${texNum(r.P)} \\times ${fmt(r.V)}}_{P\\cdot V} - \\underbrace{${fmt(r.C)}}_{C} = ${fmt(r.att)} \\;${pays ? ">" : "\\le"}\\; ${fmt(r.hon)} = \\underbrace{${q.toFixed(2)} \\times ${r.n} \\times ${R}}_{q \\cdot n \\cdot R}`, true);
    typeset($("#gt-formula"));
    // break-even payment V*(z): P(V* + nR) − PδW = q n R  →  V* = qnR/P + δW − nR
    const pts = [];
    for (let k = 0; k <= 12; k++) {
      const P = attackerSuccess(q, k), n = k + 1;
      if (P <= 0) continue;
      const Vs = (q * n * R) / P + d * W - n * R;
      pts.push([k, Math.max(Vs, 0.5)]);
    }
    $("#gt-chart").innerHTML = lineChart({
      series: [{ points: pts, cls: 0, label: T("攻击刚好不亏的付款金额 V*（BTC）", "Break-even payment V* (BTC)"), dots: true }],
      hlines: [{ y: Vds, label: T(`当前付款 ${fmt(Vds)} BTC`, `this payment ${fmt(Vds)} BTC`) }],
      markers: [{ x: z, label: `z = ${z}` }],
      xmin: 0, xmax: 12, logY: true, ymin: 0.5, H: 240, xstep: 2, xfmt: (v) => String(v), yfmt: (v) => fmt(v),
      xlabel: T("确认数 z（纵轴对数刻度：高于曲线的付款值得攻击）", "confirmations z (log y-axis: payments above the curve are worth attacking)"),
    });
  }
  run();
}
