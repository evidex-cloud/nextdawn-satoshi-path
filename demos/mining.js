// Main demo · mining — a real SHA256d miner running in your browser.
// A toy 80-byte header (Alice's txid as the Merkle root) is hashed with SHA256d while the nonce counts up.
// A "block" is found when the displayed hash has at least k leading zero bits (target T = 2^(256−k) − 1).
// Mine many blocks to compare the measured tries with the geometric law: mean 2^k, P(tries > x·2^k) ≈ e^(−x).
import { hash256, hex, reverse, serializeHeader, targetToBits } from "./_btc.js";
import { ALICE_TX } from "./_cast.js";
import { lineChart, slider, fmt } from "./_viz.js";

const lzBytes = (d) => { let n = 0; for (let i = 31; i >= 0; i--) { const x = d[i]; if (x === 0) { n += 8; continue; } n += Math.clz32(x) - 24; break; } return n; };
const REAL = 5.7e23; // expected hashes per block at difficulty ≈ 132.76 T (Sept 2026)
const SUP = { "-": "⁻", 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };
const sci = (v) => { if (!isFinite(v) || v <= 0) return "—"; if (v < 1e4) return String(+v.toPrecision(3)); const [m, e] = v.toExponential(1).split("e"); return `${m}×10${String(+e).replace(/./g, (c) => SUP[c])}`; };

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">⛏️ ${T("浏览器里的真 SHA-256 矿机", "A real SHA-256 miner in your browser")} <small>${T("每次尝试 = 对 80 字节区块头做一次 SHA256d", "each try = one SHA256d of an 80-byte header")}</small></div>
    <div class="demo-block">${slider("mn-k", T("难度：哈希至少要有 k 个前导零比特", "Difficulty: the hash needs at least k leading zero bits"), 4, 22, 1, 16)}<div class="demo-meta" id="mn-kinfo"></div></div>
    <div class="demo-btns">
      <button class="demo-btn" id="mn-one">⛏️ ${T("挖 1 个块", "Mine 1 block")}</button>
      <button class="demo-btn" id="mn-many">⛏️×20 ${T("连挖 20 个块", "Mine 20 blocks")}</button>
      <button class="demo-btn" id="mn-stop">⏹ ${T("停止", "Stop")}</button>
      <button class="demo-btn" id="mn-clear">↺ ${T("清空记录", "Clear results")}</button>
    </div>
    <div class="kv" id="mn-live"></div>
    <div class="stat-row" id="mn-stats"></div>
    <div id="mn-chart"></div>
    <p class="demo-tip">${T("先用 k = 16 连挖 20 个块：有的块几千次就中，有的要二三十万次，但平均接近 2¹⁶ = 65,536。k 每加 1，平均次数翻一倍。最后看看按你设备的速度，独自挖出一个真实比特币区块要多少年。", "Mine 20 blocks at k = 16: some take a few thousand tries, some a quarter of a million, yet the average lands near 2¹⁶ = 65,536. Each +1 on k doubles the average. Then see how many years your device would need to mine one real Bitcoin block alone.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let k = 16, running = false, stop = false, results = [], rate = 0, totalTries = 0, totalSec = 0;
  const header = { version: 0x20000000, prev: "00000000839a8e6886ab5951d76f411475428afc90947ee320161bbf18eb6048", merkleRoot: ALICE_TX.txid, time: 1790380800, bits: 0x1f00ffff, nonce: 0 };

  function info() {
    $("#mn-k-v").textContent = k;
    const tgt = (1n << BigInt(256 - k)) - 1n;
    $("#mn-kinfo").textContent = T(`目标值 T = 2^${256 - k} − 1（bits 0x${targetToBits(tgt).toString(16).padStart(8, "0")}）。单次命中概率 p = 2^−${k}，期望尝试 1/p = ${(2 ** k).toLocaleString("en-US")} 次。比特币今天约相当于 k ≈ 79。`, `Target T = 2^${256 - k} − 1 (bits 0x${targetToBits(tgt).toString(16).padStart(8, "0")}). Chance per try p = 2^−${k}; expected tries 1/p = ${(2 ** k).toLocaleString("en-US")}. Bitcoin today is roughly k ≈ 79.`);
  }

  function stats() {
    const n = results.length, mean = n ? results.reduce((a, b) => a + b, 0) / n : 0;
    const secsReal = rate ? REAL / rate : 0;
    $("#mn-stats").innerHTML = `
      <div class="stat"><div class="k">${T("已挖出的块", "Blocks found")}</div><div class="v acc">${n}</div></div>
      <div class="stat"><div class="k">${T("平均尝试次数", "Average tries")}</div><div class="v">${n ? fmt(mean) : "—"}</div><div class="s">${T("理论", "theory")} 2^${k} = ${fmt(2 ** k)}</div></div>
      <div class="stat"><div class="k">${T("你的设备速度", "Your device's speed")}</div><div class="v">${rate ? fmt(rate) + " H/s" : "—"}</div></div>
      <div class="stat"><div class="k">${T("独自挖一个真实区块", "One real block, solo")}</div><div class="v">${rate ? sci(secsReal / 3.156e7) + T(" 年", " yr") : "—"}</div><div class="s">${T("5.7×10²³ 次 ÷ 你的速度", "5.7×10²³ tries ÷ your speed")}</div></div>`;
    if (n >= 3) {
      const xs = results.map((x) => x / 2 ** k).sort((a, b) => a - b);
      const pts = xs.map((x, i) => [x, 1 - (i + 1) / n]);
      $("#mn-chart").innerHTML = lineChart({
        series: [
          { f: (x) => Math.exp(-x), cls: 1, label: T("理论：P(尝试 > x·2ᵏ) = e⁻ˣ", "Theory: P(tries > x·2ᵏ) = e⁻ˣ") },
          { points: [[0, 1], ...pts], cls: 0, dots: true, label: T("你挖的块（实测）", "Your blocks (measured)") },
        ],
        xmin: 0, xmax: Math.max(3, Math.ceil(xs[n - 1])), ymin: 0, ymax: 1, H: 220,
        xlabel: T("x = 尝试次数 ÷ 2ᵏ（纵轴：尝试次数超过 x·2ᵏ 的比例）", "x = tries ÷ 2ᵏ (y: share of blocks that needed more than x·2ᵏ tries)"),
        yfmt: (v) => Math.round(v * 100) + "%", xfmt: (v) => String(v),
      });
    } else $("#mn-chart").innerHTML = "";
  }

  function live(nonce, h, zeros, tries, best) {
    const z = Math.floor(zeros / 4), bz = Math.floor(best.zeros / 4);
    $("#mn-live").innerHTML = `
      <span class="k">nonce</span><span class="v">${nonce.toLocaleString("en-US")}</span>
      <span class="k">${T("当前哈希", "Current hash")}</span><span class="v">${h.slice(0, z)}${h.slice(z, 40)}…</span>
      <span class="k">${T("本轮最好的哈希", "Best hash this round")}</span><span class="v hl"><span style="color:var(--green)">${best.h.slice(0, bz)}</span>${best.h.slice(bz, 40)}… (${best.zeros})</span>
      <span class="k">${T("本轮尝试", "Tries this round")}</span><span class="v">${tries.toLocaleString("en-US")}</span>`;
  }

  async function mine(count) {
    if (running) return; running = true; stop = false;
    for (let b = 0; b < count && !stop && root.isConnected; b++) {
      header.time = 1790380800 + Math.floor(Math.random() * 1e6); // like a new template: fresh search space each block
      const bytes = serializeHeader(header), dv = new DataView(bytes.buffer, bytes.byteOffset, 80);
      let nonce = 0, tries = 0, best = { zeros: -1, h: "" }, last = null; const t0 = performance.now();
      search: while (!stop && root.isConnected) {
        for (let j = 0; j < 5000; j++) {
          dv.setUint32(76, nonce, true); const d = hash256(bytes); tries++; last = d;
          const zeros = lzBytes(d);
          if (zeros > best.zeros) best = { zeros, h: hex(reverse(d)) };
          if (zeros >= k) { live(nonce, hex(reverse(d)), zeros, tries, best); break search; }
          nonce = (nonce + 1) >>> 0;
        }
        const dt = (performance.now() - t0) / 1000; if (dt > 0.2) rate = tries / dt;
        live(nonce, hex(reverse(last)), lzBytes(last), tries, best);
        await new Promise((r) => setTimeout(r));
      }
      const dt = (performance.now() - t0) / 1000; totalTries += tries; totalSec += dt; if (totalSec > 0.03 && totalTries > 5000) rate = totalTries / totalSec;
      if (!stop && root.isConnected) results.push(tries);
      stats();
      await new Promise((r) => setTimeout(r));
    }
    running = false;
  }

  $("#mn-k").addEventListener("input", () => { k = +$("#mn-k").value; info(); results = []; stats(); });
  $("#mn-one").addEventListener("click", () => mine(1));
  $("#mn-many").addEventListener("click", () => mine(20));
  $("#mn-stop").addEventListener("click", () => { stop = true; });
  $("#mn-clear").addEventListener("click", () => { results = []; stats(); });
  info(); stats();
  live(0, "", 0, 0, { zeros: 0, h: "—" });
}
