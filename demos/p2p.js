// Main demo · p2p — gossip propagation on a random peer graph, simulated event by event and animated as SVG.
// Transactions use Bitcoin's real three-step relay (inv → getdata → tx) with a random "trickle" delay per announcement;
// blocks use BIP152 compact-block relay (up to 3 high-bandwidth peers get it pushed at once, the rest via announce → fetch).
// Toggles: an invalid transaction (every honest node validates and drops it), and an eclipse attack on Dave's node.
import { lineChart, seg, onSeg, slider, fmt } from "./_viz.js";
import { rng, expSample } from "./_btc.js";
import { ALICE_TX } from "./_cast.js";

const W = 640, H = 380;
const INV_BYTES = 61;                       // 24-byte message header + 1-byte count + 36-byte inventory entry
const TX_BYTES = 24 + ALICE_TX.total;       // Alice's 371-byte transaction plus the message header
const CMPCT_BYTES = 24 + 80 + 8 + 3 + 6 * 3000 + 250; // header, nonce, count, 3,000 short IDs, prefilled coinbase

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);

  root.innerHTML = `<div class="demo">
    <div class="demo-head">📡 ${T("八卦传播模拟器", "Gossip propagation simulator")} <small>${T("随机对等网络 · 逐事件模拟 · 真实的 inv → getdata → tx 流程", "random peer graph · event by event · the real inv → getdata → tx flow")}</small></div>
    <div class="demo-block"><div class="demo-label">${T("广播什么", "What is broadcast")}</div>
      ${seg("pp-msg", [["tx", T("Alice 的交易", "Alice's transaction")], ["block", T("一个新区块（致密区块）", "A new block (compact)")], ["bad", T("Mallory 的无效交易", "Mallory's invalid tx")]], "tx")}</div>
    <div class="demo-block"><div class="demo-label">${T("Dave 的家用节点", "Dave's home node")}</div>
      ${seg("pp-ecl", [["off", T("正常连接", "Normal peers")], ["on", T("被日蚀：邻居全是 Mallory", "Eclipsed: every peer is Mallory")], ["one", T("被日蚀，但还有 1 个诚实邻居", "Eclipsed, but 1 honest peer left")]], "off")}</div>
    <div class="demo-grid">
      <div class="demo-block">${slider("pp-n", T("诚实节点数", "Honest nodes"), 20, 120, 10, 60)}</div>
      <div class="demo-block">${slider("pp-d", T("每个节点主动连出的邻居数", "Outbound connections per node"), 1, 8, 1, 3)}</div>
      <div class="demo-block">${slider("pp-lat", T("单程网络延迟（毫秒）", "One-way network latency (ms)"), 20, 300, 10, 80)}</div>
      <div class="demo-block">${slider("pp-tr", T("交易广播的平均随机等待（秒）", "Mean random wait before announcing a tx (s)"), 0, 5, 0.5, 2)}</div>
    </div>
    <div class="demo-btns">
      <button class="demo-btn" id="pp-play" type="button">▶ ${T("播放传播过程", "Play the propagation")}</button>
      <button class="demo-btn" id="pp-new" type="button">🎲 ${T("换一张随机网络", "New random network")}</button>
      <span class="demo-meta" id="pp-clock"></span>
    </div>
    <div id="pp-svg"></div>
    <div class="stat-row" id="pp-stats"></div>
    <div class="demo-meta" id="pp-note"></div>
    <div id="pp-chart"></div>
    <p class="demo-tip">${T("先把“出站连接数”拉到 1：网络会断成几块，有的节点永远收不到。再调回 8，看“90% 节点收到”的时间几乎不随节点数增长。最后打开日蚀：只要 Dave 还剩 1 个诚实邻居，就能收到 Alice 的交易。", "First drag “outbound connections” down to 1: the network falls apart and some nodes never hear anything. Back at 8, notice that the time to reach 90% barely grows with the node count. Then turn on the eclipse: as long as Dave keeps a single honest peer, Alice's transaction still reaches Dave.")}</p>
  </div>`;

  const $ = (s) => root.querySelector(s);
  let msg = "tx", ecl = "off", seed = 11, net = null, res = null, anim = 0;

  onSeg(root, "pp-msg", (v) => { msg = v; rerun(); });
  onSeg(root, "pp-ecl", (v) => { ecl = v; rebuild(); });
  ["#pp-n", "#pp-d"].forEach((s) => $(s).addEventListener("input", rebuild));
  ["#pp-lat", "#pp-tr"].forEach((s) => $(s).addEventListener("input", rerun));
  $("#pp-new").addEventListener("click", () => { seed += 1; rebuild(); });
  $("#pp-play").addEventListener("click", play);

  // ---------- network ----------
  function build(nHonest, d) {
    const r = rng(seed);
    const DAVE = { x: W - 64, y: H / 2 };
    const nodes = [{ x: 56, y: H / 2, role: "src" }, { x: DAVE.x, y: DAVE.y, role: "dave" }];
    let tries = 0;
    while (nodes.length < nHonest && tries++ < 30000) {
      const x = 18 + r() * (W - 36), y = 18 + r() * (H - 36);
      const far = nodes.every((p) => (p.x - x) ** 2 + (p.y - y) ** 2 > 24 * 24);
      const clear = (x - DAVE.x) ** 2 + (y - DAVE.y) ** 2 > 74 * 74;
      if (far && clear) nodes.push({ x, y, role: "honest" });
    }
    if (ecl !== "off") for (let k = 0; k < 6; k++) {
      const a = (k / 6) * 2 * Math.PI + 0.5;
      nodes.push({ x: DAVE.x + 46 * Math.cos(a), y: DAVE.y + 46 * Math.sin(a), role: "mal" });
    }
    const n = nodes.length, adj = nodes.map(() => new Set());
    const link = (a, b) => { if (a !== b) { adj[a].add(b); adj[b].add(a); } };
    const honest = nodes.map((_, i) => i).filter((i) => nodes[i].role !== "mal");
    const others = honest.filter((i) => i > 1);
    for (const i of honest) {
      if (i === 1 && ecl !== "off") continue;
      const pool = honest.filter((j) => j !== i && !(ecl !== "off" && j === 1));
      for (let k = 0; k < d && pool.length; k++) link(i, pool.splice(Math.floor(r() * pool.length), 1)[0]);
    }
    if (ecl !== "off") {
      nodes.forEach((p, m) => { if (p.role !== "mal") return; link(m, 1); for (let k = 0; k < 2; k++) link(m, others[Math.floor(r() * others.length)]); });
      if (ecl === "one") link(1, others[Math.floor(r() * others.length)]);
    }
    const lf = new Map();
    const key = (a, b) => (a < b ? a * 1000 + b : b * 1000 + a);
    adj.forEach((s, a) => s.forEach((b) => { if (!lf.has(key(a, b))) lf.set(key(a, b), 0.5 + r()); }));
    return { nodes, adj: adj.map((s) => [...s]), lf: (a, b) => lf.get(key(a, b)) || 1 };
  }

  // ---------- event-driven gossip ----------
  function simulate() {
    const r = rng(seed * 7 + 3);
    const lat = +$("#pp-lat").value / 1000, trickle = +$("#pp-tr").value;
    const n = net.nodes.length;
    const got = new Array(n).fill(Infinity), from = new Array(n).fill(-1), rejected = new Array(n).fill(false), asked = new Array(n).fill(false);
    const cnt = { inv: 0, getdata: 0, data: 0 };
    const q = [];
    const L = (a, b) => lat * net.lf(a, b);
    function receive(i, t, src) {
      if (got[i] <= t) return;
      got[i] = t; from[i] = src;
      if (msg === "bad" && i !== 0) { rejected[i] = true; return; }        // honest node: validation fails → drop, never relay
      if (net.nodes[i].role === "mal") return;                             // Mallory's nodes swallow honest traffic
      net.adj[i].forEach((j, k) => {
        if (j === src) return;
        if (msg === "block") {
          if (k < 3) q.push({ t: t + 0.005 + L(i, j), type: "data", to: j, from: i });   // high-bandwidth push (BIP152)
          else q.push({ t: t + 0.05 + L(i, j), type: "inv", to: j, from: i });           // announce after full validation
        } else {
          const wait = trickle > 0 ? expSample(r, trickle) : 0;                          // Poisson "trickle" timer
          q.push({ t: t + 0.005 + wait + L(i, j), type: "inv", to: j, from: i });
        }
      });
    }
    receive(0, 0, -1);
    let guard = 0;
    while (q.length && guard++ < 200000) {
      let m = 0;
      for (let k = 1; k < q.length; k++) if (q[k].t < q[m].t) m = k;
      const e = q[m]; q[m] = q[q.length - 1]; q.pop();
      if (e.type === "inv") {
        cnt.inv++;
        if (got[e.to] < Infinity || asked[e.to]) continue;
        asked[e.to] = true; cnt.getdata++;
        q.push({ t: e.t + 2 * L(e.to, e.from), type: "data", to: e.to, from: e.from });
      } else { cnt.data++; receive(e.to, e.t, e.from); }
    }
    const honestIdx = net.nodes.map((_, i) => i).filter((i) => net.nodes[i].role !== "mal");
    const times = honestIdx.filter((i) => got[i] < Infinity && !rejected[i]).map((i) => got[i]).sort((a, b) => a - b);
    const tEnd = Math.max(0.001, ...honestIdx.filter((i) => got[i] < Infinity).map((i) => got[i]));
    return { got, from, rejected, cnt, times, honest: honestIdx.length, tEnd };
  }

  // ---------- drawing ----------
  function draw() {
    const N = net.nodes;
    let g = "";
    net.adj.forEach((ps, a) => ps.forEach((b) => { if (a < b) g += `<line x1="${N[a].x.toFixed(1)}" y1="${N[a].y.toFixed(1)}" x2="${N[b].x.toFixed(1)}" y2="${N[b].y.toFixed(1)}" class="fx-grid"/>`; }));
    N.forEach((p, i) => { if (res.from[i] >= 0) { const s = N[res.from[i]]; g += `<line data-e="${i}" x1="${s.x.toFixed(1)}" y1="${s.y.toFixed(1)}" x2="${p.x.toFixed(1)}" y2="${p.y.toFixed(1)}" class="fx-line-hl" opacity="0"/>`; } });
    N.forEach((p, i) => {
      const rr = p.role === "honest" ? 6 : 9;
      g += `<circle data-n="${i}" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${rr}" class="fx-box2"/>`;
      if (p.role === "dave") g += `<circle cx="${p.x}" cy="${p.y}" r="13" class="fx-line-blue"/><text x="${p.x}" y="${p.y + 30}" text-anchor="middle" class="fx-t-blue">Dave</text>`;
      if (p.role === "src") g += `<text x="${p.x}" y="${p.y - 16}" text-anchor="middle" class="fx-t-b">${msg === "bad" ? "Mallory" : msg === "block" ? T("矿工 Carol", "Carol (miner)") : "Alice"}</text>`;
    });
    $("#pp-svg").innerHTML = `<div class="chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${T("点对点网络图", "Peer-to-peer network graph")}">${g}</svg></div>`;
  }
  function nodeClass(i, t) {
    const p = net.nodes[i];
    if (p.role === "mal") return "fx-fill-red";
    if (i === 0) return msg === "bad" ? "fx-fill-red" : "fx-fill-green";
    if (res.got[i] > t) return p.role === "dave" ? "fx-blue" : "fx-box2";
    return res.rejected[i] ? "fx-bad" : "fx-fill-orange";
  }
  function paint(t) {
    root.querySelectorAll("[data-n]").forEach((c) => c.setAttribute("class", nodeClass(+c.getAttribute("data-n"), t)));
    root.querySelectorAll("[data-e]").forEach((l) => l.setAttribute("opacity", res.got[+l.getAttribute("data-e")] <= t ? "0.9" : "0"));
    const shown = t === Infinity ? res.tEnd : t;
    $("#pp-clock").textContent = `t = ${shown.toFixed(msg === "block" ? 3 : 2)} s`;
  }
  function play() {
    const my = ++anim, t0 = performance.now(), dur = 4000, tEnd = res.tEnd * 1.02;
    const raf = typeof requestAnimationFrame === "function" ? requestAnimationFrame : (cb) => setTimeout(cb, 16);
    const step = () => {
      if (my !== anim || !root.isConnected) return;
      const f = Math.min(1, (performance.now() - t0) / dur);
      paint(f * tEnd);
      if (f < 1) raf(step);
    };
    paint(0);
    raf(step);
  }

  function stats() {
    const { times, honest, cnt, got, rejected } = res;
    const q = (p) => { const k = Math.ceil(p * honest) - 1; return k < times.length ? times[k] : null; };
    const sec = (v) => (v == null ? T("到不了", "never") : `${v.toFixed(msg === "block" ? 3 : 2)} s`);
    const bytes = msg === "block" ? (cnt.inv + cnt.getdata) * INV_BYTES + cnt.data * CMPCT_BYTES : (cnt.inv + cnt.getdata) * INV_BYTES + cnt.data * TX_BYTES;
    const dave = got[1] < Infinity && !rejected[1] ? sec(got[1]) : T("收不到", "never");
    const unreached = honest - times.length;
    if (msg === "bad") {
      const saw = rejected.filter(Boolean).length;
      $("#pp-stats").innerHTML = `
        <div class="stat"><div class="k">${T("见过这笔无效交易的节点", "Nodes that saw the invalid tx")}</div><div class="v neg">${saw} / ${honest - 1}</div><div class="s">${T("都是 Mallory 的直接邻居", "all direct neighbors of Mallory")}</div></div>
        <div class="stat"><div class="k">${T("继续转发它的节点", "Nodes that relayed it on")}</div><div class="v pos">0</div><div class="s">${T("验证失败，直接丢弃", "failed validation, dropped")}</div></div>
        <div class="stat"><div class="k">${T("消息数 inv / getdata / tx", "Messages inv / getdata / tx")}</div><div class="v">${cnt.inv} / ${cnt.getdata} / ${cnt.data}</div></div>`;
      $("#pp-note").innerHTML = T("每个节点先按全部规则验证，再决定转不转发。垃圾消息最多骚扰第一圈邻居，然后就停下了。", "Every node checks the full rules before relaying. Junk reaches the first ring of neighbors and stops there.");
    } else {
      $("#pp-stats").innerHTML = `
        <div class="stat"><div class="k">${T("50% 节点收到", "50% of nodes reached")}</div><div class="v acc">${sec(q(0.5))}</div></div>
        <div class="stat"><div class="k">${T("90% 节点收到", "90% of nodes reached")}</div><div class="v acc">${sec(q(0.9))}</div></div>
        <div class="stat"><div class="k">${T("最后一个节点", "Last node")}</div><div class="v ${unreached ? "neg" : ""}">${unreached ? `${unreached} ${T("个到不了", "unreached")}` : sec(times[times.length - 1])}</div></div>
        <div class="stat"><div class="k">${T("Dave 收到", "Dave received it")}</div><div class="v ${got[1] < Infinity ? "pos" : "neg"}">${dave}</div></div>
        <div class="stat"><div class="k">${msg === "block" ? T("通告 / 请求 / 致密区块", "announce / request / compact block") : "inv / getdata / tx"}</div><div class="v">${cnt.inv} / ${cnt.getdata} / ${cnt.data}</div><div class="s">≈ ${bytes >= 1e6 ? (bytes / 1e6).toFixed(2) + " MB" : fmt(bytes / 1000) + " kB"} ${T("总流量", "in total")}</div></div>`;
      const eclNote = ecl === "on" ? T("Dave 的所有连接都通向 Mallory 的节点，它们什么都不转发：Dave 看不到 Alice 的交易，Mallory 还可以给 Dave 看一条过时的链。", "Every one of Dave's connections leads to a Mallory node that relays nothing: Dave never sees Alice's transaction, and Mallory could show Dave a stale chain.")
        : ecl === "one" ? T("Mallory 包围了 Dave，但漏掉了 1 条诚实连接。消息沿着这条缝钻了进来：日蚀攻击必须切断全部连接才算成功。", "Mallory surrounds Dave but missed one honest link, and the message slips through it. An eclipse only works if it cuts every connection.")
        : msg === "block" ? T(`高带宽邻居不等询问就直接推送致密区块，所以有些副本是重复的（${cnt.data} 份致密区块，${times.length} 个节点）。BIP152 用一点重复换来速度：不用等随机延迟，也不用多跑往返。`, `High-bandwidth peers push the compact block without being asked, so some copies are redundant (${cnt.data} compact blocks for ${times.length} nodes). BIP152 trades a little duplication for speed: no random waits and no extra round trips.`)
        : T(`每个节点只完整下载一次数据（${cnt.data} 次），重复的只是几十字节的通告（${cnt.inv} 条 inv）。这就是“先通告、后索取”的意义。`, `Each node downloads the full data once (${cnt.data} times in total); the redundancy is only in tiny announcements (${cnt.inv} invs). That is the point of “announce first, fetch on demand”.`);
      $("#pp-note").innerHTML = eclNote;
    }
    const pts = [[0, 0]];
    res.times.forEach((t, k) => pts.push([t, ((k + 1) / honest) * 100]));
    $("#pp-chart").innerHTML = lineChart({
      series: [{ points: pts, cls: 0, label: T("已收到的诚实节点比例（%）", "Share of honest nodes reached (%)"), area: true }],
      xmin: 0, xmax: res.tEnd * 1.05, ymin: 0, ymax: 100, H: 200,
      hlines: [{ y: 50, label: "50%" }, { y: 90, label: "90%" }],
      xlabel: T("时间（秒）", "time (s)"), xfmt: (v) => v.toFixed(msg === "block" ? 2 : 1), yfmt: (v) => v + "%",
    });
  }

  function rerun() { anim++; res = simulate(); draw(); paint(Infinity); stats(); }
  function rebuild() {
    $("#pp-n-v").textContent = $("#pp-n").value;
    $("#pp-d-v").textContent = $("#pp-d").value;
    net = build(+$("#pp-n").value, +$("#pp-d").value);
    rerun();
  }
  const lab = () => { $("#pp-lat-v").textContent = $("#pp-lat").value; $("#pp-tr-v").textContent = $("#pp-tr").value; };
  ["#pp-lat", "#pp-tr"].forEach((s) => $(s).addEventListener("input", lab));
  lab();
  rebuild();
}
