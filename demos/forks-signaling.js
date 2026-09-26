// Inline demo · forks-signaling — one BIP9-style signaling window, simulated block by block.
// Choose a threshold (95% BIP9 default · 90% Speedy Trial · 55% BIP-110) and the share p of hashrate that signals.
// "Mine a window" draws 2016 blocks (each signals with probability p) and checks count ≥ k = ⌈θ·2016⌉.
// The chart shows the exact binomial probability P(X ≥ k) that one window locks in, as a function of p.
import { rng } from "./_btc.js";
import { seg, onSeg, slider, lineChart, tex, typeset, pct } from "./_viz.js";

const W = 2016;
const LF = [0];
for (let i = 1; i <= W; i++) LF[i] = LF[i - 1] + Math.log(i);
// exact binomial upper tail P(X ≥ k), X ~ Bin(2016, p), summed in log space
export function lockInProb(p, k) {
  if (p <= 0) return k <= 0 ? 1 : 0;
  if (p >= 1) return 1;
  const lp = Math.log(p), lq = Math.log1p(-p);
  let s = 0;
  for (let j = k; j <= W; j++) s += Math.exp(LF[W] - LF[j] - LF[W - j] + j * lp + (W - j) * lq);
  return Math.min(1, s);
}

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const TH = { bip9: 0.95, st: 0.9, b110: 0.55 };
  root.innerHTML = `<div class="demo">
    <div class="demo-head">🚦 ${T("一个信号窗口：2016 个区块里有多少在发信号？", "One signaling window: how many of 2016 blocks signal?")}</div>
    <div class="demo-block">
      <div class="demo-label">${T("门槛", "Threshold")}</div>
      ${seg("fsth", [["bip9", T("BIP9 默认 95%", "BIP9 default 95%")], ["st", T("Speedy Trial 90%", "Speedy Trial 90%")], ["b110", T("BIP-110 55%", "BIP-110 55%")]], "bip9")}
    </div>
    <div class="demo-block">${slider("fs-p", T("发信号的算力占比 p", "Share of hashrate signaling, p"), 0, 100, 0.5, 94)}</div>
    <div class="demo-btns">
      <button type="button" class="demo-btn" id="fs-one">⛏️ ${T("挖一个窗口（2016 块）", "Mine one window (2016 blocks)")}</button>
      <button type="button" class="demo-btn" id="fs-year">📅 ${T("挖一年（26 个窗口）", "Mine a year (26 windows)")}</button>
    </div>
    <div id="fs-grid"></div>
    <div class="demo-log" id="fs-log"></div>
    <div id="fs-tex"></div>
    <div id="fs-chart"></div>
    <p class="demo-tip">${T("把 p 放在门槛附近（比如 95% 门槛配 94%、95%、96%），多挖几个窗口：差 1% 的算力，结果就从“几乎不可能”跳到“几乎必然”。这就是一小撮矿工能否决 95% 部署的原因。", "Put p right next to the threshold (try 94%, 95% and 96% against 95%) and mine several windows: one percentage point of hashrate flips the result from “almost never” to “almost always”. That is why a small group of miners could veto a 95% deployment.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let th = "bip9", seed = 11, tally = { n: 0, ok: 0 };

  onSeg(root, "fsth", (v) => { th = v; $("#fs-p").value = String(Math.round(TH[v] * 100) - 1); tally = { n: 0, ok: 0 }; info(); $("#fs-grid").innerHTML = ""; $("#fs-log").innerHTML = ""; });
  $("#fs-p").addEventListener("input", () => { tally = { n: 0, ok: 0 }; info(); });

  const kOf = () => Math.ceil(TH[th] * W - 1e-9);

  function mineWindow() {
    const r = rng(seed++), p = +$("#fs-p").value / 100, bits = new Uint8Array(W);
    let c = 0;
    for (let i = 0; i < W; i++) { bits[i] = r() < p ? 1 : 0; c += bits[i]; }
    return { bits, c };
  }
  function drawGrid(bits) {
    const cols = 48, cw = 12, ch = 7;
    let g = "";
    for (let i = 0; i < W; i++) g += `<rect x="${(i % cols) * cw}" y="${Math.floor(i / cols) * ch}" width="${cw - 2}" height="${ch - 2}" rx="1" class="${bits[i] ? "fx-fill-orange" : "fx-fill-muted"}"/>`;
    $("#fs-grid").innerHTML = `<svg viewBox="0 0 ${cols * cw} ${Math.ceil(W / cols) * ch}" role="img" aria-label="${T("2016 个区块的信号情况", "Signals in 2016 blocks")}">${g}</svg>`;
  }
  function info() {
    const p = +$("#fs-p").value / 100, k = kOf(), P = lockInProb(p, k);
    $("#fs-p-v").textContent = `${(p * 100).toFixed(1)}%`;
    const mean = W * p, sd = Math.sqrt(W * p * (1 - p));
    $("#fs-tex").innerHTML = tex(`k = \\lceil ${TH[th]} \\times 2016 \\rceil = ${k}, \\quad \\mathbb{E}[X] = ${mean.toFixed(1)} \\pm ${sd.toFixed(1)}, \\quad P(X \\ge ${k}) = ${P < 1e-4 && P > 0 ? P.toExponential(1).replace("e", "\\times 10^{") + "}" : (P * 100).toFixed(1) + "\\%"}`, true)
      + `<div class="demo-meta">${T(`按这个 p，半年（13 个窗口）内至少锁定一次的概率 ${pct(1 - Math.pow(1 - P, 13))}，一年（26 个窗口）内 ${pct(1 - Math.pow(1 - P, 26))}。`, `At this p, the chance of locking in at least once within six months (13 windows) is ${pct(1 - Math.pow(1 - P, 13))}, within a year (26 windows) ${pct(1 - Math.pow(1 - P, 26))}.`)}</div>`;
    typeset($("#fs-tex"));
    const lo = Math.max(0, TH[th] - 0.08), hi = Math.min(1, TH[th] + 0.05);
    $("#fs-chart").innerHTML = lineChart({
      series: [{ f: (x) => lockInProb(x, k), cls: 0, label: T("单个窗口锁定的概率 P(X ≥ k)", "Chance one window locks in, P(X ≥ k)") }],
      xmin: lo, xmax: hi, ymin: 0, ymax: 1, H: 220, samples: 90,
      markers: [{ x: TH[th], label: `θ = ${Math.round(TH[th] * 100)}%` }, { x: p, label: "p" }].filter((m) => m.x >= lo && m.x <= hi),
      xlabel: T("发信号的算力占比 p", "Share of hashrate signaling, p"), xfmt: (v) => `${Math.round(v * 100)}%`, yfmt: (v) => `${Math.round(v * 100)}%`,
    });
  }
  $("#fs-one").addEventListener("click", () => {
    const { bits, c } = mineWindow(), k = kOf(), ok = c >= k;
    tally.n++; if (ok) tally.ok++;
    drawGrid(bits);
    $("#fs-log").innerHTML = `<span class="${ok ? "ok" : "bad"}">${ok ? "✓ LOCKED_IN" : "✗ STARTED"} · ${T(`这个窗口有 ${c} 个区块发信号，门槛 ${k}（差 ${ok ? 0 : k - c}）。`, `${c} blocks signaled in this window; the threshold is ${k} (short by ${ok ? 0 : k - c}).`)}</span><span>${T(`本设置下已挖 ${tally.n} 个窗口，锁定 ${tally.ok} 次。`, `Windows mined with these settings: ${tally.n}; locked in: ${tally.ok}.`)}</span>`;
  });
  $("#fs-year").addEventListener("click", () => {
    const k = kOf(); let first = -1, counts = [], last = null;
    for (let w = 0; w < 26; w++) { const m = mineWindow(); counts.push(m.c); last = m.bits; if (first < 0 && m.c >= k) first = w + 1; }
    drawGrid(last);
    $("#fs-log").innerHTML = `<span class="${first > 0 ? "ok" : "bad"}">${first > 0 ? T(`✓ 第 ${first} 个窗口锁定（约第 ${first * 2} 周）。`, `✓ Locked in at window ${first} (about week ${first * 2}).`) : T("✗ 一整年都没锁定：部署超时失败（FAILED）。", "✗ No lock-in all year: the deployment times out (FAILED).")}</span><span>${T("26 个窗口的发信号区块数：", "Signaling blocks in the 26 windows: ")}${counts.join(", ")}</span>`;
  });
  info();
}
