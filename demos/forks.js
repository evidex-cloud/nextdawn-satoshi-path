// Main demo · forks — old nodes vs new nodes after a rule change, simulated block by block.
// Every node follows the valid chain with the most blocks (equal work per block), breaking ties by first seen.
// Soft fork: some old-miner blocks break the new rule → invalid to new nodes, valid to old nodes.
// Hard fork: some new-miner blocks use the loosened rule → valid to new nodes, invalid to old nodes.
// Each block is mined by a new-rule miner with probability h, else by an old-rule miner; each miner extends the tip
// that its own rules consider best. We draw the block tree and count splits, stale blocks and reorgs.
import { rng } from "./_btc.js";
import { seg, onSeg, slider } from "./_viz.js";

const MAXB = 48;

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const PRESETS = {
    taproot: { type: "soft", h: 95, x: 0 },
    weak: { type: "soft", h: 30, x: 40 },
    b110: { type: "soft", h: 3, x: 100 },
    hard90: { type: "hard", h: 90, x: 60, clean: false },
    bch: { type: "hard", h: 10, x: 60, clean: true },
  };
  root.innerHTML = `<div class="demo">
    <div class="demo-head">🍴 ${T("分叉模拟器：老节点与新节点各自看到哪条链？", "Fork simulator: which chain do old and new nodes follow?")} <small>${T("每个节点都跟随它认为有效的最长链", "every node follows the longest chain it considers valid")}</small></div>
    <div class="demo-block">
      <div class="demo-label">${T("情景预设（数值为示意）", "Presets (illustrative settings)")}</div>
      ${seg("fkp", [["taproot", T("顺利的软分叉", "Smooth soft fork")], ["weak", T("支持不足的软分叉", "Under-supported soft fork")], ["b110", T("BIP-110 式 UASF", "BIP-110-style UASF")], ["hard90", T("90% 算力的硬分叉", "Hard fork with 90%")], ["bch", T("少数派硬分叉", "Minority hard fork")]], "weak")}
    </div>
    <div class="demo-block">
      <div class="demo-label">${T("改动类型", "Kind of change")}</div>
      ${seg("fkt", [["soft", T("软分叉（收紧）", "Soft fork (tighten)")], ["hard", T("硬分叉（放宽）", "Hard fork (loosen)")]], "soft")}
    </div>
    <div class="demo-grid">
      <div class="demo-block">${slider("fk-h", T("运行新规则的算力 h", "Hashrate running the new rules, h"), 0, 100, 1, 30)}</div>
      <div class="demo-block">${slider("fk-x", "", 0, 100, 5, 40)}</div>
    </div>
    <label class="demo-check"><input type="checkbox" id="fk-clean"> ${T("硬分叉时：分叉后的第一个块必须用到新规则（比特币现金的“分叉块”要求，确保干净分裂）", "Hard fork: the first block after the fork must use the new rule (Bitcoin Cash's “fork block” requirement, which forces a clean split)")}</label>
    <div class="demo-btns">
      <button type="button" class="demo-btn" id="fk-1">⛏️ ${T("挖 1 个块", "Mine 1 block")}</button>
      <button type="button" class="demo-btn" id="fk-10">⛏️×10 ${T("挖 10 个块", "Mine 10 blocks")}</button>
      <button type="button" class="demo-btn" id="fk-r">↺ ${T("重新开始", "Restart")}</button>
    </div>
    <div id="fk-svg"></div>
    <div class="demo-meta">${T("方块 = 区块。橙色：新规则矿工挖的；灰色：旧规则矿工挖的；红色：违反新规则（软分叉）；蓝色：用到了放宽的规则（硬分叉）。上排是只有新节点承认的分支，下排是只有老节点承认的分支，最下面是被抛弃的陈旧块。", "Squares are blocks. Orange: mined by a new-rule miner; grey: by an old-rule miner; red: breaks the new rule (soft fork); blue: uses the loosened rule (hard fork). The top row is a branch only new nodes accept, the bottom row a branch only old nodes accept, and the last row holds abandoned stale blocks.")}</div>
    <div class="stat-row" id="fk-stats"></div>
    <div class="demo-log" id="fk-log"></div>
    <p class="demo-tip">${T("先用“支持不足的软分叉”挖 20 个块：违规块被多数算力接受，执行新规则的节点被甩到一条慢链上。把 h 拉到 70% 再重来：违规块变成陈旧块，老节点只经历短暂的重组。最后切到“硬分叉”，即使 h = 90%，只要还有旧规则矿工，链就一分为二。", "Start with “under-supported soft fork” and mine 20 blocks: the majority accepts the rule-breaking blocks and the enforcing nodes are left on a slow chain. Raise h to 70% and restart: rule-breaking blocks go stale and old nodes only see short reorgs. Finally switch to “hard fork”: even at h = 90%, as long as any old-rule miner remains, the chain splits in two.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let type = "soft", seed = 3, r, blocks, tipO, tipN, log, stats;

  function reset() {
    r = rng(seed);
    blocks = [{ id: 0, parent: -1, h: 0, byNew: true, bad: false, uses: false, vO: true, vN: true }];
    tipO = 0; tipN = 0; log = []; stats = { reorgO: 0, reorgN: 0, deepO: 0, vanished: 0 };
    draw();
  }
  const anc = (a, b) => { // common ancestor of blocks a and b
    const seen = new Set(); for (let x = a; x >= 0; x = blocks[x].parent) seen.add(x);
    for (let y = b; y >= 0; y = blocks[y].parent) if (seen.has(y)) return y;
    return 0;
  };
  const best = (key) => { let t = 0; for (const b of blocks) if (b[key] && b.h > blocks[t].h) t = b.id; return t; };

  function mine() {
    if (blocks.length >= MAXB) return false;
    const h = +$("#fk-h").value / 100, x = +$("#fk-x").value / 100;
    const byNew = r() < h, parent = byNew ? tipN : tipO, P = blocks[parent];
    const bad = type === "soft" && !byNew && r() < x;
    const clean = type === "hard" && $("#fk-clean").checked;
    const uses = type === "hard" && byNew && (r() < x || (clean && parent === 0));
    const b = { id: blocks.length, parent, h: P.h + 1, byNew, bad, uses, vO: P.vO && !uses, vN: P.vN && !bad && !(clean && parent === 0 && !uses) };
    blocks.push(b);
    const nO = best("vO"), nN = best("vN");
    const who = byNew ? T("新规则矿工", "A new-rule miner") : T("旧规则矿工", "An old-rule miner");
    let msg = `#${b.h} · ${who}${bad ? T("打包了一笔违反新规则的交易", " included a transaction that breaks the new rule") : uses ? T("用上了放宽的新规则", " used the loosened new rule") : T("出了一个块", " found a block")}`;
    if (bad) msg += T("，新节点拒绝它", "; new nodes reject it");
    if (uses) msg += T("，老节点拒绝它", "; old nodes reject it");
    for (const [side, prev, next] of [["O", tipO, nO], ["N", tipN, nN]]) {
      const ca = anc(prev, next);
      if (ca !== prev) {
        const depth = blocks[prev].h - blocks[ca].h;
        if (side === "O") {
          stats.reorgO++; stats.deepO = Math.max(stats.deepO, depth);
          let lost = false; for (let y = prev; y !== ca; y = blocks[y].parent) if (blocks[y].bad) lost = true;
          if (lost) stats.vanished++;
          msg += T(`；老节点重组了 ${depth} 个块${lost ? "，一笔曾经“已确认”的违规交易消失了" : ""}`, `; old nodes reorg ${depth} block${depth > 1 ? "s" : ""}${lost ? ", and a rule-breaking transaction they showed as confirmed vanishes" : ""}`);
        } else { stats.reorgN++; msg += T(`；新节点重组了 ${depth} 个块`, `; new nodes reorg ${depth} block${depth > 1 ? "s" : ""}`); }
      }
    }
    tipO = nO; tipN = nN;
    log.unshift(msg); log = log.slice(0, 6);
    return true;
  }

  function draw() {
    const onO = new Set(), onN = new Set();
    for (let x = tipO; x >= 0; x = blocks[x].parent) onO.add(x);
    for (let x = tipN; x >= 0; x = blocks[x].parent) onN.add(x);
    const lane = (b) => (onO.has(b.id) && onN.has(b.id) ? 1 : onN.has(b.id) ? 0 : onO.has(b.id) ? 2 : 3);
    const maxH = Math.max(12, ...blocks.map((b) => b.h));
    const X = (h) => 96 + h * 17, Y = (l) => 22 + l * 34;
    const Wd = X(maxH) + 24;
    let g = "";
    const names = [T("仅新节点", "new nodes only"), T("双方共有", "shared"), T("仅老节点", "old nodes only"), T("陈旧块", "stale")];
    names.forEach((n, l) => { g += `<text x="4" y="${Y(l) + 4}" class="fx-t-sm">${n}</text><line x1="92" y1="${Y(l)}" x2="${Wd}" y2="${Y(l)}" class="fx-grid"/>`; });
    for (const b of blocks) if (b.parent >= 0) {
      const p = blocks[b.parent];
      g += `<line x1="${X(p.h)}" y1="${Y(lane(p))}" x2="${X(b.h)}" y2="${Y(lane(b))}" class="fx-line"/>`;
    }
    for (const b of blocks) {
      const cls = b.bad ? "fx-bad" : b.uses ? "fx-blue" : b.id === 0 ? "fx-ok" : b.byNew ? "fx-hl" : "fx-box2";
      g += `<rect x="${X(b.h) - 6}" y="${Y(lane(b)) - 6}" width="12" height="12" rx="2" class="${cls}"/>`;
    }
    g += `<text x="${X(blocks[tipN].h) + 9}" y="${Y(lane(blocks[tipN])) - 8}" class="fx-t-hl">N</text><text x="${X(blocks[tipO].h) + 9}" y="${Y(lane(blocks[tipO])) + 16}" class="fx-t-blue">O</text>`;
    $("#fk-svg").innerHTML = `<svg viewBox="0 0 ${Wd} 150" role="img" aria-label="${T("区块树", "Block tree")}">${g}</svg>`;

    const ca = anc(tipO, tipN), dO = blocks[tipO].h - blocks[ca].h, dN = blocks[tipN].h - blocks[ca].h;
    const stale = blocks.filter((b) => lane(b) === 3).length;
    const split = tipO !== tipN && (!blocks[tipO].vN || !blocks[tipN].vO);
    $("#fk-stats").innerHTML = `
      <div class="stat"><div class="k">${T("新节点的链高", "New nodes' chain height")}</div><div class="v acc">${blocks[tipN].h}</div></div>
      <div class="stat"><div class="k">${T("老节点的链高", "Old nodes' chain height")}</div><div class="v">${blocks[tipO].h}</div></div>
      <div class="stat"><div class="k">${T("分叉后各自的块数", "Blocks since they diverged")}</div><div class="v ${split ? "neg" : "pos"}">${split ? `${dN} / ${dO}` : "0"}</div><div class="s">${T("新 / 老", "new / old")}</div></div>
      <div class="stat"><div class="k">${T("陈旧块 · 老节点重组", "Stale blocks · old-node reorgs")}</div><div class="v">${stale} · ${stats.reorgO}</div><div class="s">${T(`最深 ${stats.deepO} 块`, `deepest ${stats.deepO}`)}</div></div>`;
    let verdict;
    if (blocks.length === 1) verdict = `<span>${T("点“挖 1 个块”开始。第 0 块是新规则生效的位置。", "Press “Mine 1 block” to start. Block 0 is where the new rule takes effect.")}</span>`;
    else if (!split && type === "hard" && blocks.some((b) => b.uses && lane(b) === 3)) verdict = `<span class="warn">◐ ${T("只有一条链，但蓝色区块成了陈旧块：放宽的规则并不禁止旧式区块，所以新节点也接受更长的旧链，少数派的新区块被甩掉了。真实的少数派硬分叉（如比特币现金）会强制分叉块使用新规则，勾上上面的选项试试。", "One chain, but the blue blocks went stale: loosened rules don't forbid old-style blocks, so new nodes also accept the longer old chain and the minority's new blocks are orphaned. Real minority hard forks (such as Bitcoin Cash) require the fork block to use the new rule; tick the option above to try it.")}</span>`;
    else if (!split) verdict = `<span class="ok">✓ ${T("目前只有一条链：老节点和新节点跟随同一个链尖。", "One chain so far: old and new nodes follow the same tip.")}${stats.vanished ? T(`（老节点有 ${stats.vanished} 次看到违规交易“确认”后又消失。）`, ` (Old nodes ${stats.vanished > 1 ? `${stats.vanished} times` : "once"} saw a rule-breaking transaction “confirm” and then vanish.)`) : ""}</span>`;
    else if (type === "soft" && dN === 0) verdict = `<span class="bad">✗ ${T(`执行新规则的节点卡在第 ${blocks[tipN].h} 块：此后的每个区块都违反它们的规则，而它们自己的矿工还没挖出新块。其余所有人已经走到第 ${blocks[tipO].h} 块。`, `Nodes enforcing the new rule are stuck at block ${blocks[tipN].h}: every block since breaks their rule, and their own miners haven't found one yet. Everyone else is already at block ${blocks[tipO].h}.`)}</span>`;
    else if (type === "soft") verdict = `<span class="bad">✗ ${T(`链分裂了：执行新规则的节点留在自己的分支上（${dN} 块），其余所有人在另一条分支上（${dO} 块）。`, `The chain has split: nodes enforcing the new rule sit on their own branch (${dN} block${dN === 1 ? "" : "s"}) while everyone else is on the other (${dO} block${dO === 1 ? "" : "s"}).`)}${dO > dN ? T(" 因为多数算力不执行新规则，执行者成了少数派。", " Because most hashrate ignores the new rule, the enforcers are the minority.") : T(" 执行新规则的链更长；一旦老矿工看到它，就会被重组过去。", " The enforcing chain is longer; old miners who see it will reorg onto it.")}</span>`;
    else verdict = `<span class="bad">✗ ${T(`硬分叉造成永久分裂：老节点永远不接受蓝色区块，新链 ${dN} 块、旧链 ${dO} 块，各走各的，币也变成两份。`, `A hard-fork split is permanent: old nodes will never accept the blue block. New chain ${dN} blocks, old chain ${dO} blocks, each going its own way, and every pre-split coin now exists on both.`)}</span>`;
    $("#fk-log").innerHTML = verdict + log.map((m) => `<span>${m}</span>`).join("") + (blocks.length >= MAXB ? `<span class="warn">${T("已达演示上限，点“重新开始”。", "Demo limit reached; press Restart.")}</span>` : "");
  }

  function labels() {
    $("#fk-h-v").textContent = `${$("#fk-h").value}%`;
    const x = $("#fk-x").value;
    const lbl = root.querySelector('label[for="fk-x"]');
    lbl.innerHTML = (type === "soft" ? T("旧矿工区块中违反新规则的比例", "Share of old-miner blocks that break the new rule") : T("新矿工区块中用到放宽规则的比例", "Share of new-miner blocks that use the loosened rule")) + `: <b id="fk-x-v">${x}%</b>`;
  }
  function setType(t) {
    type = t;
    root.querySelectorAll('[data-seg="fkt"] button').forEach((b) => b.classList.toggle("on", b.dataset.v === t));
  }
  onSeg(root, "fkt", (v) => { setType(v); labels(); seed++; reset(); });
  onSeg(root, "fkp", (v) => { const p = PRESETS[v]; setType(p.type); $("#fk-h").value = String(p.h); $("#fk-x").value = String(p.x); $("#fk-clean").checked = !!p.clean; labels(); seed++; reset(); });
  $("#fk-clean").addEventListener("change", () => { seed++; reset(); });
  ["#fk-h", "#fk-x"].forEach((s) => $(s).addEventListener("input", labels));
  $("#fk-1").addEventListener("click", () => { mine(); draw(); });
  $("#fk-10").addEventListener("click", () => { for (let i = 0; i < 10; i++) if (!mine()) break; draw(); });
  $("#fk-r").addEventListener("click", () => { seed++; reset(); });
  labels();
  reset();
}
