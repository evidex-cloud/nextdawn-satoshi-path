// Inline demo · custody-fee — ETF fee drag: bitcoin per share after t years, V_t = V_0 (1 − f)^t (price ignored).
import { lineChart, slider, tex, typeset } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">📉 ${T("年费的复利侵蚀", "How an annual fee compounds")}</div>
    <div class="demo-grid">
      <div class="demo-block">${slider("cf-f", T("年费率 f", "Annual fee f"), 0.05, 2, 0.05, 0.25)}</div>
      <div class="demo-block">${slider("cf-t", T("持有年数 t", "Years held t"), 1, 30, 1, 10)}</div>
    </div>
    <div id="cf-f-out"></div>
    <div id="cf-chart"></div>
    <p class="demo-tip">${T("默认是 0.25% 持有 10 年：每份对应的比特币少了约 2.5%。把年费拉到 1.5%、年数拉到 30 年，看看复利让一个“小数字”变成多大的差别。价格涨跌不影响这个比例。", "The default is 0.25% for 10 years: about 2.5% less bitcoin per share. Push the fee to 1.5% and the horizon to 30 years to see compounding turn a “small number” into a large gap. Price moves don't change this ratio.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  function run() {
    const f = +$("#cf-f").value / 100, t = +$("#cf-t").value;
    $("#cf-f-v").textContent = (f * 100).toFixed(2) + "%";
    $("#cf-t-v").textContent = t;
    const v = Math.pow(1 - f, t);
    $("#cf-f-out").innerHTML = tex(`V_{${t}} = V_0 \\times (1 - ${f.toFixed(4)})^{${t}} = ${v.toFixed(4)}\\,V_0 \\quad (-${((1 - v) * 100).toFixed(2)}\\%)`, true);
    typeset($("#cf-f-out"));
    $("#cf-chart").innerHTML = lineChart({
      series: [
        { f: () => 1, cls: 2, label: T("自托管（无持续费用）", "Self-custody (no ongoing fee)"), dashed: true },
        { f: (x) => Math.pow(1 - f, x), cls: 0, label: T(`年费 ${(f * 100).toFixed(2)}%`, `${(f * 100).toFixed(2)}% fee`), area: true },
      ],
      xmin: 0, xmax: 30, ymin: 0.5, ymax: 1.02, H: 220,
      markers: [{ x: t, label: `t = ${t}` }],
      xlabel: T("年", "years"), yfmt: (y) => (y * 100).toFixed(0) + "%",
    });
  }
  root.querySelectorAll("input").forEach((el) => el.addEventListener("input", run));
  run();
}
