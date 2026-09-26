// Main demo · consensus — a small network of nodes applying Bitcoin's two rules:
// (1) ignore any block that breaks a rule (and everything built on it); (2) among valid chains, follow the one with the most
// accumulated work, breaking ties by whichever tip was seen first. Scenarios: normal blocks, two blocks at once (temporary
// fork + reorg), and Mallory's invalid "100 BTC" coinbase that only Mallory's own modified node accepts.
import { rng } from "./_btc.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const NODES = [
    { key: "dave", name: T("Dave 的家用节点", "Dave's home node") },
    { key: "bob", name: T("Bob 的钱包节点", "Bob's wallet node") },
    { key: "exch", name: T("交易所节点", "Exchange node") },
    { key: "carol", name: T("Carol 的矿池", "Carol's pool"), miner: true },
    { key: "pool2", name: T("另一个矿池", "Another pool"), miner: true },
    { key: "mallory", name: T("Mallory 的节点（改过规则）", "Mallory's node (rules modified)"), miner: true, evil: true },
  ];
  root.innerHTML = `<div class="demo">
    <div class="demo-head">🌐 ${T("六个节点，一本账", "Six nodes, one ledger")} <small>${T("规则：先看有效，再比累计工作量", "rule: valid first, then most accumulated work")}</small></div>
    <div class="demo-btns">
      <button class="demo-btn" id="cs-one">⛏️ ${T("正常出一个块", "A normal block")}</button>
      <button class="demo-btn" id="cs-two">⚡ ${T("两个矿池同时出块", "Two pools find blocks at once")}</button>
      <button class="demo-btn" id="cs-bad">💰 ${T("Mallory 出块，奖励写成 100 BTC", "Mallory mines a block paying itself 100 BTC")}</button>
      <button class="demo-btn" id="cs-badx">⛏️×3 ${T("Mallory 在无效块上继续挖 3 块", "Mallory mines 3 more on top of it")}</button>
      <button class="demo-btn" id="cs-reset">↺ ${T("重置", "Reset")}</button>
    </div>
    <div id="cs-tree" class="chart"></div>
    <div class="demo-block"><div class="demo-label">${T("每个节点现在跟随哪条链", "Which chain each node follows now")}</div><div class="kv" id="cs-nodes"></div></div>
    <div class="demo-log" id="cs-log"></div>
    <p class="demo-tip">${T("先点“两个矿池同时出块”：节点按先收到谁分成两派。再点“正常出一个块”：较长的一支胜出，另一支的块成为孤块，所有诚实节点自动重组。然后让 Mallory 写 100 BTC，再在上面挖 3 块：那一支明明更长、工作量更多，诚实节点却连看都不看。", "First press “two pools find blocks at once”: nodes split by which block reached them first. Then press “a normal block”: the longer branch wins, the other block goes stale, and every honest node reorganizes automatically. Then let Mallory write 100 BTC and mine 3 more on top: that branch is longer and has more work, yet honest nodes won't even look at it.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let blocks, nodes, seq, r, nextId;

  function reset() {
    r = rng(42); seq = 0; nextId = 101;
    blocks = new Map([["100", { id: "100", parent: null, h: 100, miner: "—", valid: true, lane: 0 }]]);
    nodes = NODES.map((n) => ({ ...n, seen: new Map([["100", 0]]), tip: "100" }));
    $("#cs-log").innerHTML = "";
    log(T("起点：所有节点都在第 100 块上达成一致。", "Start: every node agrees on block 100."), "");
    render();
  }
  function log(t, cls) { const l = $("#cs-log"); l.insertAdjacentHTML("afterbegin", `<div class="${cls}">${t}</div>`); while (l.children.length > 6) l.lastChild.remove(); }

  const chain = (id) => { const out = []; while (id) { out.push(id); id = blocks.get(id).parent; } return out; };
  function accepts(node, id) { // valid in this node's eyes, with every ancestor seen and acceptable
    for (const b of chain(id)) { if (!node.seen.has(b)) return false; if (!blocks.get(b).valid && !node.evil) return false; }
    return true;
  }
  function chooseTip(node) {
    let best = node.tip, bw = -1, bs = Infinity;
    for (const [id, when] of node.seen) {
      if (!accepts(node, id)) continue;
      const w = blocks.get(id).h; // equal difficulty everywhere → work ∝ number of blocks
      if (w > bw || (w === bw && when < bs)) { best = id; bw = w; bs = when; }
    }
    return best;
  }
  function addBlock(parent, miner, valid) {
    const p = blocks.get(parent); const id = String(nextId++);
    const siblings = [...blocks.values()].filter((b) => b.parent === parent);
    const lane = siblings.length === 0 ? p.lane : Math.max(...[...blocks.values()].map((b) => b.lane)) + 1;
    blocks.set(id, { id, parent, h: p.h + 1, miner, valid, lane });
    return id;
  }
  function deliver(order) { // order: array of [nodeIndex, blockId] in arrival order
    const before = nodes.map((n) => n.tip);
    for (const [i, id] of order) if (!nodes[i].seen.has(id)) nodes[i].seen.set(id, ++seq);
    nodes.forEach((n, i) => {
      n.tip = chooseTip(n);
      const old = before[i];
      if (n.tip !== old && !chain(n.tip).includes(old)) {
        const dropped = chain(old).filter((b) => !chain(n.tip).includes(b));
        log(T(`${n.name}：发现更重的有效链，重组！放弃块 #${dropped.map((d) => blocks.get(d).h).join(", #")}（其中的交易回到交易池）。`, `${n.name}: found a heavier valid chain — reorg! Dropped block #${dropped.map((d) => blocks.get(d).h).join(", #")} (its transactions return to the mempool).`), "warn");
      }
    });
  }
  const honestMajorityTip = () => nodes.find((n) => n.key === "dave").tip;

  function normal() {
    const i = r() < 0.5 ? 3 : 4; const miner = nodes[i];
    const id = addBlock(miner.tip, miner.name, true);
    deliver(nodes.map((_, j) => [j, id]));
    log(T(`${miner.name} 在自己的链尖上挖出第 ${blocks.get(id).h} 块，全网收到并验证通过。`, `${miner.name} mined block ${blocks.get(id).h} on its own tip; every node received and validated it.`), "ok");
    render();
  }
  function two() {
    const a = addBlock(nodes[3].tip, nodes[3].name, true), b = addBlock(nodes[4].tip, nodes[4].name, true);
    // nodes near Carol hear A first, nodes near the other pool hear B first
    deliver([[0, a], [1, a], [3, a], [5, a], [2, b], [4, b], [0, b], [1, b], [3, b], [5, b], [2, a], [4, a]]);
    log(T(`两个矿池几乎同时挖出第 ${blocks.get(a).h} 块。Dave、Bob、Carol 先收到 A，交易所和另一个矿池先收到 B：网络暂时分成两派，各自先跟随先到的那一块。`, `Two pools found block ${blocks.get(a).h} almost simultaneously. Dave, Bob, and Carol heard A first; the exchange and the other pool heard B first. The network is briefly split, each node following the block it saw first.`), "warn");
    render();
  }
  function bad() {
    const m = nodes[5];
    const id = addBlock(m.tip, "Mallory", false);
    deliver(nodes.map((_, j) => [j, id]));
    log(T(`Mallory 挖出第 ${blocks.get(id).h} 块，币基交易给自己写了 100 BTC（上限是 3.125 BTC + 手续费）。工作量是真的，但诚实节点检查规则后直接拒绝；只有 Mallory 自己改过规则的节点接受。`, `Mallory mined block ${blocks.get(id).h} with a coinbase paying 100 BTC (the limit is 3.125 BTC + fees). The work is real, but honest nodes check the rules and reject it; only Mallory's own modified node accepts it.`), "bad");
    render();
  }
  function badx() {
    const m = nodes[5];
    if (blocks.get(m.tip).valid) { log(T("Mallory 当前跟随的是有效链。先点“Mallory 出块，奖励写成 100 BTC”。", "Mallory is currently on the valid chain. First press “Mallory mines a block paying itself 100 BTC”."), ""); return; }
    let t = m.tip; for (let k = 0; k < 3; k++) t = addBlock(t, "Mallory", true);
    const ids = chain(t).filter((x) => !chain(honestMajorityTip()).includes(x));
    deliver(nodes.flatMap((_, j) => ids.map((id) => [j, id])));
    const hm = blocks.get(t).h, hh = blocks.get(honestMajorityTip()).h;
    log(T(`Mallory 的分支长到第 ${hm} 块，诚实链在第 ${hh} 块。${hm > hh ? "它更长、累计工作量也更多，" : ""}可它建在一个无效块上，所以对诚实节点来说它根本不算一条链。Mallory 烧掉的电全部白费。`, `Mallory's branch reaches block ${hm}; the honest chain is at ${hh}. ${hm > hh ? "It is longer and carries more accumulated work, " : ""}but it sits on an invalid block, so to honest nodes it is not a chain at all. All of Mallory's electricity was wasted.`), "bad");
    render();
  }

  function render() {
    const all = [...blocks.values()];
    const minH = 100, maxH = Math.max(...all.map((b) => b.h)), lanes = Math.max(...all.map((b) => b.lane)) + 1;
    const W = Math.max(620, 60 + (maxH - minH + 1) * 78), H = 30 + lanes * 62;
    const X = (h) => 20 + (h - minH) * 78, Y = (l) => 20 + l * 62;
    const best = chain(honestMajorityTip());
    let g = "";
    for (const b of all) if (b.parent) { const p = blocks.get(b.parent); g += `<line x1="${X(p.h) + 58}" y1="${Y(p.lane) + 20}" x2="${X(b.h)}" y2="${Y(b.lane) + 20}" class="${b.valid ? "fx-line" : "fx-line-bad fx-dash"}"/>`; }
    for (const b of all) {
      const inv = !b.valid || chain(b.id).some((x) => !blocks.get(x).valid);
      const cls = inv ? "fx-bad" : best.includes(b.id) ? "fx-ok" : "fx-box2";
      g += `<rect x="${X(b.h)}" y="${Y(b.lane)}" width="58" height="40" rx="7" class="${cls}"/><text x="${X(b.h) + 29}" y="${Y(b.lane) + 18}" text-anchor="middle" class="fx-t-b">#${b.h}</text><text x="${X(b.h) + 29}" y="${Y(b.lane) + 33}" text-anchor="middle" class="fx-t-sm">${!b.valid ? "100 BTC" : inv ? T("无效链", "invalid") : best.includes(b.id) ? T("主链", "main") : T("孤块", "stale")}</text>`;
    }
    $("#cs-tree").innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${T("区块树", "block tree")}">${g}</svg>`;
    $("#cs-nodes").innerHTML = nodes.map((n) => {
      const tb = blocks.get(n.tip), onBest = n.tip === honestMajorityTip();
      const invalid = chain(n.tip).some((x) => !blocks.get(x).valid);
      return `<span class="k">${n.name}</span><span class="v">${T("链尖", "tip")} #${tb.h} ${invalid ? `<span class="tag bad">${T("跟着无效链", "on an invalid chain")}</span>` : onBest ? `<span class="tag ok">${T("与 Dave 一致", "agrees with Dave")}</span>` : `<span class="tag hl">${T("在另一支上", "on the other branch")}</span>`}</span>`;
    }).join("");
  }

  $("#cs-one").addEventListener("click", normal);
  $("#cs-two").addEventListener("click", two);
  $("#cs-bad").addEventListener("click", bad);
  $("#cs-badx").addEventListener("click", badx);
  $("#cs-reset").addEventListener("click", reset);
  reset();
}
