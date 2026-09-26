// Inline demo · hashing-birthday — find real collisions of SHA-256 truncated to b bits.
// Messages "Satoshi Path · try #i · salt s" are hashed with real SHA-256 and cut to their first b bits;
// the first repeated value is a collision. Repeated trials give an empirical CDF to compare with the
// birthday bound P(k) ≈ 1 − e^(−k²/2N), N = 2^b.
import { sha256, hex, utf8 } from "./_btc.js";
import { slider, lineChart, tex, typeset, fmt } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">🎂 ${T("生日攻击：亲手找一次碰撞", "Birthday attack: find a collision yourself")} <small>${T("真实 SHA-256，只保留前 b 个比特", "real SHA-256, truncated to its first b bits")}</small></div>
    <div class="demo-block">${slider("hb-b", T("保留的比特数 b", "Bits kept, b"), 12, 32, 1, 24)}</div>
    <div class="kv" id="hb-kv"></div>
    <div class="demo-btns">
      <button type="button" class="demo-btn" id="hb-one">🔍 ${T("找一次碰撞", "Find one collision")}</button>
      <button type="button" class="demo-btn" id="hb-many">🔁 ${T("连找 20 次", "Repeat 20 times")}</button>
      <span class="demo-meta" id="hb-status"></span>
    </div>
    <div id="hb-found"></div>
    <div id="hb-chart"></div>
    <p class="demo-tip">${T("看什么：b = 24 时，输出有 1,680 万种，可通常几千次就撞上了，和 1.18√N ≈ 4,800 差不多。每加 2 个比特，所需次数只翻一倍，而不是翻四倍。按这个规律推到 256 比特，就是 2¹²⁸。", "What to notice: at b = 24 there are 16.8 million possible outputs, yet a collision usually shows up within a few thousand tries — close to 1.18√N ≈ 4,800. Every 2 extra bits only double the work instead of quadrupling it. Follow that rule up to 256 bits and you get 2¹²⁸.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let trials = [];

  const prefix = (h, b) => (((h[0] << 24) | (h[1] << 16) | (h[2] << 8) | h[3]) >>> 0) >>> (32 - b);

  function info() {
    const b = +$("#hb-b").value, N = 2 ** b;
    $("#hb-b-v").textContent = b;
    $("#hb-kv").innerHTML = `
      <span class="k">${T("可能的输出", "Possible outputs")}</span><span class="v">${tex(`N = 2^{${b}} = ${N.toLocaleString("en-US")}`)}</span>
      <span class="k">${T("50% 碰撞所需", "50% collision after")}</span><span class="v hl">${tex(`k \\approx 1.18\\sqrt{N} \\approx ${Math.round(1.1774 * Math.sqrt(N)).toLocaleString("en-US")}`)}</span>
      <span class="k">${T("平均第一次碰撞", "First collision, on average")}</span><span class="v">${tex(`\\sqrt{\\pi N/2} \\approx ${Math.round(Math.sqrt((Math.PI * N) / 2)).toLocaleString("en-US")}`)}</span>
      <span class="k">${T("对比：命中指定指纹", "Compare: hit a given fingerprint")}</span><span class="v">${tex(`N = ${fmt(N)}`)} ${T("次", "tries")}</span>`;
    typeset($("#hb-kv"));
  }

  async function findOne(b, salt) {
    const seen = new Map();
    for (let i = 0; ; i++) {
      const msg = `Satoshi Path · try #${i} · salt ${salt}`;
      const h = sha256(utf8(msg)), v = prefix(h, b);
      if (seen.has(v)) return { k: i + 1, m1: seen.get(v).msg, h1: seen.get(v).h, m2: msg, h2: h };
      seen.set(v, { msg, h });
      if (i % 4000 === 3999) { await new Promise((r) => setTimeout(r)); if (!root.isConnected) return null; }
    }
  }

  function chart(b) {
    const N = 2 ** b, kmax = 3.2 * Math.sqrt(N);
    const sorted = [...trials].sort((x, y) => x - y);
    $("#hb-chart").innerHTML = lineChart({
      series: [
        { f: (k) => 1 - Math.exp(-(k * k) / (2 * N)), cls: 1, label: T("理论：1 − e^(−k²/2N)", "Theory: 1 − e^(−k²/2N)") },
        { points: sorted.map((k, i) => [k, (i + 1) / sorted.length]), cls: 0, dotsOnly: true, r: 4, label: T("实测：找到碰撞时已算的次数", "Measured: tries when the collision was found") },
      ],
      xmin: 0, xmax: kmax, ymin: 0, ymax: 1, H: 220, xlabel: T("已算的输入个数 k", "inputs hashed so far, k"), yfmt: (v) => `${Math.round(v * 100)}%`,
      markers: [{ x: Math.sqrt(N), label: "√N" }],
    }) + (sorted.length ? `<div class="demo-meta">${T(`${sorted.length} 次实验，平均 ${Math.round(sorted.reduce((s, x) => s + x, 0) / sorted.length).toLocaleString("en-US")} 次找到碰撞；理论平均 ${Math.round(Math.sqrt((Math.PI * N) / 2)).toLocaleString("en-US")}。`, `${sorted.length} trial(s), collision after ${Math.round(sorted.reduce((s, x) => s + x, 0) / sorted.length).toLocaleString("en-US")} tries on average; theory says ${Math.round(Math.sqrt((Math.PI * N) / 2)).toLocaleString("en-US")}.`)}</div>` : "");
  }

  function showFound(r, b) {
    const hx = Math.floor(b / 4);
    const mark = (h) => `<mark>${hex(h).slice(0, hx)}</mark>${hex(h).slice(hx, 24)}…`;
    $("#hb-found").innerHTML = `<div class="demo-log">
      <div class="ok">✅ ${T(`第 ${r.k.toLocaleString("en-US")} 次撞上了：两条不同的消息，前 ${b} 个比特完全相同`, `Collision on try ${r.k.toLocaleString("en-US")}: two different messages whose first ${b} bits match`)}</div>
      <div><code>${r.m1}</code><br><span class="demo-out-sm">${mark(r.h1)}</span></div>
      <div><code>${r.m2}</code><br><span class="demo-out-sm">${mark(r.h2)}</span></div>
      <div class="demo-meta">${T("完整的 256 比特指纹当然不同；只有被截短保留的部分撞上了。", "The full 256-bit fingerprints still differ; only the kept part matches.")}</div>
    </div>`;
  }

  async function go(count) {
    const b = +$("#hb-b").value;
    root.querySelectorAll("button").forEach((x) => (x.disabled = true));
    trials = count === 1 ? trials : [];
    for (let t = 0; t < count && root.isConnected; t++) {
      $("#hb-status").textContent = T(`计算中… 第 ${t + 1} 次`, `hashing… trial ${t + 1}`);
      const r = await findOne(b, Math.floor(Math.random() * 1e9));
      if (!r) return;
      trials.push(r.k);
      showFound(r, b);
      chart(b);
    }
    $("#hb-status").textContent = "";
    root.querySelectorAll("button").forEach((x) => (x.disabled = false));
  }
  $("#hb-b").addEventListener("input", () => { trials = []; $("#hb-found").innerHTML = ""; info(); chart(+$("#hb-b").value); });
  $("#hb-one").addEventListener("click", () => go(1));
  $("#hb-many").addEventListener("click", () => go(20));
  info();
  chart(24);
}
