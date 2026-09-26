// Main demo · supply — Bitcoin's issuance schedule, computed exactly with Bitcoin Core's GetBlockSubsidy rule.
// Pick any height: subsidy(h) = floor(50·10^8 / 2^floor(h/210000)) sats, supply = Σ subsidies (integer sats),
// annual issuance ≈ subsidy × 52,560 blocks, issuance rate = annual / supply. Dates: real anchors up to Sept 2026,
// then an assumed 10-minute pace (real blocks drift a little from this).
import { subsidy, supplyAtHeight, MAX_SUPPLY_SATS, HALVING_INTERVAL } from "./_btc.js";
import { lineChart, slider, tex, typeset, fmt } from "./_viz.js";

const NOW_H = 968645;
const ANCHORS = [[0, Date.UTC(2009, 0, 3)], [210000, Date.UTC(2012, 10, 28)], [420000, Date.UTC(2016, 6, 9)], [630000, Date.UTC(2020, 4, 11)], [840000, Date.UTC(2024, 3, 20)], [NOW_H, Date.UTC(2026, 8, 26)]];
function heightToYear(h) {
  let t;
  if (h >= NOW_H) t = ANCHORS[5][1] + (h - NOW_H) * 600e3;
  else { let i = 0; while (h > ANCHORS[i + 1][0]) i++; const [h0, t0] = ANCHORS[i], [h1, t1] = ANCHORS[i + 1]; t = t0 + ((h - h0) / (h1 - h0)) * (t1 - t0); }
  return 1970 + t / (365.2425 * 86400e3);
}
const btc = (sats) => Number(sats) / 1e8;

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const presets = [[0, T("创世", "Genesis")], [209999, T("第一次减半前", "Before 1st halving")], [840000, T("第 4 次减半", "4th halving")], [NOW_H, T("2026 年 9 月", "Sept 2026")], [1050000, T("第 5 次减半", "5th halving")], [6929999, T("最后 1 聪补贴", "Last 1-sat subsidy")]];
  root.innerHTML = `<div class="demo">
    <div class="demo-head">🪙 ${T("发行时间表计算器", "Issuance schedule calculator")} <small>${T("与 Bitcoin Core 的 GetBlockSubsidy 逐聪一致", "sat-for-sat identical to Bitcoin Core's GetBlockSubsidy")}</small></div>
    <div class="demo-block">${slider("sp-h", T("区块高度 h", "Block height h"), 0, 7000000, 500, NOW_H)}</div>
    <div class="demo-btns">${presets.map(([h, l]) => `<button class="demo-btn sp-pre" data-h="${h}">${l}</button>`).join("")}</div>
    <div class="stat-row" id="sp-stats"></div>
    <div id="sp-f"></div>
    <div id="sp-c1"></div>
    <div id="sp-c2"></div>
    <p class="demo-tip">${T("点“2026 年 9 月”：每块 3.125 BTC，已发行约 95.7%，年发行率约 0.82%。再点“第 5 次减半”：补贴减半，发行率跌到约 0.4%。拖到最右边：第 6,930,000 块起补贴变成 0，总量停在 20,999,999.9769 BTC，比 2100 万略少。", "Click “Sept 2026”: 3.125 BTC per block, about 95.7% issued, about 0.82% annual issuance. Then “5th halving”: the subsidy halves and the rate drops to about 0.4%. Drag to the far right: from block 6,930,000 the subsidy is 0 and the total stops at 20,999,999.9769 BTC — just under 21 million.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let cur = NOW_H; // exact height (the range input snaps to its 500-block step)

  // curves (computed once)
  const pts = [], sub = [];
  for (let h = 0; h <= 7000000; h += 10500) { const y = heightToYear(h); pts.push([y, btc(supplyAtHeight(h)) / 1e6]); sub.push([y, subsidy(h) / 1e8]); }

  function run() {
    const h = cur;
    const era = Math.floor(h / HALVING_INTERVAL), s = subsidy(h), sup = supplyAtHeight(h);
    const annual = (s * 52560) / 1e8, rate = btc(sup) > 0 ? annual / btc(sup) : 0;
    const year = heightToYear(h), nextH = (era + 1) * HALVING_INTERVAL;
    $("#sp-h-v").textContent = h.toLocaleString("en-US");
    $("#sp-stats").innerHTML = `
      <div class="stat"><div class="k">${T("第几个减半周期", "Halving era")}</div><div class="v">${era}</div><div class="s">≈ ${Math.floor(year)}${T(" 年", "")}</div></div>
      <div class="stat"><div class="k">${T("每块补贴", "Subsidy per block")}</div><div class="v acc">${(s / 1e8).toLocaleString("en-US", { maximumFractionDigits: 8 })} BTC</div><div class="s">${s.toLocaleString("en-US")} ${T("聪", s === 1 ? "sat" : "sats")}</div></div>
      <div class="stat"><div class="k">${T("累计发行", "Issued so far")}</div><div class="v">${btc(sup).toLocaleString("en-US", { maximumFractionDigits: 4 })} BTC</div><div class="s">${((Number(sup) / Number(MAX_SUPPLY_SATS)) * 100).toFixed(3)}% ${T("的最终总量", "of the final total")}</div></div>
      <div class="stat"><div class="k">${T("年发行率", "Annual issuance rate")}</div><div class="v">${!s ? "0%" : rate > 1 ? "> 100%" : (rate * 100).toPrecision(3) + "%"}</div><div class="s">≈ ${fmt(annual)} BTC ${T("/年", "/yr")}</div></div>
      <div class="stat"><div class="k">${T("下一次减半", "Next halving")}</div><div class="v">${s ? nextH.toLocaleString("en-US") : "—"}</div><div class="s">${s ? `${T("还有", "in")} ${(nextH - h).toLocaleString("en-US")} ${T("块", nextH - h === 1 ? "block" : "blocks")}` : T("补贴已结束", "subsidy has ended")}</div></div>`;
    $("#sp-f").innerHTML = tex(`\\text{subsidy}(${h}) = \\left\\lfloor \\frac{50 \\times 10^8}{2^{\\lfloor ${h}/210000 \\rfloor}} \\right\\rfloor = \\left\\lfloor \\frac{5{,}000{,}000{,}000}{2^{${era}}} \\right\\rfloor = ${s.toLocaleString("en-US").replace(/,/g, "{,}")}\\ \\text{sat}`, true);
    $("#sp-c1").innerHTML = lineChart({
      series: [{ points: pts, cls: 0, area: true, label: T("累计发行（百万 BTC）", "Total issued (million BTC)") }],
      xmin: 2009, xmax: 2145, ymin: 0, ymax: 21, H: 210, markers: [{ x: year, label: T(`h = ${h.toLocaleString("en-US")}`, `h = ${h.toLocaleString("en-US")}`) }], hlines: [{ y: 21, label: "21M" }],
      xlabel: T("年份（2026 年 9 月以后按每块 10 分钟估算）", "year (after Sept 2026, assuming 10 minutes per block)"), xfmt: (v) => String(Math.round(v)),
    });
    $("#sp-c2").innerHTML = lineChart({
      series: [{ points: sub.flatMap((p, i) => (i ? [[p[0], sub[i - 1][1]], p] : [p])), cls: 1, label: T("每块补贴（BTC，对数刻度）", "Subsidy per block (BTC, log scale)") }],
      xmin: 2009, xmax: 2145, logY: true, ymin: 1e-8, ymax: 64, H: 200, markers: [{ x: year }],
      xlabel: T("年份", "year"), xfmt: (v) => String(Math.round(v)), yfmt: (v) => (v >= 1 ? String(v) : v.toExponential(0)),
    });
    typeset($("#sp-f"));
  }
  $("#sp-h").addEventListener("input", () => { cur = Math.min(7000000, Math.max(0, Math.round(+$("#sp-h").value))); run(); });
  root.querySelectorAll(".sp-pre").forEach((b) => b.addEventListener("click", () => { cur = +b.dataset.h; $("#sp-h").value = cur; run(); }));
  run();
}
