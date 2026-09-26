// Inline demo · custody-reserves — what a proof-of-reserves snapshot shows versus the true position.
// Reported ratio R = A / L_tree; true ratio = (A − borrowed) / (L_tree + L_omitted). Each customer can only check their own leaf.
import { slider, tex, typeset } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">🧾 ${T("储备证明：报告里的数字 vs 真实情况", "Proof of reserves: the report vs reality")}</div>
    <div class="demo-grid">
      <div class="demo-block">${slider("pr-a", T("签名证明控制的链上资产 A（千 BTC）", "On-chain assets proven by signature, A (k BTC)"), 10, 200, 5, 100)}</div>
      <div class="demo-block">${slider("pr-l", T("放进默克尔求和树的负债（千 BTC）", "Liabilities put in the Merkle sum tree (k BTC)"), 10, 200, 5, 95)}</div>
      <div class="demo-block">${slider("pr-b", T("快照前临时借来的资产（千 BTC）", "Assets borrowed just for the snapshot (k BTC)"), 0, 100, 5, 20)}</div>
      <div class="demo-block">${slider("pr-o", T("没放进树里的负债（千 BTC）", "Liabilities left out of the tree (k BTC)"), 0, 100, 5, 25)}</div>
    </div>
    <div id="pr-out"></div>
    <div class="stat-row" id="pr-stats"></div>
    <p class="demo-tip">${T("前两个滑块是报告能看到的，后两个是报告看不到的。把“借来的”和“漏掉的”都拉到 0，两个比率才一致；只要有一个不为 0，一份 R > 1 的漂亮报告就可能掩盖一个真实的窟窿。", "The first two sliders are what the report shows; the last two are what it can't show. Only when “borrowed” and “left out” are both 0 do the two ratios agree; if either is not, a pretty report with R > 1 can hide a real hole.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  function run() {
    const A = +$("#pr-a").value, L = +$("#pr-l").value, b = Math.min(+$("#pr-b").value, A), o = +$("#pr-o").value;
    for (const [id, v] of [["pr-a", A], ["pr-l", L], ["pr-b", b], ["pr-o", o]]) $(`#${id}-v`).textContent = `${v}k BTC`;
    const R = A / L, Rt = (A - b) / (L + o);
    $("#pr-out").innerHTML = tex(`R_{\\text{${T("报告", "report")}}} = \\frac{A}{L} = \\frac{${A}}{${L}} = ${R.toFixed(2)} \\qquad R_{\\text{${T("真实", "true")}}} = \\frac{A - ${b}}{L + ${o}} = ${Rt.toFixed(2)}`, true);
    typeset($("#pr-out"));
    const bar = (v, cls) => `<div class="demo-bar"><span style="width:${Math.min(100, v * 50)}%;background:var(--${cls})"></span></div>`;
    $("#pr-stats").innerHTML = `
      <div class="stat"><div class="k">${T("报告里的覆盖率", "Reported coverage")}</div><div class="v ${R >= 1 ? "pos" : "neg"}">${R.toFixed(2)}</div>${bar(R, R >= 1 ? "green" : "red")}</div>
      <div class="stat"><div class="k">${T("真实覆盖率", "True coverage")}</div><div class="v ${Rt >= 1 ? "pos" : "neg"}">${Rt.toFixed(2)}</div>${bar(Rt, Rt >= 1 ? "green" : "red")}</div>
      <div class="stat"><div class="k">${T("你查自己的余额", "You check your own balance")}</div><div class="v pos">✓ ${T("在树里", "in the tree")}</div><div class="s">${o > 0 ? T(`但另有 ${o}k BTC 的客户不在树里，你看不到`, `but ${o}k BTC of other customers aren't, and you can't see that`) : T("所有客户都在树里", "every customer is in the tree")}</div></div>`;
  }
  root.querySelectorAll("input").forEach((el) => el.addEventListener("input", run));
  run();
}
