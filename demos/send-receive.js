// Main demo · send-receive — Alice picks a fee rate for the 209 vB payment and watches a simulated mempool.
// Model (illustrative, seeded): other transactions arrive in 5,000 vB packets with log-normal fee rates; blocks arrive after
// exponential waits (mean 10 min) and are filled greedily by fee rate up to 1,000,000 vB (= 4 M WU / 4).
// Alice's tx is included once it ranks inside a block; each later block adds a confirmation. RBF re-signs at double the rate.
import { rng, expSample } from "./_btc.js";
import { seg, onSeg, barChart, fmt } from "./_viz.js";
import { PAYMENT, PRICE_USD } from "./_cast.js";

const BLOCK_VB = 1000000, PACKET = 5000, VSIZE = PAYMENT.vsize;
const SCEN = {
  calm: { backlog: 0.4, start: 0.6, floor: 0.6, tau: 1, med: 1.5, sig: 0.9 },
  busy: { backlog: 6, start: 1.2, floor: 0.7, tau: 240, med: 4, sig: 0.8 },
  spike: { backlog: 25, start: 2.2, floor: 0.5, tau: 240, med: 20, sig: 0.7 },
};
const BANDS = [0, 1, 2, 4, 8, 16, 32, 64, Infinity];

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">📨 ${T("Alice 付款：选费率，等确认", "Alice pays: pick a fee rate, wait for confirmations")} <small>${T("模拟的交易池，209 vB 的真实交易体积", "simulated mempool, the real 209 vB transaction")}</small></div>
    <div class="demo-grid">
      <div class="demo-block"><div class="demo-label">${T("网络状况", "Network conditions")}</div>${seg("sr-c", [["calm", T("平静", "Calm")], ["busy", T("繁忙", "Busy")], ["spike", T("高峰", "Spike")]], "busy")}</div>
      <div class="demo-block"><label class="demo-label" for="sr-r">${T("Alice 的费率", "Alice's fee rate")}: <b id="sr-r-v"></b></label><input class="demo-slider" id="sr-r" type="range" min="0" max="100" step="1" value="57"></div>
    </div>
    <div class="demo-btns">
      <button class="demo-btn" id="sr-go">📡 ${T("签名并广播", "Sign and broadcast")}</button>
      <button class="demo-btn" id="sr-next">⛏️ ${T("下一个区块", "Next block")}</button>
      <button class="demo-btn" id="sr-six">⏩ ${T("一直等到 6 个确认", "Run to 6 confirmations")}</button>
      <button class="demo-btn" id="sr-rbf">🚀 ${T("RBF：费率翻倍重签", "RBF: re-sign at double the rate")}</button>
    </div>
    <div class="stat-row" id="sr-stats"></div>
    <div id="sr-chart"></div>
    <div class="demo-log" id="sr-log"></div>
    <p class="demo-tip">${T("在“繁忙”下先用 1 聪/vB 广播，连点几次“下一个区块”，看前面排着多少 vMB；再用 RBF 把费率翻倍几次，看它什么时候挤进区块。切到“高峰”再试 5 聪/vB：它可能要等好几个小时。出块间隔是随机的，同样的设置每次广播结果都不同。", "On “Busy”, broadcast at 1 sat/vB and click “Next block” a few times, watching how many vMB queue ahead of you; then double the rate with RBF a few times and see when it squeezes into a block. On “Spike”, try 5 sat/vB: it may wait for hours. Block intervals are random, so every broadcast plays out differently.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let cond = "busy", seed = 1, S = null;
  const rateOf = () => +(0.1 * Math.pow(1000, +$("#sr-r").value / 100)).toPrecision(2);

  function newPackets(r, sc, vb) {
    const out = [];
    for (let i = 0; i < Math.round(vb / PACKET); i++) {
      const z = Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
      out.push(Math.max(0.1, sc.med * Math.exp(sc.sig * z)));
    }
    return out;
  }
  function broadcast() {
    const sc = SCEN[cond], r = rng(seed++);
    S = { r, sc, t: 0, blocks: 0, rate: rateOf(), paid: 0, conf: 0, inBlock: null, pool: newPackets(r, sc, sc.backlog * 1e6), log: [] };
    S.paid = Math.ceil(S.rate * VSIZE);
    S.log.push(`<span class="warn">📡 ${T(`t = 0：广播 ${VSIZE} vB，费率 ${S.rate} 聪/vB，手续费 ${S.paid.toLocaleString("en-US")} 聪（≈ ${(Math.round(S.paid * PRICE_USD / 1e6) / 100).toFixed(2)} 美元）。Bob 看到“未确认”。`, `t = 0: broadcast ${VSIZE} vB at ${S.rate} sat/vB, fee ${S.paid.toLocaleString("en-US")} sats (≈ USD ${(Math.round(S.paid * PRICE_USD / 1e6) / 100).toFixed(2)}). Bob sees “unconfirmed”.`)}</span>`);
    draw();
  }
  function mine() {
    if (!S) broadcast();
    const dt = expSample(S.r, 10), sc = S.sc;
    const inflow = sc.floor + (sc.start - sc.floor) * Math.exp(-S.t / sc.tau); // MvB per 10 min
    S.pool.push(...newPackets(S.r, sc, inflow * 1e6 * dt / 10));
    S.t += dt; S.blocks++;
    S.pool.sort((a, b) => b - a);
    let used = 0, i = 0, minIncl = null, aliceIn = false;
    while (i < S.pool.length && used + PACKET <= BLOCK_VB) {
      if (!S.inBlock && !aliceIn && S.rate >= S.pool[i] && used + VSIZE <= BLOCK_VB) { aliceIn = true; used += VSIZE; minIncl = S.rate; continue; }
      used += PACKET; minIncl = S.pool[i]; i++;
    }
    if (!S.inBlock && !aliceIn && used + VSIZE <= BLOCK_VB) { aliceIn = true; minIncl = Math.min(minIncl ?? S.rate, S.rate); }
    S.pool.splice(0, i);
    const tt = S.t.toFixed(1), lo = minIncl == null ? "—" : minIncl.toFixed(1);
    if (aliceIn) {
      S.inBlock = S.blocks; S.conf = 1;
      S.log.push(`<span class="ok">⛏️ ${T(`区块 ${S.blocks}（t = ${tt} 分）：最低入块费率 ${lo} 聪/vB。✓ Alice 的交易被打包：1 个确认！`, `Block ${S.blocks} (t = ${tt} min): lowest rate included ${lo} sat/vB. ✓ Alice's transaction is in: 1 confirmation!`)}</span>`);
    } else if (S.inBlock) {
      S.conf++;
      S.log.push(`<span>⛏️ ${T(`区块 ${S.blocks}（t = ${tt} 分）：确认数 ${S.conf}`, `Block ${S.blocks} (t = ${tt} min): ${S.conf} confirmations`)}</span>`);
    } else {
      S.log.push(`<span>⛏️ ${T(`区块 ${S.blocks}（t = ${tt} 分）：最低入块费率 ${lo} 聪/vB，Alice 还在排队`, `Block ${S.blocks} (t = ${tt} min): lowest rate included ${lo} sat/vB; Alice still waiting`)}</span>`);
    }
  }
  function ahead() { return S ? S.pool.filter((x) => x > S.rate).length * PACKET : 0; }
  function draw() {
    if (!S) return;
    const a = ahead();
    const status = S.inBlock ? T(`${S.conf} 个确认`, `${S.conf} confirmation${S.conf > 1 ? "s" : ""}`) : T("未确认", "unconfirmed");
    $("#sr-stats").innerHTML = `
      <div class="stat"><div class="k">${T("状态", "Status")}</div><div class="v ${S.inBlock ? "pos" : "neg"}">${status}</div></div>
      <div class="stat"><div class="k">${T("已过时间", "Time elapsed")}</div><div class="v">${S.t < 120 ? S.t.toFixed(0) + T(" 分", " min") : (S.t / 60).toFixed(1) + T(" 小时", " h")}</div><div class="s">${S.blocks} ${T("个区块", "blocks")}</div></div>
      <div class="stat"><div class="k">${T("排在 Alice 前面", "Queued ahead of Alice")}</div><div class="v">${S.inBlock ? "—" : (a / 1e6).toFixed(2) + " vMB"}</div><div class="s">${S.inBlock ? "" : T(`约 ${Math.ceil(a / BLOCK_VB)} 个区块的量`, `≈ ${Math.ceil(a / BLOCK_VB)} blocks' worth`)}</div></div>
      <div class="stat"><div class="k">${T("已付手续费", "Fee paid")}</div><div class="v acc">${S.paid.toLocaleString("en-US")}</div><div class="s">${S.rate} ${T("聪/vB × 209 vB", "sat/vB × 209 vB")}</div></div>`;
    const bars = [];
    for (let b = 0; b < BANDS.length - 1; b++) {
      const lo = BANDS[b], hi = BANDS[b + 1];
      const v = S.pool.filter((x) => x >= lo && x < hi).length * PACKET / 1e6;
      const mine = !S.inBlock && S.rate >= lo && S.rate < hi;
      bars.push({ label: hi === Infinity ? `≥${lo}` : `${lo}–${hi}`, value: v, cls: mine ? 0 : 1 });
    }
    $("#sr-chart").innerHTML = barChart({ bars, H: 190, yfmt: (v) => fmt(v) }) +
      `<div class="demo-meta">${T("交易池里各费率段（聪/vB）排队的体积，单位 vMB；一个区块约装 1 vMB。橙色：Alice 所在的费率段。", "Queued size per fee-rate band (sat/vB), in vMB; one block holds about 1 vMB. Orange: Alice's band.")}</div>`;
    $("#sr-log").innerHTML = S.log.slice(-7).join("");
  }
  const showRate = () => { $("#sr-r-v").textContent = `${rateOf()} ${T("聪/vB", "sat/vB")} → ${Math.ceil(rateOf() * VSIZE).toLocaleString("en-US")} ${T("聪", "sats")}`; };
  $("#sr-r").addEventListener("input", showRate);
  $("#sr-go").addEventListener("click", broadcast);
  $("#sr-next").addEventListener("click", () => { mine(); draw(); });
  $("#sr-six").addEventListener("click", () => {
    if (!S) broadcast();
    let n = 0;
    while (S.conf < 6 && n < 150) { mine(); n++; }
    if (S.conf < 6) S.log.push(`<span class="bad">⏳ ${T(`又过了 ${n} 个区块仍未确认。费率太低：试试 RBF，或者耐心等高峰过去（节点约两周后会丢弃它，币回到 Alice 手里）。`, `Still unconfirmed after ${n} more blocks. The rate is too low: try RBF, or wait for the spike to pass (nodes drop it after about two weeks and the coins return to Alice).`)}</span>`);
    draw();
  });
  $("#sr-rbf").addEventListener("click", () => {
    if (!S) broadcast();
    if (S.inBlock) { S.log.push(`<span class="warn">${T("已经确认的交易不能再替换。", "A confirmed transaction can no longer be replaced.")}</span>`); draw(); return; }
    const old = S.paid;
    S.rate = +(S.rate * 2).toPrecision(3);
    S.paid = Math.ceil(S.rate * VSIZE);
    S.log.push(`<span class="warn">🚀 ${T(`RBF：用同样的两个输入重签，费率 ${S.rate} 聪/vB，手续费 ${S.paid.toLocaleString("en-US")} 聪（多付 ${(S.paid - old).toLocaleString("en-US")}）。节点用新版本替换旧版本。`, `RBF: re-signed with the same two inputs at ${S.rate} sat/vB, fee ${S.paid.toLocaleString("en-US")} sats (+${(S.paid - old).toLocaleString("en-US")}). Nodes replace the old version.`)}</span>`);
    draw();
  });
  onSeg(root, "sr-c", (v) => { cond = v; broadcast(); });
  showRate();
  broadcast();
}
