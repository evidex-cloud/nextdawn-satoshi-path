// Inline demo · supply-series — why the total is 20,999,999.9769 BTC and not 21,000,000.
// Era i (blocks 210,000·i … 210,000·(i+1)−1) pays floor(5,000,000,000 / 2^i) sats per block. From era 10 on, halving
// leaves a fraction that integer satoshis must drop; era 33 would pay 0. Compare with the ideal geometric series.
import { MAX_SUPPLY_SATS } from "./_btc.js";
import { seg, onSeg, tex, typeset } from "./_viz.js";

const ERAS = Array.from({ length: 34 }, (_, i) => {
  const exact = 5000000000 / 2 ** i;           // what a perfect halving would pay (sats, may be fractional)
  const paid = Number(5000000000n >> BigInt(i)); // what Bitcoin pays: integer sats (right shift = floor)
  return { i, exact, paid, eraSats: BigInt(paid) * 210000n, lost: (exact - paid) * 210000 };
});

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">📉 ${T("逐个减半周期把总量加起来", "Adding up the supply, era by era")}</div>
    <div class="demo-block">${seg("ss-view", [["key", T("关键周期", "Key eras")], ["all", T("全部 34 个周期", "All 34 eras")]], "key")}</div>
    <div class="table-wrap"><table><thead><tr>
      <th>${T("周期 i", "Era i")}</th><th>${T("起始高度", "Starts at")}</th><th style="text-align:right">${T("每块补贴（聪）", "Subsidy (sats)")}</th><th style="text-align:right">${T("本周期发行（BTC）", "Issued in era (BTC)")}</th><th style="text-align:right">${T("累计占比", "Cumulative")}</th><th style="text-align:right">${T("取整丢掉（聪/块）", "Rounded off (sats/block)")}</th>
    </tr></thead><tbody id="ss-body"></tbody></table></div>
    <div class="kv" id="ss-sum"></div>
    <p class="demo-tip">${T("看最后一列：前 10 个周期每次都能整除，一聪不丢；从第 10 个周期起，每次减半都要把小数部分舍掉。第 32 个周期每块只剩 1 聪，第 33 个周期变成 0。这些零头（约 0.0207 BTC），加上理想级数从第 33 项起本该发、却永远不会发的尾巴（约 0.0024 BTC），就是总量比 2100 万少的那 0.0231 BTC。", "Watch the last column: for the first 10 eras every halving divides evenly and nothing is lost; from era 10 on, each halving must drop a fraction. Era 32 pays just 1 sat per block, and era 33 pays 0. Those crumbs (about 0.0207 BTC), plus the ideal series' tail from era 33 on that is never paid (about 0.0024 BTC), make up the 0.0231 BTC by which the total falls short of 21 million.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  function run(view) {
    const show = view === "all" ? ERAS.map((e) => e.i) : [0, 1, 2, 3, 4, 5, 9, 10, 11, 20, 31, 32, 33];
    let cum = 0n; const cums = ERAS.map((e) => (cum += e.eraSats));
    $("#ss-body").innerHTML = show.map((i) => {
      const e = ERAS[i], now = i === 4;
      const pct = (Number(cums[i]) / 2.1e15) * 100;
      return `<tr${now ? ' style="background:var(--orange-soft)"' : ""}><td>${i}${now ? T("（现在）", " (now)") : ""}</td><td>${(i * 210000).toLocaleString("en-US")}</td><td style="text-align:right">${e.paid.toLocaleString("en-US")}</td><td style="text-align:right">${(Number(e.eraSats) / 1e8).toLocaleString("en-US", { maximumFractionDigits: 4 })}</td><td style="text-align:right">${pct >= 99.99 ? pct.toFixed(7) : pct.toFixed(3)}%</td><td style="text-align:right">${e.exact - e.paid > 0 ? (e.exact - e.paid).toPrecision(3) : "0"}</td></tr>`;
    }).join("");
    const total = ERAS.reduce((a, e) => a + e.eraSats, 0n);
    const ideal33 = ERAS.slice(0, 33).reduce((a, e) => a + e.exact * 210000, 0) / 1e8;
    const lostRound = ERAS.slice(0, 33).reduce((a, e) => a + e.lost, 0) / 1e8, tail = 21e6 - ideal33;
    $("#ss-sum").innerHTML = `
      <span class="k">${T("实际总量 Σ（整数聪）", "Actual total Σ (integer sats)")}</span><span class="v hl">${total.toLocaleString("en-US")} sat = ${(Number(total) / 1e8).toLocaleString("en-US", { minimumFractionDigits: 4 })} BTC ${total === MAX_SUPPLY_SATS ? "✓" : "✗"}</span>
      <span class="k">${T("理想几何级数（无穷项）", "Ideal geometric series (infinite)")}</span><span class="v">${tex(`210{,}000 \\times 50 \\times \\sum_{i=0}^{\\infty} 2^{-i} = 21{,}000{,}000`)}</span>
      <span class="k">${T("① 第 0–32 周期取整丢掉的零头", "① Crumbs rounded off in eras 0–32")}</span><span class="v">${lostRound.toFixed(6)} BTC</span>
      <span class="k">${T("② 理想级数从第 33 项起的尾巴（永远不会发）", "② The ideal series' tail from era 33 on (never paid)")}</span><span class="v">${tail.toFixed(6)} BTC</span>
      <span class="k">${T("与 2100 万的差距 = ① + ②", "Shortfall from 21 million = ① + ②")}</span><span class="v">${(2100000000000000n - total).toLocaleString("en-US")} sat = ${(Number(2100000000000000n - total) / 1e8).toFixed(4)} BTC</span>`;
    typeset($("#ss-sum"));
  }
  onSeg(root, "ss-view", run);
  run("key");
}
