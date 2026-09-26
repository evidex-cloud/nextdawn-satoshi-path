// Inline demo · node-types-ibd — how long does initial block download take?
// IBD is a pipeline: download (bandwidth B) and validation (throughput V) overlap, so t ≈ max(S/B, S/V).
// With assumeUTXO, the node is usable after loading a snapshot (height 880,000) and syncing the blocks after it;
// the full history is still validated in the background. Speeds are the reader's choice: this is a model, not a benchmark.
import { slider, tex, typeset, fmt } from "./_viz.js";
import { NET_2026 } from "./_cast.js";

const MBPS = [5, 10, 20, 50, 100, 200, 500, 1000];

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">⏳ ${T("初始区块下载要多久？", "How long does initial block download take?")} <small>${T("一个可调的模型，不是跑分", "an adjustable model, not a benchmark")}</small></div>
    <div class="demo-grid">
      <div class="demo-block">${slider("ni-b", T("网速 B（Mbit/s）", "Bandwidth B (Mbit/s)"), 0, MBPS.length - 1, 1, 4)}</div>
      <div class="demo-block">${slider("ni-v", T("验证吞吐 V（MB/s，看 CPU、硬盘和 dbcache）", "Validation throughput V (MB/s; depends on CPU, disk and dbcache)"), 1, 60, 1, 12)}</div>
    </div>
    <label class="demo-check"><input type="checkbox" id="ni-au"> ${T("用 assumeUTXO 快照先启动（高度 880,000）", "Start from an assumeUTXO snapshot (height 880,000)")}</label>
    <div id="ni-f"></div>
    <div class="stat-row" id="ni-s"></div>
    <p class="demo-tip">${T("网速拉到 1000 Mbit/s，总时间几乎不降：瓶颈换成了验证。再勾上 assumeUTXO：要先处理的数据少了约五分之四，节点几小时内就能用，历史在后台慢慢补验。", "Drag bandwidth to 1,000 Mbit/s and the total barely moves: validation is now the bottleneck. Then tick assumeUTXO: about four-fifths less data stands between you and a usable node, and the history is re-checked in the background.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  function run() {
    const mbps = MBPS[+$("#ni-b").value], V = +$("#ni-v").value, au = $("#ni-au").checked;
    $("#ni-b-v").textContent = mbps;
    $("#ni-v-v").textContent = V;
    const B = mbps / 8;                                            // MB/s
    const perBlock = 7000 / (30.44 * 144);                         // ≈ 1.6 MB per recent block (7 GB / month)
    const sinceSnap = (NET_2026.height - 880000) * perBlock / 1000; // GB after the snapshot height
    const snap = 11;                                               // snapshot ≈ size of the UTXO set, rough
    const S = au ? snap + sinceSnap : NET_2026.chainGB;            // GB before the node is usable
    const tDl = (S * 1000) / B, tVal = (S * 1000) / V;
    const t = Math.max(tDl, tVal);
    const h = (s) => (s >= 86400 ? `${(s / 86400).toFixed(1)} ${T("天", "days")}` : `${(s / 3600).toFixed(1)} ${T("小时", "h")}`);
    const hs = (s) => (s / 3600).toFixed(1);
    $("#ni-f").innerHTML = tex(`t \\approx \\max\\left(\\frac{S}{B}, \\frac{S}{V}\\right) = \\max\\left(\\frac{${fmt(S)}\\ \\text{GB}}{${fmt(B)}\\ \\text{MB/s}}, \\frac{${fmt(S)}\\ \\text{GB}}{${V}\\ \\text{MB/s}}\\right) \\approx \\max(${hs(tDl)}, ${hs(tVal)})\\ \\text{h}`, true);
    typeset($("#ni-f"));
    const bottleneck = tDl > tVal ? T("网速", "bandwidth") : T("验证", "validation");
    $("#ni-s").innerHTML = `
      <div class="stat"><div class="k">${au ? T("到可用为止", "Until usable") : T("完成初始同步", "Initial sync done")}</div><div class="v acc">${h(t)}</div></div>
      <div class="stat"><div class="k">${T("瓶颈", "Bottleneck")}</div><div class="v">${bottleneck}</div></div>
      <div class="stat"><div class="k">${T("要先处理的数据", "Data before usable")}</div><div class="v">${fmt(S)} GB</div><div class="s">${au ? T(`快照 ≈ ${snap} GB + 其后约 ${fmt(sinceSnap)} GB 区块`, `snapshot ≈ ${snap} GB + ≈ ${fmt(sinceSnap)} GB of later blocks`) : T("截至 2026 年 9 月的全部原始区块", "all raw blocks as of Sept 2026")}</div></div>
      ${au ? `<div class="stat"><div class="k">${T("后台补验全部历史", "Background re-validation of history")}</div><div class="v">${h(Math.max((NET_2026.chainGB - sinceSnap) * 1000 / B, (NET_2026.chainGB - sinceSnap) * 1000 / V))}</div><div class="s">${T("完成后核对快照哈希", "then the snapshot hash is checked")}</div></div>` : ""}`;
  }
  ["#ni-b", "#ni-v"].forEach((s) => $(s).addEventListener("input", run));
  ["change", "click"].forEach((ev) => $("#ni-au").addEventListener(ev, run));
  run();
}
