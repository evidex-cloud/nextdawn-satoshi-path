// Main demo · block-size-war — what a bigger block buys and what it costs.
// One slider sets the average block size; everything else is computed from simple, stated formulas:
// capacity (Alice-sized 209 vB transactions), chain growth (size × 52,560 blocks a year), initial download time,
// and the stale-block rate from propagation delay (1 − e^{−τ/600}), including the big-miner advantage e^{ατ/600}.
import { lineChart, seg, onSeg, slider, tex, typeset, fmt } from "./_viz.js";
import { NET_2026, PAYMENT } from "./_cast.js";

const SIZES = [0.25, 0.5, 1, 1.6, 2, 4, 8, 16, 32]; // MB of block data per block
const BLOCKS_PER_YEAR = 52560;

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">⚖️ ${T("区块大小的账本：得到什么，付出什么", "The block-size ledger: what you gain, what you pay")} <small>${T("所有数字都由下方公式实时算出", "every number is computed live from the formulas below")}</small></div>
    <div class="demo-block">${slider("bsw-size", T("平均区块大小", "Average block size"), 0, SIZES.length - 1, 1, 2)}</div>
    <div class="demo-grid">
      <div class="demo-block">${slider("bsw-bw", T("一个普通家庭节点的下载带宽", "Download bandwidth of an ordinary home node"), 5, 500, 5, 50)}</div>
      <div class="demo-block">${slider("bsw-alpha", T("最大矿池的算力份额 α", "Hashrate share of the largest pool, α"), 1, 45, 1, 25)}</div>
    </div>
    <div class="demo-block">
      <div class="demo-label">${T("区块传播方式（每 MB 带来的额外延迟）", "Block relay (extra delay per MB)")}</div>
      ${seg("bsw-relay", [["old", T("2013 年式传播：实测每 KB 约 80 毫秒，外推约 80 秒/MB", "2013-style relay: ~80 ms per kB measured, ≈ 80 s/MB extrapolated")], ["cb", T("紧凑区块：示意 2 秒/MB", "Compact blocks: ~2 s/MB (illustrative)")]], "old")}
    </div>
    <div class="stat-row" id="bsw-stats"></div>
    <div id="bsw-formula"></div>
    <div id="bsw-chart"></div>
    <div class="demo-meta" id="bsw-note"></div>
    <p class="demo-tip">${T("先停在 1 MB，再一路拖到 32 MB：吞吐量线性上涨，可每年新增的数据、新节点的同步时间也线性上涨；在“2013 年实测”的传播速度下，孤块率和大矿池的优势涨得更快。切到“紧凑区块”，看看传播技术的进步改变了哪一半的账。", "Start at 1 MB, then drag to 32 MB: throughput grows linearly, but so do yearly data and a new node's sync time; with 2013-style relay the stale rate and the big pool's edge grow even faster. Switch to “Compact blocks” to see which half of the ledger better relay technology changes.")}</p>
  </div>`;

  const $ = (s) => root.querySelector(s);
  let relay = "old";
  onSeg(root, "bsw-relay", (v) => { relay = v; run(); });
  ["#bsw-size", "#bsw-bw", "#bsw-alpha"].forEach((s) => $(s).addEventListener("input", run));

  function run() {
    const S = SIZES[+$("#bsw-size").value];
    const bw = +$("#bsw-bw").value;
    const alpha = +$("#bsw-alpha").value / 100;
    $("#bsw-size-v").textContent = `${S} MB`;
    $("#bsw-bw-v").textContent = `${bw} Mbit/s`;
    $("#bsw-alpha-v").textContent = `${Math.round(alpha * 100)}%`;

    const tps = (S * 1e6) / PAYMENT.vsize / 600;                      // Alice-sized transactions per second
    const perYearGB = (S * BLOCKS_PER_YEAR) / 1000;                     // GB of new block data per year
    const chain10 = NET_2026.chainGB + perYearGB * 10;                  // GB after ten more years
    const ibdHours = (chain10 * 8000) / bw / 3600;                      // download only, validation not counted
    const perMB = relay === "old" ? 80 : 2;
    const tau = 2 + perMB * S;                                          // seconds for a block to reach most miners
    const staleSmall = 1 - Math.exp(-tau / 600);
    const staleBig = 1 - Math.exp(-(1 - alpha) * tau / 600);
    const edge = Math.exp((alpha * tau) / 600) - 1;                     // extra revenue per hash for the big pool

    const hrs = ibdHours < 48 ? `${ibdHours.toFixed(1)} ${T("小时", "h")}` : `${(ibdHours / 24).toFixed(1)} ${T("天", "days")}`;
    $("#bsw-stats").innerHTML = `
      <div class="stat"><div class="k">${T("吞吐量（Alice 那样的 209 vB 交易）", "Throughput (Alice-sized 209 vB txs)")}</div><div class="v pos">${tps.toFixed(1)} tx/s</div><div class="s">${fmt(tps * 86400)} ${T("笔/天", "per day")}</div></div>
      <div class="stat"><div class="k">${T("每年新增区块数据", "New block data per year")}</div><div class="v ${perYearGB > 200 ? "neg" : ""}">${fmt(perYearGB)} GB</div><div class="s">${T("= 区块大小 × 52,560", "= block size × 52,560")}</div></div>
      <div class="stat"><div class="k">${T("十年后的整条链", "Whole chain in ten years")}</div><div class="v ${chain10 > 3000 ? "neg" : ""}">${fmt(chain10 / 1000)} TB</div><div class="s">${T(`从今天的约 ${NET_2026.chainGB} GB 起算`, `starting from today's ~${NET_2026.chainGB} GB`)}</div></div>
      <div class="stat"><div class="k">${T("那时新节点仅下载就要", "Then a new node needs, just to download")}</div><div class="v ${ibdHours > 24 * 7 ? "neg" : ""}">${hrs}</div><div class="s">${T("验证时间另算", "validation time not included")}</div></div>
      <div class="stat"><div class="k">${T("传播延迟 τ", "Propagation delay τ")}</div><div class="v">${tau.toFixed(0)} s</div><div class="s">${T(`2 秒 + ${perMB} 秒/MB × ${S} MB`, `2 s + ${perMB} s/MB × ${S} MB`)}</div></div>
      <div class="stat"><div class="k">${T("小矿工的孤块率", "Stale rate, small miner")}</div><div class="v ${staleSmall > 0.02 ? "neg" : ""}">${(staleSmall * 100).toFixed(2)}%</div><div class="s">${T("小矿池份额 ≈ 0", "share ≈ 0")}</div></div>
      <div class="stat"><div class="k">${T(`大矿池（${Math.round(alpha * 100)}%）每单位算力多赚`, `Big pool (${Math.round(alpha * 100)}%) earns more per hash`)}</div><div class="v acc">+${(edge * 100).toFixed(2)}%</div><div class="s">${T(`它的孤块率只有 ${(staleBig * 100).toFixed(2)}%`, `its stale rate is only ${(staleBig * 100).toFixed(2)}%`)}</div></div>`;

    $("#bsw-formula").innerHTML = tex(`P_{\\text{stale}} \\approx 1 - e^{-\\tau/600} = 1 - e^{-${tau.toFixed(0)}/600} \\approx ${(staleSmall * 100).toFixed(2)}\\%, \\qquad \\text{${en ? "edge" : "优势"}} \\approx e^{\\alpha\\tau/600} - 1 = ${(edge * 100).toFixed(2)}\\%`, true);
    typeset($("#bsw-formula"));

    $("#bsw-chart").innerHTML = lineChart({
      series: [
        { f: (y) => (NET_2026.chainGB + (S * BLOCKS_PER_YEAR * y) / 1000) / 1000, cls: 0, label: T(`区块 ${S} MB`, `${S} MB blocks`) },
        { f: (y) => (NET_2026.chainGB + (1.6 * BLOCKS_PER_YEAR * y) / 1000) / 1000, cls: 1, dashed: true, label: T("今天的平均约 1.6 MB", "today's average, ~1.6 MB") },
      ],
      xmin: 0, xmax: 10, ymin: 0, H: 220, xstep: 2, xfmt: (v) => `+${v}`, yfmt: (v) => fmt(v),
      xlabel: T("从 2026 年起的年数", "years from 2026"), ylabel: T("链的大小（TB）", "chain size (TB)"),
    });

    const verdict = S <= 2
      ? T("这一档接近今天的现实：一台旧电脑加家庭宽带就能跟上。代价是区块空间稀缺，拥堵时手续费会涨。", "This is close to today's reality: an old computer on home broadband keeps up. The price is scarce block space and fee spikes when demand surges.")
      : S <= 8
        ? T("这一档大约是 2017 年“大区块派”主张的范围：每笔交易便宜得多，但每年的数据量和新节点的同步时间都成倍上涨，家庭节点开始吃力。", "This is roughly the range the big-block camp argued for in 2017: each transaction gets much cheaper, but yearly data and a new node's sync time multiply, and home nodes start to strain.")
        : T("这一档里，全节点慢慢变成数据中心的事。支付很便宜，可能自己验证规则的人少了很多；在旧式传播下，大矿池的优势也会让挖矿更加集中。", "At this size, running a full node slowly becomes a data-center job. Payments are cheap, but far fewer people can check the rules themselves, and with old-style relay the big pools' edge pushes mining to concentrate.");
    $("#bsw-note").textContent = verdict;
  }
  run();
}
