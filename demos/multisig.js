// Main demo · multisig — how likely is each custody scheme to LOSE the coins (too few keys left) or to be ROBBED
// (an attacker gathers m keys)? Binomial model with independent keys, plus a "same building" switch that adds a
// common-mode disaster, showing why independence (separate places) matters as much as the numbers m and n.
import { lineChart, slider, tex, typeset, pct } from "./_viz.js";

export const binom = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i; return r; };
// coins are lost when more than n−m keys are gone
export const pLose = (m, n, p) => { let s = 0; for (let k = n - m + 1; k <= n; k++) s += binom(n, k) * p ** k * (1 - p) ** (n - k); return s; };
// coins are stolen when an attacker gets at least m keys
export const pTheft = (m, n, q) => { let s = 0; for (let k = m; k <= n; k++) s += binom(n, k) * q ** k * (1 - q) ** (n - k); return s; };

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const SCHEMES = [
    { m: 1, n: 1, name: T("单签 1-of-1", "Single-sig 1-of-1"), cls: 2 },
    { m: 1, n: 2, name: T("1-of-2（助记词抄两份）", "1-of-2 (seed copied twice)"), cls: 3 },
    { m: 2, n: 2, name: "2-of-2", cls: 4 },
    { m: 2, n: 3, name: "2-of-3", cls: 0 },
    { m: 3, n: 5, name: "3-of-5", cls: 1 },
  ];
  root.innerHTML = `<div class="demo">
    <div class="demo-head">🗝️ ${T("托管方案的失败概率", "How custody schemes fail")} <small>${T("丢失 vs 被盗", "loss vs theft")}</small></div>
    <div class="demo-grid">
      <div class="demo-block">${slider("ms-p", T("每把钥匙在这段时间里丢失/损毁的概率 p", "Chance each key is lost or destroyed in the period, p"), 0, 30, 0.5, 5)}</div>
      <div class="demo-block">${slider("ms-q", T("每把钥匙被攻击者拿到的概率 q", "Chance an attacker obtains each key, q"), 0, 20, 0.5, 2)}</div>
    </div>
    <div class="demo-grid">
      <div class="demo-block">${slider("ms-m", T("自定义 m（需要几把）", "Custom m (keys needed)"), 1, 7, 1, 2)}${slider("ms-n", T("自定义 n（一共几把）", "Custom n (keys in total)"), 1, 7, 1, 4)}</div>
      <div class="demo-block">
        <label class="demo-check"><input type="checkbox" id="ms-same"> ${T("所有钥匙放在同一栋房子里", "All keys kept in the same house")}</label>
        ${slider("ms-f", T("那栋房子遭火灾/水灾的概率 f", "Chance that house burns or floods, f"), 0, 10, 0.5, 2)}
      </div>
    </div>
    <div id="ms-table"></div>
    <div id="ms-formula"></div>
    <div id="ms-chart"></div>
    <p class="demo-tip">${T("默认 p = 5%、q = 2%：单签的丢失和被盗风险分别是 5% 和 2%，2-of-3 把两者都压到 1% 以下。再勾上“同一栋房子”：一场火就能烧掉全部钥匙，多签的丢失优势几乎归零——独立存放和门限数字一样重要。", "At the defaults p = 5% and q = 2%, single-sig carries a 5% loss risk and a 2% theft risk, while 2-of-3 pushes both below 1%. Now tick “same house”: one fire destroys every key and multisig's loss advantage nearly vanishes — keeping keys independent matters as much as the threshold numbers.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  function run() {
    const p = +$("#ms-p").value / 100, q = +$("#ms-q").value / 100, f = +$("#ms-f").value / 100, same = $("#ms-same").checked;
    let m = +$("#ms-m").value, n = +$("#ms-n").value;
    if (m > n) { m = n; $("#ms-m").value = m; }
    $("#ms-p-v").textContent = pct(p); $("#ms-q-v").textContent = pct(q); $("#ms-f-v").textContent = pct(f);
    $("#ms-m-v").textContent = m; $("#ms-n-v").textContent = n;
    const lose = (s, pp = p) => (same ? f + (1 - f) * pLose(s.m, s.n, pp) : pLose(s.m, s.n, pp));
    const rows = [...SCHEMES, { m, n, name: T(`自定义 ${m}-of-${n}`, `Custom ${m}-of-${n}`), cls: 5 }];
    const maxV = Math.max(...rows.map((s) => Math.max(lose(s), pTheft(s.m, s.n, q))), 1e-9);
    const bar = (v, color) => `<div style="height:7px;border-radius:4px;background:var(--${color});width:${Math.max(1, (v / maxV) * 100).toFixed(1)}%"></div>`;
    $("#ms-table").innerHTML = `<div class="table-wrap"><table><tr><th>${T("方案", "Scheme")}</th><th>${T("丢失（剩下不到 m 把）", "Loss (fewer than m keys left)")}</th><th>${T("被盗（攻击者凑齐 m 把）", "Theft (attacker gathers m keys)")}</th></tr>` +
      rows.map((s) => { const L = lose(s), Th = pTheft(s.m, s.n, q); return `<tr><td><b>${s.name}</b></td><td>${pct(L, 3)}${bar(L, "red")}</td><td>${pct(Th, 3)}${bar(Th, "orange")}</td></tr>`; }).join("") + `</table></div>`;
    const Lc = pLose(m, n, p);
    $("#ms-formula").innerHTML = tex(`P(\\text{${en ? "lose" : "丢失"}}) = \\sum_{k=${n - m + 1}}^{${n}} \\binom{${n}}{k} p^k (1-p)^{${n}-k} = ${(Lc * 100).toFixed(4)}\\%`, true) +
      tex(`P(\\text{${en ? "theft" : "被盗"}}) = \\sum_{k=${m}}^{${n}} \\binom{${n}}{k} q^k (1-q)^{${n}-k} = ${(pTheft(m, n, q) * 100).toFixed(4)}\\%`, true) +
      (same ? `<div class="demo-meta">${T(`勾选“同一栋房子”后，表中丢失概率 = f + (1 − f) × 上式：一场灾难同时带走所有钥匙，独立性假设不再成立。`, `With “same house” ticked, the table's loss column is f + (1 − f) × the formula above: one disaster takes every key at once, so the independence assumption breaks.`)}</div>` : "");
    typeset($("#ms-formula"));
    $("#ms-chart").innerHTML = lineChart({
      series: SCHEMES.filter((s) => s.n > 1 || s.m === 1).map((s) => ({ f: (x) => lose(s, x / 100), cls: s.cls, label: s.name })),
      xmin: 0.5, xmax: 30, logY: true, ymin: 1e-6, ymax: 1, H: 240, samples: 90,
      markers: [{ x: p * 100, label: `p = ${pct(p)}` }],
      xlabel: T("每把钥匙丢失的概率 p（%）；纵轴：丢币概率（对数刻度）", "Chance each key is lost, p (%); y: chance of losing the coins (log scale)"),
      xfmt: (v) => v + "%", yfmt: (v) => (v >= 0.01 ? pct(v, 0) : v.toExponential(0)),
    });
  }
  ["#ms-p", "#ms-q", "#ms-m", "#ms-n", "#ms-f"].forEach((s) => $(s).addEventListener("input", run));
  $("#ms-same").addEventListener("change", run);
  run();
}
