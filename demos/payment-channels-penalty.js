// Inline demo · payment-channels-penalty — is cheating worth it?
// E[gain] = (1 − p)·Δ − p·a_new, with Δ = a_old − a_new. Break-even p* = Δ / (Δ + a_new).
// Capacity 500,000 sats, reserve 5,000 (1 %), as in the lesson.
import { lineChart, slider, tex, typeset, fmt } from "./_viz.js";

const CAP = 500000, RESERVE = 5000;

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">⚖️ ${T("作弊的期望账", "The expected value of cheating")} <small>${T("容量 500,000 聪，储备金 5,000 聪", "capacity 500,000 sats, reserve 5,000 sats")}</small></div>
    <div class="demo-grid">
      <div class="demo-block">${slider("pp-new", T("作弊方在最新状态的余额 a_new", "Cheater's balance in the latest state, a_new"), RESERVE, CAP, 5000, 405000)}</div>
      <div class="demo-block">${slider("pp-old", T("作弊方手里最有利的旧状态余额 a_old", "Their best old state's balance, a_old"), RESERVE, CAP, 5000, 500000)}</div>
    </div>
    <div class="demo-block">${slider("pp-p", T("对方（或瞭望塔）在延迟期内发现的概率 p", "Chance the other side (or a tower) notices within the delay, p"), 0, 100, 1, 50)}</div>
    <div id="pp-formula"></div>
    <div class="stat-row" id="pp-stats"></div>
    <div id="pp-chart"></div>
    <p class="demo-tip">${T("把 a_new 拖到 5,000（钱快花光了）：门槛 p* 冲到 99%，只要有一点点漏看的可能，作弊就有利可图。这就是为什么余额很少的一方最需要瞭望塔，也是储备金存在的原因。", "Drag a_new down to 5,000 (almost spent out): the threshold p* shoots to 99%, so any small chance of being missed makes cheating profitable. That's why the side facing a nearly drained counterparty needs a watchtower most, and why the reserve exists.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  ["#pp-new", "#pp-old", "#pp-p"].forEach((s) => $(s).addEventListener("input", run));

  function run() {
    let aNew = +$("#pp-new").value, aOld = +$("#pp-old").value;
    if (aOld < aNew) { aOld = aNew; $("#pp-old").value = aOld; }
    const p = +$("#pp-p").value / 100;
    const D = aOld - aNew;
    const ev = (1 - p) * D - p * aNew;
    const pStar = D + aNew > 0 ? D / (D + aNew) : 0;
    $("#pp-new-v").textContent = aNew.toLocaleString("en-US");
    $("#pp-old-v").textContent = aOld.toLocaleString("en-US");
    $("#pp-p-v").textContent = `${Math.round(p * 100)}%`;
    const n = (v) => Math.round(v).toLocaleString("en-US").replace(/,/g, "{,}");
    $("#pp-formula").innerHTML = tex(`\\mathbb{E} = (1-${p.toFixed(2)}) \\times ${n(D)} - ${p.toFixed(2)} \\times ${n(aNew)} = ${n(ev)}\\ \\text{sat}`, true);
    typeset($("#pp-formula"));
    $("#pp-stats").innerHTML = `
      <div class="stat"><div class="k">${T("侥幸成功多拿 Δ", "Extra if it works, Δ")}</div><div class="v">${D.toLocaleString("en-US")}</div><div class="s">${T("聪", "sats")}</div></div>
      <div class="stat"><div class="k">${T("被抓损失 a_new", "Loss if caught, a_new")}</div><div class="v neg">${aNew.toLocaleString("en-US")}</div><div class="s">${T("聪", "sats")}</div></div>
      <div class="stat"><div class="k">${T("盈亏平衡概率 p*", "Break-even p*")}</div><div class="v acc">${(pStar * 100).toFixed(1)}%</div></div>
      <div class="stat"><div class="k">${T("期望收益", "Expected gain")}</div><div class="v ${ev > 0 ? "neg" : "pos"}">${ev > 0 ? "+" : ""}${Math.round(ev).toLocaleString("en-US")}</div><div class="s">${ev > 0 ? T("作弊有利可图 ✗", "cheating pays ✗") : T("作弊亏本 ✓", "cheating loses ✓")}</div></div>`;
    $("#pp-chart").innerHTML = lineChart({
      series: [{ f: (x) => (1 - x) * D - x * aNew, cls: 3, label: T("作弊的期望收益（聪）", "Expected gain from cheating (sats)") }],
      xmin: 0, xmax: 1, H: 220, markers: [{ x: pStar, label: `p* = ${(pStar * 100).toFixed(0)}%` }, { x: p, label: "p" }],
      hlines: [{ y: 0, label: T("不赚不赔", "break-even") }],
      xlabel: T("被发现的概率 p", "Probability of being caught, p"), xfmt: (v) => `${Math.round(v * 100)}%`, yfmt: (v) => fmt(v),
    });
  }
  run();
}
