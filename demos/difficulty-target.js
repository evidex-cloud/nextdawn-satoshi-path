// Inline demo · difficulty-target — "hash below the target" made visible.
// Pick how many leading zero bits the target demands, hash thousands of real header-like messages with SHA256d,
// and compare the histogram of leading zero bits with the geometric law N / 2^j.
import { hash256, utf8, hex, targetToBits, bitsToTarget, MAX_TARGET } from "./_btc.js";
import { lineChart, slider, tex, typeset, fmt, texNum } from "./_viz.js";

const lz = (b) => { let n = 0; for (const x of b) { if (x === 0) { n += 8; continue; } n += Math.clz32(x) - 24; break; } return n; };

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">🎯 ${T("哈希落在目标值以下的概率", "How often does a hash land below the target?")}</div>
    <div class="demo-block">${slider("dt-k", T("目标要求的前导零比特数 k", "Leading zero bits the target demands, k"), 1, 20, 1, 12)}</div>
    <div class="kv" id="dt-kv"></div>
    <div class="demo-btns">
      <button class="demo-btn" id="dt-go">⛏️ ${T("真算 20,000 次 SHA256d", "Compute 20,000 real SHA256d hashes")}</button>
      <span class="demo-meta" id="dt-status"></span>
    </div>
    <div id="dt-chart"></div>
    <p class="demo-tip">${T("每多要求 1 个零比特，命中率就减半：对数刻度下，实测点沿着 N/2ʲ 这条直线一级级往下走，虚线右边的橙色点就是“达标”的哈希。比特币今天大约要求 79 个零比特——在这张图上要往右再走约 60 格。", "Each extra zero bit halves the hit rate: on the log scale the measured dots walk down the straight line N/2ʲ, and the orange dots right of the dashed line are the “winning” hashes. Bitcoin today demands about 79 zero bits — roughly 60 more steps to the right on this chart.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let counts = null, N = 0;

  function info() {
    const k = +$("#dt-k").value;
    $("#dt-k-v").textContent = k;
    const target = (1n << BigInt(256 - k)) - 1n;
    const bits = targetToBits(target);
    const compactT = bitsToTarget(bits);
    const D = Number(MAX_TARGET) / Number(compactT || 1n);
    const h = target.toString(16).padStart(64, "0");
    const z = h.match(/^0*/)[0].length;
    $("#dt-kv").innerHTML = `
      <span class="k">${T("目标值 T（十六进制）", "Target T (hex)")}</span><span class="v"><b style="color:var(--orange-ink)">${h.slice(0, z)}</b>${h.slice(z, z + 20)}…</span>
      <span class="k">${T("紧凑编码 bits", "Compact bits")}</span><span class="v hl">0x${bits.toString(16).padStart(8, "0")}</span>
      <span class="k">${T("单次命中概率", "Chance per hash")}</span><span class="v">${tex(`p \\approx 2^{-${k}} = ${texNum(2 ** -k)}`)}</span>
      <span class="k">${T("期望尝试次数", "Expected tries")}</span><span class="v">${tex(`1/p \\approx ${texNum(2 ** k)}`)}</span>
      <span class="k">${T("相当于比特币难度", "Equivalent Bitcoin difficulty")}</span><span class="v">${tex(`D = T_{\\max}/T \\approx ${texNum(D)}`)}</span>`;
    typeset($("#dt-kv"));
    draw();
  }
  function draw() {
    const k = +$("#dt-k").value;
    if (!counts) { $("#dt-chart").innerHTML = ""; return; }
    const maxJ = 20, obs = [];
    for (let j = 0; j <= maxJ; j++) obs.push([j, counts.slice(j).reduce((a, b) => a + b, 0)]);
    const hits = obs[k][1], expect = N / 2 ** k;
    $("#dt-chart").innerHTML = lineChart({
      series: [
        { f: (j) => N / 2 ** j, cls: 1, label: T("理论：N / 2ʲ", "Theory: N / 2ʲ") },
        { points: obs.filter(([j, c]) => c > 0 && j < k), cls: 1, dotsOnly: true, r: 4, label: T("实测（未达标）", "Measured (miss)") },
        { points: obs.filter(([j, c]) => c > 0 && j >= k), cls: 0, dotsOnly: true, r: 5, label: T("实测（达标）", "Measured (hit)") },
      ],
      xmin: 0, xmax: maxJ, logY: true, ymin: 0.5, H: 240, samples: 80,
      markers: [{ x: k, label: T(`目标：≥ ${k} 个零比特`, `target: ≥ ${k} zero bits`) }],
      xlabel: T("j = 前导零比特数（纵轴：至少有 j 个零比特的哈希个数，对数刻度）", "j = leading zero bits (y: hashes with at least j zero bits, log scale)"),
      xfmt: (v) => String(v), yfmt: (v) => fmt(v),
    }) +
      `<div class="demo-meta">${T(`在 ${N.toLocaleString()} 次哈希里，达标（≥ ${k} 个零比特）的有 <b>${hits}</b> 次；理论期望 ${fmt(expect)} 次。`, `Out of ${N.toLocaleString()} hashes, <b>${hits}</b> met the target (≥ ${k} zero bits); theory expects ${fmt(expect)}.`)}</div>`;
  }
  $("#dt-k").addEventListener("input", info);
  $("#dt-go").addEventListener("click", async () => {
    const btn = $("#dt-go"); btn.disabled = true;
    counts = new Array(257).fill(0); N = 0;
    const salt = Math.floor(Math.random() * 1e9);
    const t0 = performance.now();
    for (let chunk = 0; chunk < 10 && root.isConnected; chunk++) {
      for (let i = 0; i < 2000; i++) { counts[lz(hash256(utf8(`block by Carol · salt ${salt} · nonce ${N}`)))]++; N++; }
      $("#dt-status").textContent = `${N.toLocaleString()}…`;
      draw();
      await new Promise((r) => setTimeout(r));
    }
    $("#dt-status").textContent = T(`完成，用时 ${((performance.now() - t0) / 1000).toFixed(2)} 秒`, `done in ${((performance.now() - t0) / 1000).toFixed(2)} s`);
    btn.disabled = false;
  });
  info();
}
