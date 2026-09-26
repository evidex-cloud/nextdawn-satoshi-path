// Main demo · fiat — purchasing-power and real-return simulator.
// Cash loses value as P0/(1+π)^t; a savings account earns i, taxed at τ, so its real value is P0·((1+i(1−τ))/(1+π))^t.
// Shows the exact halving time vs the rule of 72 and the exact vs approximate real return.
import { lineChart, seg, onSeg, slider, tex, typeset, texNum } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const P0 = 10000;

  root.innerHTML = `<div class="demo">
    <div class="demo-head">📉 ${T("购买力与实际收益模拟器", "Purchasing-power and real-return simulator")} <small>${T("起点：今天的 10,000", "start: 10,000 in today's money")}</small></div>
    <div class="demo-block">
      <div class="demo-label">${T("通胀情景", "Inflation scenario")}</div>
      ${seg("fpre", [["2", T("2% 目标", "2% target")], ["4", T("4%（美国 1971 年以来平均）", "4% (US average since 1971)")], ["7", "7%"], ["25", T("25%（高通胀）", "25% (high inflation)")]], "2")}
    </div>
    <div class="demo-grid">
      <div class="demo-block">${slider("fi-pi", T("年通胀率 π", "Yearly inflation π"), 0, 30, 0.1, 2)}</div>
      <div class="demo-block">${slider("fi-i", T("存款名义利率 i", "Nominal deposit rate i"), 0, 30, 0.1, 1)}</div>
      <div class="demo-block">${slider("fi-tax", T("利息税率 τ", "Tax on interest τ"), 0, 50, 1, 0)}</div>
      <div class="demo-block">${slider("fi-t", T("年数 t", "Years t"), 1, 50, 1, 35)}</div>
    </div>
    <div id="fi-chart"></div>
    <div class="stat-row" id="fi-stats"></div>
    <div id="fi-f"></div>
    <p class="demo-tip">${T("先选“2% 目标”，把利率也设成 2%：存款刚好保值。再把利息税拉到 30%，看实际收益率怎样变成负数。最后试试 25%：72 法则在高通胀下偏差变大。", "Pick “2% target” and set the deposit rate to 2% too: savings just hold their value. Now raise the tax on interest to 30% and watch the real return turn negative. Finally try 25%: the rule of 72 drifts at high inflation.")}</p>
  </div>`;

  const $ = (s) => root.querySelector(s);
  const money = (v) => Math.round(v).toLocaleString("en-US");

  function run() {
    const pi = +$("#fi-pi").value / 100, i = +$("#fi-i").value / 100, tax = +$("#fi-tax").value / 100, t = +$("#fi-t").value;
    $("#fi-pi-v").textContent = (pi * 100).toFixed(1) + "%";
    $("#fi-i-v").textContent = (i * 100).toFixed(1) + "%";
    $("#fi-tax-v").textContent = Math.round(tax * 100) + "%";
    $("#fi-t-v").textContent = t;
    const iNet = i * (1 - tax);
    const cash = (y) => P0 / Math.pow(1 + pi, y);
    const saveReal = (y) => P0 * Math.pow((1 + iNet) / (1 + pi), y);
    const saveNom = (y) => P0 * Math.pow(1 + iNet, y);
    const ymax = Math.max(P0 * 1.05, saveNom(t), saveReal(t));
    $("#fi-chart").innerHTML = lineChart({
      series: [
        { f: saveNom, cls: 2, dashed: true, label: T("存款账户上的数字（名义）", "Number in the savings account (nominal)") },
        { f: saveReal, cls: 1, label: T("存款能买到的（按今天价格）", "What the savings buy (today's prices)") },
        { f: cash, cls: 0, area: true, label: T("现金能买到的（按今天价格）", "What cash buys (today's prices)") },
      ],
      hlines: [{ y: P0 / 2, label: T("购买力减半", "half the purchasing power") }],
      xmin: 0, xmax: t, ymin: 0, ymax, H: 240, samples: 100,
      xlabel: T("年", "years"), xfmt: (v) => String(Math.round(v)), yfmt: (v) => money(v),
    });
    const exactHalf = pi > 0 ? Math.log(2) / Math.log(1 + pi) : Infinity;
    const r72 = pi > 0 ? 72 / (pi * 100) : Infinity;
    const rExact = (1 + iNet) / (1 + pi) - 1, rApprox = iNet - pi;
    $("#fi-stats").innerHTML = `
      <div class="stat"><div class="k">${T(`${t} 年后现金的购买力`, `Cash after ${t} years buys`)}</div><div class="v neg">${money(cash(t))}</div><div class="s">${T("起点", "from")} ${money(P0)}</div></div>
      <div class="stat"><div class="k">${T(`${t} 年后存款的购买力`, `Savings after ${t} years buy`)}</div><div class="v ${saveReal(t) >= P0 ? "pos" : "neg"}">${money(saveReal(t))}</div><div class="s">${T("账户显示", "account shows")} ${money(saveNom(t))}</div></div>
      <div class="stat"><div class="k">${T("购买力减半：精确 / 72 法则", "Halving time: exact / rule of 72")}</div><div class="v">${isFinite(exactHalf) ? exactHalf.toFixed(1) : "∞"} / ${isFinite(r72) ? r72.toFixed(1) : "∞"}</div><div class="s">${T("年", "years")}</div></div>
      <div class="stat"><div class="k">${T("实际收益率（税后）", "Real return (after tax)")}</div><div class="v ${rExact >= 0 ? "pos" : "neg"}">${(rExact * 100).toFixed(2)}%</div><div class="s">${T("近似 i(1−τ) − π =", "approx. i(1−τ) − π =")} ${(rApprox * 100).toFixed(2)}%</div></div>`;
    $("#fi-f").innerHTML =
      tex(`P_{${t}} = \\frac{${money(P0).replace(/,/g, "{,}")}}{(1+${texNum(pi, 3)})^{${t}}} \\approx ${money(cash(t)).replace(/,/g, "{,}")}`, true) +
      tex(`r = \\frac{1 + ${texNum(iNet, 3)}}{1 + ${texNum(pi, 3)}} - 1 \\approx ${texNum(rExact * 100, 3)}\\%`, true);
    typeset($("#fi-f"));
  }

  onSeg(root, "fpre", (v) => { $("#fi-pi").value = v; run(); });
  ["#fi-pi", "#fi-i", "#fi-tax", "#fi-t"].forEach((s) => $(s).addEventListener("input", run));
  run();
}
