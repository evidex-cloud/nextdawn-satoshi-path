// Main demo · policy-vs-consensus — a transaction tries to reach miners through a network with mixed relay policies.
// 120 relay nodes + 20 miners (5% hashrate each) on a random graph (8 outbound links per node, seeded PRNG).
// Each node runs one of three policies: Core 30+ defaults, a strict data filter (Knots-style), or permissive
// (relays anything consensus-valid). A node relays only what its policy accepts. We compute which miners the
// transaction reaches, the hashrate share s that will mine it, the expected wait 10/s minutes and P(mined within 1 h).
import { rng } from "./_btc.js";
import { seg, onSeg, slider, tex, typeset, pct } from "./_viz.js";

const N = 140, M = 20, SHARE = 0.05;

// which policy classes accept which transaction (consensus-invalid is refused by everyone)
const ACCEPT = {
  pay:    { core: true,  strict: true,  perm: true,  valid: true },
  opret:  { core: true,  strict: false, perm: true,  valid: true },
  lowfee: { core: false, strict: false, perm: true,  valid: true },
  dust:   { core: false, strict: false, perm: true,  valid: true },
  v4:     { core: false, strict: false, perm: true,  valid: true },
  bad:    { core: false, strict: false, perm: false, valid: false },
};

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">🛰️ ${T("混合政策网络：这笔交易能到达矿工吗？", "Mixed-policy network: does this transaction reach a miner?")} <small>${T("120 个转发节点 + 20 个矿工（各占 5% 算力）", "120 relay nodes + 20 miners (5% hashrate each)")}</small></div>
    <div class="demo-block">
      <div class="demo-label">${T("要广播的交易", "Transaction to broadcast")}</div>
      ${seg("ptx", [["pay", T("Alice 付款 5 sat/vB", "Alice's payment, 5 sat/vB")], ["opret", T("4 kB OP_RETURN", "4 kB OP_RETURN")], ["lowfee", T("0.05 sat/vB", "0.05 sat/vB")], ["dust", T("200 聪粉尘", "200-sat dust")], ["v4", T("版本号 4", "Version 4")], ["bad", T("双花（无效）", "Double spend (invalid)")]], "opret")}
    </div>
    <div class="demo-grid">
      <div class="demo-block">${slider("pn-s", T("转发节点：严格过滤", "Relay nodes: strict filter"), 0, 100, 1, 17)}${slider("pn-p", T("转发节点：宽松（转发一切有效交易）", "Relay nodes: permissive (relay anything valid)"), 0, 30, 1, 2)}</div>
      <div class="demo-block">${slider("pm-s", T("矿工算力：严格过滤", "Miner hashrate: strict filter"), 0, 100, 5, 10)}${slider("pm-p", T("矿工算力：宽松", "Miner hashrate: permissive"), 0, 100, 5, 5)}</div>
    </div>
    <div class="demo-block">
      <label class="demo-check"><input type="checkbox" id="pc-peer"> ${T("宽松节点彼此互联，发送者也连上其中一个", "Permissive nodes peer with each other, and the sender connects to one")}</label>
      <label class="demo-check"><input type="checkbox" id="pc-oob"> ${T("有一个 5% 矿池提供直接提交服务（接受任何有效交易）", "One 5% pool runs a direct-submission service (takes any valid transaction)")}</label>
    </div>
    <div class="demo-btns">
      <button type="button" class="demo-btn" id="pc-play">▶ ${T("播放传播过程", "Play the propagation")}</button>
      <button type="button" class="demo-btn" id="pc-new">🎲 ${T("换一张随机网络", "New random network")}</button>
    </div>
    <div id="pc-svg"></div>
    <div class="demo-meta">${T("你的钱包把交易交给 8 个随机节点，接受它的节点再转发给所有邻居。形状 = 政策：● Core 默认 ▲ 严格过滤 ◆ 宽松；大方块 = 矿工。颜色 = 结果：橙色 接收并转发，红色 收到但拒绝，灰色 没收到，绿色 矿工会打包。", "Your wallet hands the transaction to 8 random nodes; each node that accepts it relays it to all its neighbors. Shape = policy: ● Core default ▲ strict filter ◆ permissive; large squares = miners. Color = outcome: orange accepted and relayed, red heard but refused, grey never heard, green a miner that will include it.")}</div>
    <div class="stat-row" id="pc-stats"></div>
    <div id="pc-formula"></div>
    <div class="demo-log" id="pc-log"></div>
    <p class="demo-tip">${T("试试：选“4 kB OP_RETURN”，把严格过滤节点拉到 80%——多数情况下它照样到达约 90% 的算力，因为剩下的节点和矿工仍然连成一片；多点几次“换一张随机网络”，偶尔会碰上开局不利。再选“0.05 sat/vB”：Core 默认节点都拒绝它，只有勾上“宽松节点彼此互联”或“直接提交”才到得了矿工。最后选“双花”：没有任何一条路，因为这是共识问题。", "Try: pick “4 kB OP_RETURN” and drag strict relay nodes to 80% — it usually still reaches about 90% of hashrate, because the remaining nodes and the miners stay connected; press “new random network” a few times to meet the occasional unlucky start. Then pick “0.05 sat/vB”: every Core-default node refuses it, and it reaches a miner only once permissive nodes peer with each other or direct submission is on. Finally pick “double spend”: no road exists, because that is a consensus matter.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let tx = "opret", seed = 7, anim = 0;

  onSeg(root, "ptx", (v) => { tx = v; run(); });
  ["#pn-s", "#pn-p", "#pm-s", "#pm-p", "#pc-peer", "#pc-oob"].forEach((s) => $(s).addEventListener("input", () => run()));
  ["#pc-peer", "#pc-oob"].forEach((s) => $(s).addEventListener("change", () => run()));
  $("#pc-new").addEventListener("click", () => { seed = (seed * 48271 + 11) % 2147483647; run(); });
  $("#pc-play").addEventListener("click", () => run(true));

  function build(cfg) {
    const r = rng(seed);
    const cls = new Array(N);
    const aS = Math.min(M, Math.round(cfg.mS / 5)), aP = Math.min(M - aS, Math.round(cfg.mP / 5));
    for (let i = 0; i < M; i++) cls[i] = i < aS ? "strict" : i < aS + aP ? "perm" : "core";
    const idx = []; for (let v = M; v < N; v++) idx.push(v);
    for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
    const R = N - M, nS = Math.round((R * cfg.nS) / 100), nP = Math.min(R - nS, Math.round((R * cfg.nP) / 100));
    idx.forEach((v, j) => { cls[v] = j < nS ? "strict" : j < nS + nP ? "perm" : "core"; });
    const adj = Array.from({ length: N }, () => new Set());
    const link = (a, b) => { if (a !== b) { adj[a].add(b); adj[b].add(a); } };
    for (let v = 0; v < N; v++) for (let k = 0; k < 8; k++) link(v, Math.floor(r() * N));
    if (cfg.peer) {
      const perms = cls.map((c, v) => (c === "perm" ? v : -1)).filter((v) => v >= 0);
      if (perms.length > 1) for (const v of perms) for (let k = 0; k < 4; k++) link(v, perms[Math.floor(r() * perms.length)]);
    }
    // positions: 14 × 10 jittered grid, miners spread through it
    const order = []; for (let v = 0; v < N; v++) order.push(v);
    for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    const pos = new Array(N);
    order.forEach((v, k) => { const cx = k % 14, cy = Math.floor(k / 14); pos[v] = [30 + cx * 45 + (r() - 0.5) * 16, 24 + cy * 29 + (r() - 0.5) * 10]; });
    const entry = []; while (entry.length < 8) { const v = Math.floor(r() * N); if (!entry.includes(v)) entry.push(v); }
    if (cfg.peer) { const p = cls.findIndex((c, v) => v >= M && c === "perm"); const q = p >= 0 ? p : cls.indexOf("perm"); if (q >= 0 && !entry.includes(q)) entry[0] = q; }
    return { cls, adj, pos, entry };
  }

  function simulate(net, acc, oob) {
    const { cls, adj, entry } = net;
    const level = new Array(N).fill(-1), heard = new Array(N).fill(-1), parent = new Array(N).fill(-1);
    let frontier = [];
    for (const v of entry) { heard[v] = 0; if (acc[cls[v]]) { level[v] = 0; frontier.push(v); } }
    let d = 0;
    while (frontier.length) {
      const next = [];
      for (const v of frontier) for (const u of adj[v]) {
        if (heard[u] < 0) heard[u] = d + 1;
        if (level[u] < 0 && acc[cls[u]]) { level[u] = d + 1; parent[u] = v; next.push(u); }
      }
      frontier = next; d++;
    }
    const oobPool = M - 1; // the last miner slot runs the submission service when enabled
    const mines = [];
    for (let m = 0; m < M; m++) mines[m] = (level[m] >= 0) || (oob && m === oobPool && acc.valid);
    return { level, heard, parent, mines, depth: d, oobPool };
  }

  function shapes(net, res, upto) {
    const { cls, pos } = net;
    let g = "";
    for (let v = 0; v < N; v++) if (res.parent[v] >= 0 && res.level[v] <= upto) {
      const [x1, y1] = pos[res.parent[v]], [x2, y2] = pos[v];
      g += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" class="fx-line-hl"/>`;
    }
    for (let v = 0; v < N; v++) {
      const [x, y] = pos[v];
      const st = v < M && res.mines[v] && (res.level[v] < 0 || res.level[v] <= upto) ? "fx-fill-green"
        : res.level[v] >= 0 && res.level[v] <= upto ? "fx-fill-orange"
        : res.heard[v] >= 0 && res.heard[v] <= upto ? "fx-fill-red" : "fx-fill-muted";
      if (v < M) { g += `<rect x="${(x - 8).toFixed(1)}" y="${(y - 8).toFixed(1)}" width="16" height="16" rx="3" class="${st}"/><text x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}" text-anchor="middle" class="fx-t-sm">${cls[v] === "strict" ? "▲" : cls[v] === "perm" ? "◆" : ""}</text>`; continue; }
      if (cls[v] === "strict") g += `<path d="M${x.toFixed(1)},${(y - 7).toFixed(1)} L${(x + 7).toFixed(1)},${(y + 5).toFixed(1)} L${(x - 7).toFixed(1)},${(y + 5).toFixed(1)} z" class="${st}"/>`;
      else if (cls[v] === "perm") g += `<path d="M${x.toFixed(1)},${(y - 7).toFixed(1)} L${(x + 7).toFixed(1)},${y.toFixed(1)} L${x.toFixed(1)},${(y + 7).toFixed(1)} L${(x - 7).toFixed(1)},${y.toFixed(1)} z" class="${st}"/>`;
      else g += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5.5" class="${st}"/>`;
    }
    return `<svg viewBox="0 0 640 300" role="img" aria-label="${T("交易在混合政策网络中的传播", "Propagation through a mixed-policy network")}">${g}</svg>`;
  }

  function run(play = false) {
    const cfg = { nS: +$("#pn-s").value, nP: +$("#pn-p").value, mS: +$("#pm-s").value, mP: +$("#pm-p").value, peer: $("#pc-peer").checked, oob: $("#pc-oob").checked };
    if (cfg.nS + cfg.nP > 100) { cfg.nP = 100 - cfg.nS; $("#pn-p").value = cfg.nP; }
    if (cfg.mS + cfg.mP > 100) { cfg.mP = 100 - cfg.mS; $("#pm-p").value = cfg.mP; }
    $("#pn-s-v").textContent = `${cfg.nS}%`; $("#pn-p-v").textContent = `${cfg.nP}%`;
    $("#pm-s-v").textContent = `${cfg.mS}%`; $("#pm-p-v").textContent = `${cfg.mP}%`;
    const net = build(cfg), acc = ACCEPT[tx], res = simulate(net, acc, cfg.oob);
    const relays = net.cls.slice(M).length;
    const accepted = res.level.slice(M).filter((l) => l >= 0).length;
    const s = res.mines.filter(Boolean).length * SHARE;
    const viaOob = cfg.oob && acc.valid && res.level[res.oobPool] < 0;
    const wait = s > 0 ? 10 / s : Infinity, p1h = 1 - Math.pow(1 - s, 6);
    $("#pc-stats").innerHTML = `
      <div class="stat"><div class="k">${T("接收并转发的节点", "Relay nodes that accepted")}</div><div class="v">${accepted} / ${relays}</div><div class="s">${pct(accepted / relays, 0)}</div></div>
      <div class="stat"><div class="k">${T("会打包它的算力 s", "Hashrate that will mine it, s")}</div><div class="v ${s > 0 ? "pos" : "neg"}">${pct(s, 0)}</div><div class="s">${viaOob ? T("含直接提交的 5%", "includes 5% via direct submission") : T(`最远传了 ${Math.max(0, res.depth - 1)} 跳`, `furthest: ${Math.max(0, res.depth - 1)} hops`)}</div></div>
      <div class="stat"><div class="k">${T("平均等待", "Expected wait")}</div><div class="v acc">${isFinite(wait) ? (wait < 90 ? `${wait.toFixed(0)} ${T("分钟", "min")}` : `${(wait / 60).toFixed(1)} ${T("小时", "h")}`) : "∞"}</div></div>
      <div class="stat"><div class="k">${T("1 小时内被打包", "Mined within 1 hour")}</div><div class="v">${pct(p1h, 0)}</div></div>`;
    $("#pc-formula").innerHTML = s > 0
      ? tex(`\\mathbb{E}[\\text{${en ? "wait" : "等待"}}] = \\frac{10\\ \\text{min}}{s} = \\frac{10}{${s.toFixed(2)}} \\approx ${wait.toFixed(0)}\\ \\text{min}, \\qquad 1 - (1 - s)^6 = ${p1h.toFixed(2)}`, true)
      : tex(`s = 0 \\;\\Rightarrow\\; \\mathbb{E}[\\text{${en ? "wait" : "等待"}}] = \\infty`, true);
    typeset($("#pc-formula"));
    const lines = [];
    if (!acc.valid) lines.push(`<span class="bad">✗ ${T("这是共识问题：没有节点转发它，直接提交的矿池也不能收——含有它的区块会被全网拒绝。", "This is a consensus matter: no node relays it, and even a direct-submission pool can't take it — a block containing it would be rejected by the whole network.")}</span>`);
    else if (s >= 0.95) lines.push(`<span class="ok">✓ ${T("几乎所有算力都拿到了它：政策在这里没起作用。", "Almost all hashrate has it: policy makes no difference here.")}</span>`);
    else if (s > 0) lines.push(`<span class="warn">◐ ${T(`政策拖慢了它，但没拦住：${pct(s, 0)} 的算力会打包它，平均等 ${isFinite(wait) ? wait.toFixed(0) : "∞"} 分钟。`, `Policy slows it but doesn't stop it: ${pct(s, 0)} of hashrate will mine it, after about ${isFinite(wait) ? wait.toFixed(0) : "∞"} minutes on average.`)}</span>`);
    else lines.push(`<span class="bad">✗ ${T("在当前设置下，没有任何会打包它的矿工收得到它。它仍然有效：只要有一条路（宽松邻居或直接提交），就能进块。", "With these settings no miner that would include it can receive it. It is still valid: a single road (permissive peers or direct submission) is enough to get it into a block.")}</span>`);
    if (acc.valid && res.level.every((l) => l !== 0)) lines.push(`<span class="warn">${T("你的钱包把交易发给了 8 个随机节点，它们全都拒绝了。换一张随机网络试试，或者让宽松节点互联。", "Your wallet handed the transaction to 8 random nodes and all of them refused it. Try a new random network, or let permissive nodes peer with each other.")}</span>`);
    if (acc.valid && tx !== "pay") lines.push(`<span>${T(`拒绝它的节点，等它出现在区块里时仍会接受那个区块——只是得临时下载这笔交易，区块传播会慢一点。`, `Nodes that refused it will still accept the block that contains it — they just have to fetch the transaction late, which slows block relay a little.`)}</span>`);
    $("#pc-log").innerHTML = lines.join("");

    cancelAnimationFrame(anim);
    if (!play) { $("#pc-svg").innerHTML = shapes(net, res, 99); return; }
    let step = -1, last = 0;
    const tick = (t) => {
      if (!root.isConnected) return;
      if (t - last > 350) { step++; last = t; $("#pc-svg").innerHTML = shapes(net, res, step); }
      if (step < res.depth + 1) anim = requestAnimationFrame(tick);
    };
    anim = requestAnimationFrame(tick);
  }
  run();
}
