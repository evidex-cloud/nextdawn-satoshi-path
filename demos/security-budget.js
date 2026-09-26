// Main demo · security-budget — scenario projection of miner revenue to 2040 (not a forecast).
// Subsidy comes from the real schedule (subsidy(h), supplyAtHeight(h)); price and fees follow the user's assumptions.
// Outputs: USD security spend per year (subsidy vs fees), fee share, spend ratio ρ = 52,560·R / S, fee rate needed.
import { subsidy, supplyAtHeight } from "./_btc.js";
import { lineChart, seg, onSeg, slider, fmt, pct } from "./_viz.js";

const H0 = 968645, Y0 = 2026 + 268 / 365, PER_YEAR = 52560; // block height on 2026-09-26

export const heightAt = (y) => Math.round(H0 + (y - Y0) * PER_YEAR);
export function project({ p0, gp, f0, gf }, yEnd = 2040.75) {
  const out = [];
  for (let y = Y0; y <= yEnd + 1e-9; y += 0.25) {
    const t = y - Y0, h = heightAt(y);
    const sub = subsidy(h) / 1e8, fee = f0 * (1 + gf) ** t, P = p0 * (1 + gp) ** t;
    const S = Number(supplyAtHeight(h)) / 1e8, R = sub + fee;
    out.push({ y, h, sub, fee, P, R, S, usdSub: PER_YEAR * sub * P, usdFee: PER_YEAR * fee * P, rho: (PER_YEAR * R) / S, share: fee / R, rate: (fee * 1e8) / 1e6 });
  }
  return out;
}

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const PRE = {
    flat: { p0: 100000, gp: 0, f0: 0.022, gf: 0 },
    price: { p0: 100000, gp: 20, f0: 0.022, gf: 0 },
    fees: { p0: 100000, gp: 0, f0: 0.022, gf: 45 },
    both: { p0: 100000, gp: 10, f0: 0.022, gf: 30 },
    stag: { p0: 100000, gp: -5, f0: 0.022, gf: -5 },
  };
  root.innerHTML = `<div class="demo">
    <div class="demo-head">🛡️ ${T("安全预算情景推演 · 2026 → 2040", "Security-budget scenarios · 2026 → 2040")} <small>${T("补贴按真实时间表，币价与手续费按你的假设", "real subsidy schedule; price and fees are your assumptions")}</small></div>
    <div class="demo-block">
      <div class="demo-label">${T("情景预设", "Scenario presets")}</div>
      ${seg("sb-pre", [["flat", T("一切不变", "Nothing changes")], ["price", T("币价上涨", "Price rises")], ["fees", T("手续费市场", "Fee market")], ["both", T("两者都涨", "Both grow")], ["stag", T("停滞", "Stagnation")]], "flat")}
    </div>
    <div class="demo-grid">
      <div class="demo-block">${slider("sb-p0", T("起始币价（示意，美元）", "Starting price (illustrative, USD)"), 20000, 300000, 5000, 100000)}</div>
      <div class="demo-block">${slider("sb-gp", T("币价年增长率（假设）", "Price growth per year (assumption)"), -30, 50, 1, 0)}</div>
      <div class="demo-block">${slider("sb-f0", T("今天每块手续费（BTC）", "Fees per block today (BTC)"), 0, 1, 0.002, 0.022)}</div>
      <div class="demo-block">${slider("sb-gf", T("手续费（BTC 计）年增长率（假设）", "Fee growth per year, in BTC (assumption)"), -20, 80, 1, 0)}</div>
    </div>
    <div class="demo-warn">${T("这是情景推演，不是预测，也不是投资建议。", "Scenario exploration only — not a forecast and not investment advice.")}</div>
    <div class="stat-row" id="sb-stats"></div>
    <div id="sb-chart1"></div>
    <div id="sb-chart2"></div>
    <p class="demo-tip">${T("先看“一切不变”：美元预算每四年腰斩，安全支出率 ρ 从约 0.82% 一路降到 0.1% 以下。“币价上涨”能托住美元预算，却托不住 ρ；只有“手续费市场”能同时托住两者。留意 2040 年需要的平均费率。", "Start with “Nothing changes”: the dollar budget halves every four years and the spend ratio ρ falls from ~0.82% to below 0.1%. “Price rises” props up the dollar budget but not ρ; only a “Fee market” holds up both. Watch the average fee rate needed in 2040.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  onSeg(root, "sb-pre", (v) => { const p = PRE[v]; $("#sb-p0").value = p.p0; $("#sb-gp").value = p.gp; $("#sb-f0").value = p.f0; $("#sb-gf").value = p.gf; run(); });
  ["#sb-p0", "#sb-gp", "#sb-f0", "#sb-gf"].forEach((s) => $(s).addEventListener("input", run));
  const usd = (v) => (en ? "USD " : "") + fmt(v) + (en ? "" : " 美元");

  function run() {
    const p0 = +$("#sb-p0").value, gp = +$("#sb-gp").value / 100, f0 = +$("#sb-f0").value, gf = +$("#sb-gf").value / 100;
    $("#sb-p0-v").textContent = usd(p0);
    $("#sb-gp-v").textContent = `${gp >= 0 ? "+" : ""}${Math.round(gp * 100)}%`;
    $("#sb-f0-v").textContent = `${f0.toFixed(3)} BTC`;
    $("#sb-gf-v").textContent = `${gf >= 0 ? "+" : ""}${Math.round(gf * 100)}%`;
    const rows = project({ p0, gp, f0, gf });
    const a = rows[0], z = rows[rows.length - 1];
    const quad = (z.usdSub + z.usdFee >= a.usdSub + a.usdFee ? 1 : 0) + (z.rho >= a.rho * 0.5 ? 2 : 0);
    const quadTxt = [T("预算与支出率双双下滑", "budget and spend ratio both fall"), T("美元预算守住，支出率下滑", "dollar budget holds, spend ratio falls"), T("支出率大致守住，美元预算下滑", "spend ratio roughly holds, dollar budget falls"), T("两者都守住", "both hold")][quad];
    $("#sb-stats").innerHTML = `
      <div class="stat"><div class="k">${T("2040 年每块收入", "Revenue per block, 2040")}</div><div class="v">${fmt(z.R)} BTC</div><div class="s">${T("补贴", "subsidy")} ${z.sub} + ${T("手续费", "fees")} ${fmt(z.fee)}</div></div>
      <div class="stat"><div class="k">${T("2040 年手续费占比", "Fee share, 2040")}</div><div class="v acc">${pct(z.share, 1)}</div><div class="s">${T("今天", "today")} ${pct(a.share, 1)}</div></div>
      <div class="stat"><div class="k">${T("2040 年安全支出/年", "Security spend per year, 2040")}</div><div class="v">${usd(z.usdSub + z.usdFee)}</div><div class="s">${T("今天", "today")} ${usd(a.usdSub + a.usdFee)}</div></div>
      <div class="stat"><div class="k">${T("安全支出率 ρ", "Spend ratio ρ")}</div><div class="v ${z.rho < a.rho * 0.5 ? "neg" : "pos"}">${pct(z.rho, 2)}</div><div class="s">${T("今天", "today")} ${pct(a.rho, 2)}</div></div>
      <div class="stat"><div class="k">${T("2040 年平均费率", "Average fee rate, 2040")}</div><div class="v">${fmt(z.rate)} sat/vB</div><div class="s">${T("按每块约 100 万 vB", "at ~1M vB per block")}</div></div>
      <div class="stat"><div class="k">${T("改写 6 块的流量成本", "Flow cost to rewrite 6 blocks")}</div><div class="v">${usd(6 * z.R * z.P)}</div><div class="s">${T("今天", "today")} ${usd(6 * a.R * a.P)}</div></div>`;
    $("#sb-stats").insertAdjacentHTML("beforeend", `<div class="stat"><div class="k">${T("落在哪一格", "Which box")}</div><div class="v">${quadTxt}</div></div>`);
    $("#sb-chart1").innerHTML = lineChart({
      series: [
        { points: rows.map((r) => [r.y, r.usdSub / 1e9]), cls: 0, label: T("补贴（十亿美元/年）", "Subsidy (USD bn / yr)") },
        { points: rows.map((r) => [r.y, r.usdFee / 1e9]), cls: 1, label: T("手续费（十亿美元/年）", "Fees (USD bn / yr)") },
        { points: rows.map((r) => [r.y, (r.usdSub + r.usdFee) / 1e9]), cls: 2, dashed: true, label: T("合计", "Total") },
      ],
      xmin: 2026.5, xmax: 2041, logY: true, H: 240, xstep: 2, xfmt: (v) => String(Math.round(v)), yfmt: (v) => fmt(v),
      markers: [1050000, 1260000, 1470000, 1680000].map((h) => ({ x: Y0 + (h - H0) / PER_YEAR, label: T("减半", "halving") })),
      xlabel: T("年份（纵轴：每年安全支出，十亿美元，对数刻度）", "year (y: security spend per year, USD bn, log scale)"),
    });
    $("#sb-chart2").innerHTML = lineChart({
      series: [
        { points: rows.map((r) => [r.y, r.rho * 100]), cls: 3, label: T("安全支出率 ρ = 52,560·R / S（%/年）", "Spend ratio ρ = 52,560·R / S (% per yr)") },
        { points: rows.map((r) => [r.y, r.share * 100]), cls: 1, dashed: true, label: T("手续费占矿工收入（%）", "Fee share of miner revenue (%)") },
      ],
      xmin: 2026.5, xmax: 2041, logY: true, H: 220, xstep: 2, xfmt: (v) => String(Math.round(v)), yfmt: (v) => fmt(v) + "%",
      xlabel: T("年份（对数刻度）", "year (log scale)"),
    });
  }
  run();
}
