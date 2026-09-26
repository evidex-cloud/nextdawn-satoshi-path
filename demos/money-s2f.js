// Inline demo · money-s2f — stock-to-flow as a measure of hardness.
// Mode 1: bitcoin through time, computed from the real issuance rule (subsidy(h), supplyAtHeight(h)).
// Mode 2: a what-if lab for gold / shells: change the stock and the annual flow and watch SF.
import { subsidy, supplyAtHeight, SATS_PER_BTC } from "./_btc.js";
import { lineChart, seg, onSeg, slider, tex, typeset, texNum, fmt } from "./_viz.js";

const BLOCKS_PER_YEAR = 52560;
// real anchors (halving dates and the Sept 2026 tip), then ~10 minutes per block
const ANCHORS = [[2009.0, 0], [2012.91, 210000], [2016.52, 420000], [2020.36, 630000], [2024.30, 840000], [2026.74, 968645]];
function heightAt(year) {
  if (year <= ANCHORS[0][0]) return 0;
  for (let i = 1; i < ANCHORS.length; i++) {
    const [y0, h0] = ANCHORS[i - 1], [y1, h1] = ANCHORS[i];
    if (year <= y1) return Math.round(h0 + ((year - y0) / (y1 - y0)) * (h1 - h0));
  }
  const [yl, hl] = ANCHORS[ANCHORS.length - 1];
  return Math.round(hl + (year - yl) * BLOCKS_PER_YEAR);
}
function btcAt(year) {
  const h = heightAt(year);
  const stock = Number(supplyAtHeight(h)) / SATS_PER_BTC;
  const flow = (subsidy(h) * BLOCKS_PER_YEAR) / SATS_PER_BTC;
  return { h, stock, flow, sf: flow > 0 ? stock / flow : Infinity };
}

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const n = (v, d = 0) => Number(v).toLocaleString("en-US", { maximumFractionDigits: d });
  const tn = (v, d = 0) => n(v, d).replace(/,/g, "{,}"); // thousands separators inside LaTeX

  root.innerHTML = `<div class="demo">
    <div class="demo-head">📦 ${T("存量流量比：钱有多“硬”", "Stock-to-flow: how “hard” is a money?")}</div>
    ${seg("sfm", [["btc", T("比特币随时间变化", "Bitcoin through time")], ["lab", T("黄金与贝壳：假如……", "Gold and shells: what if…")]], "btc")}
    <div id="sf-btc">
      <div class="demo-block">${slider("sf-y", T("年份", "Year"), 2010, 2140, 0.5, 2026.5)}</div>
      <div class="stat-row" id="sf-bstat"></div>
      <div id="sf-bf"></div>
      <div id="sf-chart"></div>
    </div>
    <div id="sf-lab" style="display:none">
      <div class="demo-btns">
        <button class="demo-btn" data-l="gold">${T("黄金（今天）", "Gold (today)")}</button>
        <button class="demo-btn" data-l="alch">${T("黄金 + 炼金术", "Gold + alchemy")}</button>
        <button class="demo-btn" data-l="shell">${T("商船运来贝壳后", "Shells after the ships arrive")}</button>
      </div>
      <div class="demo-grid">
        <div class="demo-block">${slider("sf-s", T("存量", "Stock"), 1000, 400000, 1000, 216000)}</div>
        <div class="demo-block">${slider("sf-f", T("年流量", "Annual flow"), 100, 200000, 100, 3600)}</div>
      </div>
      <div class="stat-row" id="sf-lstat"></div>
      <div id="sf-lf"></div>
    </div>
    <p class="demo-tip">${T("在比特币模式里把年份拖过 2012、2016、2020、2024：每次减半，SF 翻一倍，2020 年前后追上黄金的约 60。实验室里点“黄金 + 炼金术”：金条一根没变，硬度却崩了。", "In bitcoin mode drag the year past 2012, 2016, 2020 and 2024: each halving doubles the SF, and around 2020 it catches gold's ~60. In the lab, click “Gold + alchemy”: not one gold bar changed, yet the hardness collapsed.")}</p>
  </div>`;

  const $ = (s) => root.querySelector(s);

  // precompute the bitcoin SF curve once
  const curve = [];
  for (let y = 2010; y <= 2138; y += 0.25) { const r = btcAt(y); if (isFinite(r.sf) && r.sf > 0) curve.push([y, r.sf]); }

  function runBtc() {
    const y = +$("#sf-y").value;
    $("#sf-y-v").textContent = y.toFixed(1);
    const r = btcAt(y);
    const infl = isFinite(r.sf) ? 100 / r.sf : 0;
    $("#sf-bstat").innerHTML = `
      <div class="stat"><div class="k">${T("约对应区块高度", "≈ block height")}</div><div class="v">${n(r.h)}</div></div>
      <div class="stat"><div class="k">${T("存量（已发行）", "Stock (issued)")}</div><div class="v">${n(r.stock)} BTC</div></div>
      <div class="stat"><div class="k">${T("年流量", "Annual flow")}</div><div class="v">${n(r.flow, 2)} BTC</div><div class="s">${T("每块", "per block")} ${subsidy(r.h) / SATS_PER_BTC} BTC × 52,560</div></div>
      <div class="stat"><div class="k">SF</div><div class="v acc">${isFinite(r.sf) ? fmt(r.sf) : "∞"}</div><div class="s">${T("年新增", "yearly new supply")} ${infl < 0.01 ? infl.toExponential(1) : infl.toFixed(2)}%</div></div>`;
    $("#sf-bf").innerHTML = isFinite(r.sf)
      ? tex(`\\text{SF} = \\frac{${tn(r.stock)}}{${tn(r.flow, 2)}} \\approx ${texNum(r.sf, 3)}`, true)
      : `<div class="demo-meta">${T("补贴已经归零：不再有新币，流量为 0，SF 为无穷大。矿工只剩手续费收入。", "The subsidy has reached zero: no new coins, zero flow, infinite SF. Miners live on fees alone.")}</div>`;
    typeset($("#sf-bf"));
    $("#sf-chart").innerHTML = lineChart({
      series: [{ points: curve, cls: 0, label: T("比特币 SF（按真实发行规则计算）", "Bitcoin SF (from the real issuance rule)") }],
      hlines: [{ y: 60, label: T("黄金 ≈ 60", "gold ≈ 60") }],
      markers: [{ x: Math.min(y, 2138), label: y.toFixed(0) }],
      xmin: 2010, xmax: 2138, logY: true, H: 230, xlabel: T("年份（纵轴：SF，对数刻度）", "year (y: SF, log scale)"),
      xfmt: (v) => String(Math.round(v)), yfmt: (v) => fmt(v),
    });
  }

  const LAB = { gold: [216000, 3600], alch: [216000, 200000], shell: [20000, 10000] };
  function runLab() {
    const s = +$("#sf-s").value, f = +$("#sf-f").value;
    $("#sf-s-v").textContent = n(s);
    $("#sf-f-v").textContent = n(f);
    const sf = s / f;
    $("#sf-lstat").innerHTML = `
      <div class="stat"><div class="k">SF</div><div class="v acc">${fmt(sf)}</div></div>
      <div class="stat"><div class="k">${T("每年稀释", "Yearly dilution")}</div><div class="v ${f / s > 0.05 ? "neg" : "pos"}">${((f / s) * 100).toFixed(2)}%</div></div>
      <div class="stat"><div class="k">${T("存量翻倍需要", "Years to double the stock")}</div><div class="v">${fmt(sf)} ${T("年", "yr")}</div></div>
      <div class="stat"><div class="k">${T("十年后，今天一份占总量的比例", "Share of the total held by today's stock after 10 years")}</div><div class="v">${((s / (s + 10 * f)) * 100).toFixed(1)}%</div></div>`;
    $("#sf-lf").innerHTML = tex(`\\text{SF} = \\frac{${tn(s)}}{${tn(f)}} \\approx ${texNum(sf, 3)}`, true);
    typeset($("#sf-lf"));
  }

  onSeg(root, "sfm", (v) => {
    $("#sf-btc").style.display = v === "btc" ? "" : "none";
    $("#sf-lab").style.display = v === "lab" ? "" : "none";
    v === "btc" ? runBtc() : runLab();
  });
  $("#sf-y").addEventListener("input", runBtc);
  ["#sf-s", "#sf-f"].forEach((s) => $(s).addEventListener("input", runLab));
  root.querySelectorAll("[data-l]").forEach((b) => b.addEventListener("click", () => {
    const [s, f] = LAB[b.dataset.l];
    $("#sf-s").value = s; $("#sf-f").value = f; runLab();
  }));
  runBtc();
  runLab();
}
